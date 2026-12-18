"""Use native caller service functions and real, local LNbits invoice settlement."""

import asyncio
import importlib
import os
import secrets
import subprocess
import sys
import tempfile
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch
from zipfile import ZipFile

import httpx
import nostr_sdk as sdk
from lnbits.core.wasm_ext.api.messaging import SendMessageResponse
from lnbits.core.crud.payments import get_standalone_payment
from lnbits.core.services.payments import create_invoice
from lnbits.core.wasm_ext.wasm.events import dispatch_wasm_invoice_paid

EXT = "/api/v1/ext/orderdesk"
ORDERS = EXT + "/orders"
PYTHON = "/orders/api/v1/orders"
SHOP = "Corner Roasters"
ITEM = {"name": "Roasted beans", "quantity": 2, "weight_grams": 150}
SETTINGS = {
    "business_name": "Corner Roasters",
    "business_address": "Test location",
    "fiat_denomination": "USD",
}
CALLERS = {
    "tpos": "80e0290fc3939d936674ded918407c5feb056727",
    "webshop": "c42cf5c0529d457682be32b999f8f1a1ef9434ea",
}


def sample(**edits):
    return dict(
        {
            "source": "webshop",
            "tpos_name": SHOP,
            "amount_msat": 2_500_000,
            "fee_msat": 0,
            "checking_id": secrets.token_hex(16),
            "payment_hash": secrets.token_hex(32),
            "items": [ITEM],
            "created_at": "2026-03-05T05:42:00+00:00",
        },
        **edits,
    )


def result(response):
    if not response.is_success:
        raise AssertionError(f"Order API returned {response.status_code}")
    return response.json()


async def original_comparison(api, base):
    result(await api.put("/orders/api/v1/settings", json=SETTINGS))
    data = result(await api.post(PYTHON, json=sample()))
    assert data["weight"] == "300 g"
    return {"OLD_URL": base + "/orders/" + data["id"]}


async def exercise(owner, base):
    me = result(await owner.get("/api/v1/auth"))
    wallet = me["wallets"][0]["id"]
    credentials = {"username": "shopper", "password": secrets.token_hex(24)}
    result(
        await owner.post(
            "/users/api/v1/user",
            json=dict(credentials, password_repeat=credentials["password"]),
        )
    )
    async with httpx.AsyncClient(
        base_url=base, timeout=60, trust_env=False
    ) as guest, httpx.AsyncClient(base_url=base, timeout=60, trust_env=False) as public:
        token = result(await guest.post("/api/v1/auth", json=credentials))[
            "access_token"
        ]
        guest.headers["Authorization"] = "Bearer " + token
        result(await guest.put("/api/v1/extension/orderdesk/enable"))
        player = result(await guest.get("/api/v1/auth"))["wallets"][0]
        result(
            await owner.put(
                "/users/api/v1/balance", json={"id": player["id"], "amount": 50000}
            )
        )
        watch = "/api/v1/extension/orderdesk/permissions/wallet-payments-watch"
        assert (await guest.post(watch, json={"wallet_id": wallet})).status_code == 403
        result(await owner.post(watch, json={"wallet_id": wallet}))
        assert (await public.get(ORDERS + "/paginated")).status_code in (401, 403)
        assert result(await owner.get(ORDERS + "/paginated"))["total"] == 0
        assert result(await owner.get(EXT + "/wallets"))[0]["value"] == wallet
        assert (
            result(await owner.put(EXT + "/settings", json=SETTINGS))["business_name"]
            == SHOP
        )
        assert not result(await guest.get(EXT + "/settings"))["business_name"]
        assert (
            await owner.put(EXT + "/settings", json={"email": "bad-address"})
        ).status_code == 400
        print("PASS installation settings, merchant and watch grants", flush=True)
        await callers(owner, base, me["id"], wallet, player, public)
        config = dict(
            SETTINGS,
            owner_channels=["email", "nostr", "telegram"],
            email="operations@example.com,office@example.com",
            npub=sdk.Keys.generate().public_key().to_bech32(),
            telegram="12345",
            direct_notifications=True,
        )
        result(await owner.put(EXT + "/settings", json=config))
        incoming = sample(
            address="Private address",
            email="customer@example.com",
            phone="private",
            npub=sdk.Keys.generate().public_key().to_bech32(),
            items=[dict(ITEM, note="private", token="private")],
            notes={"secret": "private"},
        )
        with (
            patch(
                "lnbits.core.services.notifications.send_user_notification", AsyncMock()
            ) as queue,
            patch(
                "lnbits.core.wasm_ext.api.messaging.ExtensionMessagingAPI._send",
                AsyncMock(return_value=SendMessageResponse(success=True)),
            ) as directed,
        ):
            first, second = await asyncio.gather(
                owner.post(ORDERS, json=incoming), owner.post(ORDERS, json=incoming)
            )
            data = result(first)
            assert result(second)["id"] == data["id"]
            data = result(await owner.get(ORDERS + "/" + data["id"]))
            assert directed.await_count == 5
            assert set(data["deliveries"].values()) == {"sent"}
            assert data["owner_alert"] == "queued" and queue.await_count == 3
            assert data["fiat_amount"] == 2.50 and data["weight"] == "300 g"
            assert all(
                incoming["payment_hash"] not in call.args[1]
                for call in queue.await_args_list
            )
            assert data["received_message"].endswith("/ext/orderdesk/" + data["id"])
            path = ORDERS + "/" + data["id"]
            assert (await guest.get(path)).status_code == 404
            assert (
                await guest.put(path + "/shipping", json={"shipped": True})
            ).status_code == 404
            assert (await guest.delete(path)).status_code == 404
            assert (
                await owner.put(path, json=dict(incoming, amount_msat=1))
            ).status_code == 400
            result(await owner.put(path, json=dict(incoming, phone="changed")))
            assert result(await owner.get(path))["phone"] == "changed"
            assert (
                await owner.post(ORDERS, json=dict(incoming, amount_msat=1))
            ).status_code == 400
            directed.side_effect = [
                SendMessageResponse(success=False, error="timeout"),
                SendMessageResponse(success=False, error="not_configured"),
            ]
            shipments = await asyncio.gather(
                *(
                    owner.put(path + "/shipping", json={"shipped": True})
                    for _ in range(2)
                )
            )
            assert (
                result(shipments[0])["shipped_message"]
                == result(shipments[1])["shipped_message"]
            )
            view = result(await public.get(path + "/public"))
            assert view["shipped"] and view["items"] == [
                {"name": "Roasted beans", "quantity": 2}
            ]
            for value in (
                "private",
                "customer@",
                incoming["payment_hash"],
                incoming["checking_id"],
            ):
                assert value not in str(view).lower()
            assert "deliveries" not in view
            assert directed.await_count == 7
            deliveries = result(await owner.get(path))["deliveries"]
            assert deliveries["shipped.email"] == "unknown"
            assert deliveries["shipped.nostr"] == "failed"
            assert deliveries["received.email"] == "sent"
            assert queue.await_count == 3
            result(await owner.delete(path))
            assert (await owner.post(ORDERS, json=incoming)).status_code == 404
            assert (await public.get(path + "/public")).status_code in (400, 403, 404)
        result(await owner.put(EXT + "/settings", json=SETTINGS))
        assert result(await guest.get(ORDERS + "/paginated"))["total"] == 0
        ids = [
            result(
                await owner.post(
                    ORDERS,
                    json=sample(tpos_name="Shop " + str(i), amount_msat=(i + 1) * 1000),
                )
            )["id"]
            for i in range(3)
        ]
        page = result(
            await owner.get(
                ORDERS
                + "/paginated?sortby=amount_msat&direction=asc&offset=1&limit=1&search=Shop&shipped=false"
            )
        )
        assert page["total"] == 3 and page["data"][0]["id"] == ids[1]
        for ident in ids:
            result(await owner.delete(ORDERS + "/" + ident))
        data = result(await owner.post(ORDERS, json=sample()))
        assert result(await owner.get(ORDERS + "/paginated"))["total"] == 1
        print(
            "PASS CRUD, isolated tracking, fiat, grams, CSV rows, duplicate alerts and shipping",
            flush=True,
        )
        return {"NEW_URL": base + "/ext/orderdesk/" + data["id"]}


async def callers(owner, base, user, wallet, player, public):
    with tempfile.TemporaryDirectory() as root:
        for name, revision in CALLERS.items():
            raw = Path(os.environ[name.upper() + "_SOURCE"])
            zipfile = Path(root) / (name + ".zip")
            subprocess.run(
                [
                    "git",
                    "-C",
                    str(raw),
                    "archive",
                    "--format=zip",
                    "--prefix=" + name + "/",
                    "-o",
                    str(zipfile),
                    revision,
                ],
                check=True,
            )
            with ZipFile(zipfile) as archive:
                archive.extractall(root)
        sys.path.insert(0, root)
        try:
            tpos = importlib.import_module("tpos.tasks")
            push = importlib.import_module("tpos.services_orders")
            webshop = importlib.import_module("webshop.services")
        finally:
            sys.path.remove(root)
        # Leave path rewriting off first. This tests each real caller before
        # installing the Python Orders comparison extension.
        store = SimpleNamespace(user_id=user, name=SHOP, currency="sat")
        request = webshop.PublicClientDataRequest(
            product="Beans", quantity=2, items=[ITEM]
        )
        web = await create_invoice(
            wallet_id=wallet,
            amount=310,
            memo="Webshop order",
            extra={"tag": "webshop", "shop_id": "counter", "items": [ITEM]},
        )
        pos = await create_invoice(
            wallet_id=wallet,
            amount=260,
            memo="Counter sale",
            extra={"tag": "tpos", "tpos_id": "counter", "details": {"items": [ITEM]}},
        )

        async def settle(invoice):
            result(
                await public.post(
                    "/api/v1/payments",
                    headers={"X-Api-Key": player["adminkey"]},
                    json={"out": True, "bolt11": invoice.bolt11},
                )
            )
            payment = await get_standalone_payment(invoice.payment_hash, incoming=True)
            assert (
                payment.success and payment.amount > 0 and payment.wallet_id == wallet
            )
            await dispatch_wasm_invoice_paid(payment)
            await dispatch_wasm_invoice_paid(payment)
            return payment

        pos = await settle(pos)
        attempts = []
        rewrite = False

        class LocalClient(httpx.AsyncClient):
            async def request(self, method, url, **kwargs):
                assert str(url).startswith(base + PYTHON)
                if rewrite:
                    url = str(url).replace(PYTHON, ORDERS)
                response = await super().request(method, url, **kwargs)
                attempts.append(response.status_code)
                return response

        client = SimpleNamespace(AsyncClient=LocalClient)
        with patch.object(webshop, "httpx", client), patch.object(
            push, "httpx", client
        ):
            await tpos.maybe_push_order(pos, store)
            assert not attempts, "TPoS appears to support Orderdesk directly"
            assert not await webshop._create_orders_order(store, request, web)
            assert attempts == [404], attempts
            rewrite = True
            ident = await webshop._create_orders_order(store, request, web)
            assert ident and attempts[-1] == 201, attempts
            web_path = ORDERS + "/" + ident
            await webshop._mark_orders_paid(user, web.payment_hash)
            assert attempts[-1] == 400 and not result(await owner.get(web_path))["paid"]
            await settle(web)
            await webshop._mark_orders_paid(user, web.payment_hash)
            assert attempts[-1] == 200 and result(await owner.get(web_path))["paid"]
            result(await owner.delete(web_path))
            await push.push_order_to_orders(user, pos, store, base_url=base)
            assert attempts[-1] == 201, attempts
            listing = result(await owner.get(ORDERS + "/paginated"))
            assert listing["total"] == 1
            row = listing["data"][0]
            assert row["paid"] and row["shipped"] and row["source"] == "tpos"
            result(await owner.delete(ORDERS + "/" + row["id"]))
            # Upstream uses a 32-hex checkout UUID, UTC without timezone
            # and an on-chain sale record owned by TPoS, outside core invoices.
            chain = push.TposPayment(
                id="sale",
                tpos_id="counter",
                payment_hash=secrets.token_hex(16),
                amount=260,
                paid=True,
                status="paid",
                payment_method="onchain",
                onchain_sale={
                    "wallet_id": wallet,
                    "expires_at": 2_000_000_000,
                    "memo": "Counter sale",
                    "extra": pos.extra,
                },
            )
            await push.push_order_to_orders(user, chain, store, base_url=base)
            assert attempts[-1] == 201, attempts
            row = result(await owner.get(ORDERS + "/paginated"))["data"][0]
            assert not row["paid"] and row["amount_msat"] == 260000
            result(await owner.delete(ORDERS + "/" + row["id"]))
        print(
            "PASS pinned callers, TPoS ID gate, legacy 404, rewritten URLs and exact FakeWallet event order",
            flush=True,
        )
