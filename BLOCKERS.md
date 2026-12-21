# Stable release hold

The test target is LNbits dev `1e19454393f2f3b8479ec2decd1e1ff636c20ea8`. The 1.7.1 release lacks the storage transaction methods. Stable releases are on hold. Development prereleases cover the supported workflows described in the README.

## Receipt recovery and delivery

The host [wallet history](https://github.com/lnbits/lnbits/blob/65ac92cb83845e841560c122f2f4f53720c8f9ae/lnbits/core/wasm_ext/api/host.py#L910) lacks the checking ID and TPoS terminal ID. Payment refresh returns an absolute amount without the source and terminal. Recovery combines both responses for the same merchant wallet. It checks the incoming tag, amount, payment hash, success status and checking ID. The merchant must confirm the TPoS terminal when the original event is missing.

Authenticated WASM POS imports use a separate path. Orderdesk reads the sale through the host's read-only POS API grant. The owner receipt must match the checkout, identify its terminal and wallet, and show sufficient funds under the stored zero-confirmation policy. Public TPoS receipts remain insufficient. The POS and Orderdesk release versions must implement the same contract.

Directed delivery uses the [messaging API](https://github.com/lnbits/lnbits/blob/65ac92cb83845e841560c122f2f4f53720c8f9ae/lnbits/core/wasm_ext/api/messaging.py) after the order commits. No SMTP, Telegram or Nostr credentials are stored by Orderdesk. The integration fixture mocks providers. Verify real instance configuration and quotas before deployment.

## Python clients

Reproduce with the pinned caller checkouts and `make test-integration` described in the README. The installer first enables Orderdesk without Orders. The test invokes the real Python integration methods with real internal account tokens and synthetic local payments. No other repository is edited.

* [TPoS tasks](https://github.com/lnbits/tpos/blob/80e0290fc3939d936674ded918407c5feb056727/tasks.py#L365) skip submission entirely unless the active extension ID list includes `orders`. [The helper](https://github.com/lnbits/tpos/blob/80e0290fc3939d936674ded918407c5feb056727/services_orders.py) also targets the old path. An ordinary front proxy cannot fix a skipped call.
* [Webshop](https://github.com/lnbits/webshop/blob/c42cf5c0529d457682be32b999f8f1a1ef9434ea/services.py#L203) POSTs directly to the LNbits bind address at `/orders/api/v1/orders`, receives HTTP 404 and returns an empty order ID. Its payment update and [public links](https://github.com/lnbits/webshop/blob/c42cf5c0529d457682be32b999f8f1a1ef9434ea/static/js/public_page.js) use the old paths too.
* In the test only, changing the caller URL to `/api/v1/ext/orderdesk/orders` preserves the payload and token. POST returns a top-level ID with HTTP 201. Webshop PUT returns HTTP 400 before settlement and 200 after settlement. TPoS' submission helper records the matching paid, shipped sale. FakeWallet wallet-watch events were tested before and after submission, including duplicate events.
* TPoS tracks on-chain checkouts separately in its own database with a 32-character ID and UTC creation time. No Lightning invoice is recorded for that sale. The [public receipt](https://github.com/lnbits/tpos/blob/80e0290fc3939d936674ded918407c5feb056727/views_payments.py#L351) has no owner binding. [Listing a merchant's terminals](https://github.com/lnbits/tpos/blob/80e0290fc3939d936674ded918407c5feb056727/views_api.py#L52) requires the admin wallet key. Python callers cannot be reached by the current [extension client](https://github.com/lnbits/lnbits/blob/65ac92cb83845e841560c122f2f4f53720c8f9ae/lnbits/core/wasm_ext/client/extensions.py). The caller's reported paid flag is insufficient to establish settlement. A synthetic on-chain checkout is recorded without verified payment. No on-chain wallet was accessed.
* Proposed caller updates for review — support `orderdesk` as an explicit target, use the new API and `/ext/orderdesk/<id>` tracking links, and expose an owner-authorized TPoS receipt endpoint for external settlement showing the exact amount, checkout reference and wallet. These changes belong in the callers.
