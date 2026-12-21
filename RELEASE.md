# Orderdesk 0.1.0 development prerelease

This first development preview of [Orders](https://github.com/lnbits/orders) supports merchant order tracking, shipping, printable labels, opt-in alerts and reconciliation of missed Lightning events. It can import paid receipts from WASM PoS 0.4.0. No spending permission is requested.

Approve merchant storage and transactions, basic utilities, wallet listing, incoming payment watches, history and refresh, read access to PoS, account notifications and opt-in email, Telegram and Nostr messaging. Treat public tracking links as private bearer links.

Use a fresh install. Existing Python TPoS and Webshop clients still target Orders and need caller updates. Legacy Python TPoS on-chain receipts cannot be verified. For a missed TPoS Lightning event, confirm the terminal manually. External delivery was tested with mock providers only. Stable publication remains on hold.

Requires LNbits 1.8.0-rc1 with the APIs in [tested dev commit 1e19454393](https://github.com/lnbits/lnbits/commit/1e19454393f2f3b8479ec2decd1e1ff636c20ea8). Earlier builds with the same version may lack required APIs. Install the attached ZIP after verifying `SHA256SUMS`. Tests use an isolated FakeWallet environment.
