"""Reproduce the limits on customer notifications without any provider traffic."""

from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from pydantic import ValidationError


async def probe(config):
    from lnbits.core.models.extensions import ExtensionPermission
    from lnbits.core.models.users import UserNotifications
    from lnbits.core.wasm_ext.api.host import ExtensionHostAPI
    from lnbits.core.wasm_ext.api.permissions import validate_wasm_extension_permissions
    from lnbits.core.wasm_ext.api.runtime import ExtensionAPIHost

    method = "notifications.send_user_notification"
    account = SimpleNamespace(
        extra=SimpleNamespace(
            notifications=UserNotifications(
                email_address="owner@example.com",
                nostr_identifier="owner@example.com",
                telegram_chat_id="321",
            )
        )
    )
    destinations = {
        "email": (None, [], ["owner@example.com"]),
        "nostr": (None, ["owner@example.com"], []),
        "telegram": ("321", [], []),
    }
    send = AsyncMock()
    with (
        patch("lnbits.core.crud.users.get_account", AsyncMock(return_value=account)),
        patch(
            "lnbits.core.services.notifications.send_notification_in_background", send
        ),
    ):
        for context in ("user", "event", "schedule", "websocket", "public"):
            host = ExtensionAPIHost(
                ExtensionHostAPI(
                    "orderdesk",
                    [method],
                    context=context,
                    user_id=None if context == "public" else "owner",
                )
            )
            for channel, expected in destinations.items():
                request = {"type": channel, "message": "Test"}
                for field in ("to", "recipient", "email_addresses", "chatId", "npub"):
                    try:
                        await host.invoke(
                            method, {**request, field: "buyer@example.com"}
                        )
                    except ValidationError as error:
                        assert error.errors()[0]["type"] == "extra_forbidden"
                    else:
                        raise AssertionError("Revisit directed recipient support")
                try:
                    result = await host.invoke(method, request)
                except PermissionError:
                    assert context == "public"
                else:
                    assert context != "public" and result["queued"]
                    send.assert_awaited_once_with(*expected, "Test", None)
                send.reset_mock()
        for name in (
            "notifications.send_notification",
            "nostr.send_dm",
            "nostr.publish",
        ):
            try:
                await host.invoke(name, {})
            except KeyError:
                continue
            raise AssertionError("Check new delivery methods")
        key = await host.invoke("nostr.generate_keypair")
        recipient = await host.invoke("nostr.generate_keypair")
        encrypted = await host.invoke(
            "nostr.nip44_encrypt",
            {
                "private_key": key["privateKey"],
                "public_key": recipient["publicKey"],
                "plaintext": "Test",
            },
        )
        clear = await host.invoke(
            "nostr.nip44_decrypt",
            {
                "private_key": recipient["privateKey"],
                "public_key": key["publicKey"],
                "ciphertext": encrypted["ciphertext"],
            },
        )
        assert clear["plaintext"] == "Test"
    trial = dict(
        config,
        events={**config["events"], "onWebSocket": "record-payment"},
        permissions=[*config["permissions"], {"id": "websocket.connect"}],
    )
    try:
        validate_wasm_extension_permissions(
            SimpleNamespace(id="orderdesk", is_admin_only=False),
            ExtensionPermission.list_from_config(trial),
            trial,
        )
    except ValueError as exc:
        assert "WebSocket connections require an admin-only extension" in str(exc)
    else:
        raise AssertionError("Revisit a non-admin Nostr relay connection")
    print(
        "PASS recipient rejection, owner-only delivery, local NIP-44 and relay restriction",
        flush=True,
    )


if __name__ == "__main__":
    import asyncio
    import json
    from pathlib import Path

    asyncio.run(probe(json.loads(Path("config.json").read_text())))
