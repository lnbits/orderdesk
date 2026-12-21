# Orderdesk

[Original Python Orders project](https://github.com/lnbits/orders/tree/694ff60555befc0fc413080d57ffce7bd9b00d73) · [Release blockers](BLOCKERS.md)

**Unreleased development preview.** Requires [LNbits dev 65ac92c](https://github.com/lnbits/lnbits/tree/65ac92cb83845e841560c122f2f4f53720c8f9ae). Use this revision for authenticated WASM receipt lookups, wallet history and transactional storage.

## Missing features

- **Automatic TPoS and Webshop integration.** TPoS checks for the old `orders` extension ID. Both clients use the old API paths. In [integration tests](dev/integration.py), adapting the caller URL to `/api/v1/ext/orderdesk/orders` let their authenticated payloads create orders. The clients still need updates, including tracking links to `/ext/orderdesk/<id>`.
- **Legacy Python TPoS on-chain receipts.** Public receipts have no owner binding. Use the WASM POS integration below to verify on-chain sales.

See [the test evidence and required changes](BLOCKERS.md).

## Features

Manage orders in LNbits, search the merchant’s records, update shipping, download the current page as CSV, and print itemized receipts or tracking QR labels. A public tracking link discloses the store details, date, product names, quantities, total, weight and status. Treat it as a bearer link. Customer contacts, notes, checking IDs and payment hashes stay out of public responses.

<img src="docs/orders.png" alt="Orderdesk merchant table in light mode" width="72%"> <img src="docs/tracking.png" alt="Public tracking on a phone in dark mode, with the link ID masked" width="22%">

Playwright captured the same synthetic order on both interfaces at 1440 × 960 and 390 × 844 in light and dark themes. The host frame places dialogs below the navigation bar and pushes the footer below the first screen. Orderdesk adds a wallet watch control, print action and caller warning. Public tracking uses a local date format and hides private fields.

## Use

1. Build on a disposable pinned LNbits dev instance using FakeWallet. Install the generated ZIP via the development extension manager fixture below. This is a fresh database. There is no import from Python.
2. Enable Orderdesk. In **Settings** choose business details and an optional fiat denomination. The business name and return address are public. Under **Verify payments** grant the specific Lightning wallet a payment watch before accepting sales.
3. POST authenticated Python-compatible TPoS or Webshop order payloads to `/api/v1/ext/orderdesk/orders`. The ID is returned directly. Matching uses the merchant's granted incoming event, exact positive msat amount, payment hash, checking ID, source and terminal reference. A caller's paid assertion alone cannot settle an order.
4. Use **Orders** to toggle shipping, open the public link or print an addressed shipping label. The public page prints a tracking-only label and an itemized receipt. Orderdesk formats each receipt or label as self-contained HTML and embeds a PNG tracking QR on labels. LNbits sanitizes the document and asks for confirmation. Browser tests decode the printed tracking QR. Physical printer output is unverified.
5. Owner alerts are opt-in and use the selected LNbits account channels. A queued status is no delivery guarantee. Interrupted sends retain a reservation to prevent automatic duplicate alerts. Separately enable direct notifications to send merchant alerts to a comma-separated email list, Telegram chat and Nostr npub. Customer email and npub receive confirmation and shipping messages. Configure providers in LNbits first. Saving settings over HTTPS records the instance origin for clickable tracking links. API clients can include `tracking_origin` or leave the links relative. Delivery requires a valid npub, not a NIP-05 address. Review the authenticated order’s `deliveries` field for each outcome. The host limits attempts to 12 recipients per owner per minute across extensions. Provider acceptance does not prove receipt. Check reserved and unknown deliveries manually before contacting customers again.
6. Replaying a verified invoice or requesting a matching paid status repairs a stale order flag atomically. For a missed Lightning event choose **Recover Lightning payment** and select the receiving wallet. Orderdesk refreshes the stored checking ID and matches the hash, amount and source against up to 800 incoming settled payments. For TPoS, verify the terminal yourself before confirming. LNbits payment history omits that field. An unmatched payment stays unpaid.
7. For WASM POS, enable both extensions on the same account and grant Orderdesk read access to POS. Reconcile in POS, then choose **Import paid POS receipt** and paste the checkout ID. Requires a POS version whose authenticated sale receipt returns `terminal_id`, `wallet_id` and `amount_msat`. The ID only selects the receipt. Orderdesk reads the owner's stored POS evidence and checks status, amount and on-chain coverage under the terminal's saved confirmation policy. A repeat import returns the existing order. No node rescan is performed by Orderdesk.

### Merchant API

- `POST /api/v1/ext/orderdesk/orders/{order_id}/recover` with `wallet_id` and, for TPoS, the merchant-confirmed `terminal_id`.
- `POST /api/v1/ext/orderdesk/orders/pos` with `checkout_id`. Call from the owner's authenticated session. LNbits prohibits nested extension calls, so POS links the owner to `/ext/orderdesk/import/{checkout_id}` for confirmation.

## Scope of permissions

| Capability | Purpose |
| --- | --- |
| `ext.storage.read`, `ext.storage.write`, `ext.storage.transaction` | Merchant-owned orders, preferences, settlement evidence, and atomic one-order-per-invoice records |
| `utils.basic` | Secure tracking IDs and optional fiat conversion |
| `wallet.list`, `wallet.payments.watch` | Choose an owned wallet and verify incoming sales on individually approved wallets |
| `wallet.payments.read`, `wallet.payments.refresh` | On-demand reconciliation of a merchant's Lightning payment |
| `extension.api.request` | Read-only access to the user's POS receipts |
| `messaging.send_email`, `messaging.send_nostr_dm`, `messaging.send_telegram_message` | Opt-in direct delivery through LNbits providers |
| `notifications.send_user_notification` | Opt-in new order alerts to saved account channels |

The component has no spending permission. Deleting a record removes the order and disables the tracking link. The private payment reference remains reserved against replay.

## Build and verification

Use Rust 1.96.1, Node 24, Python 3.12 and uv with the pinned checkouts in [CI](.github/workflows/ci.yml). Set absolute paths for `LNBITS_CORE_PATH`, `LNBITS_REGISTRY_PATH`, `ORDERS_SOURCE`, `TPOS_SOURCE` and `WEBSHOP_SOURCE`. The registry tooling pin is `92c5bc97a865140e1fdedfa899c905466f1a76a8`.

```sh
export RUSTUP_TOOLCHAIN=1.96.1
rustup target add wasm32-wasip2
(cd "$LNBITS_CORE_PATH" && uv sync --frozen && npm ci && npx playwright install chromium)
npm ci --ignore-scripts
make check
make package PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
make test-integration PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
```

Set `ORDERDESK_PORT` to an available loopback port if 18250 is busy. The suite installs the actual ZIP into a disposable FakeWallet server with new SQLite databases and ephemeral credentials. It adds the original Python extension for visual comparison after testing callers without Orders.

| Workflow | Automated coverage |
| --- | --- |
| Input, receipt scope, monetary limits, transitions, duplicate events and data projection | Rust tests in `src/tests.rs` and `src/settlement.rs` |
| Permission approval, activation, schema, archive, deactivation and reactivation | `dev/host.py` and `dev/package.py` |
| Actual TPoS and Webshop clients, two users, settlement, duplicate creation, deletion and shipping | `dev/integration.py` |
| Recipient rules and Nostr alternatives | `dev/probes.py` |
| Light and dark themes, desktop and mobile, settings, search, shipping, CSV, public tracking, receipt tables and QR decoding | `dev/test.mjs` |

## Release hold and credits

The release job is disabled. After resolving the missing features and verifying parity, enable the release job, run main CI and tag the exact passing commit as `v0.1.0`. The tag workflow verifies the installable ZIP and passes the same artifact with SHA256SUMS to the release job. Verify public downloads and compatibility before any registry update.

Original Orders templates, icon and interface by Alan Bits and the LNbits community. The upstream manifest says MIT, while its LICENSE contains the Don't Be A Dick Public License 1.1. That file is preserved verbatim. See THIRD_PARTY_LICENSE for the bridge.
