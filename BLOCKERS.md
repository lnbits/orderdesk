# Release hold

The test target is LNbits dev `e3a66e8035a8708cae1614312dadfe57cd26d21e`, rechecked against upstream dev. The 1.7.1 release lacks the storage transaction methods. Do not publish this preview.

## Directed delivery

The [Python services](https://github.com/lnbits/orders/blob/694ff60555befc0fc413080d57ffce7bd9b00d73/services.py) send separate notifications for merchant email lists, Telegram, Nostr and individual customer email/Nostr destinations. Settings and order recipients must never be treated as interchangeable.

Reproduce with `PYTHONPATH="$LNBITS_CORE_PATH" "$LNBITS_CORE_PATH/.venv/bin/python" dev/probes.py` from the repository root in an isolated test environment. Only fixture accounts and the final provider queue are mocked. No message leaves the test process.

* The pinned contract has one notification method, `notifications.send_user_notification`. The WIT request contains only `type` and `message`. See [the host implementation](https://github.com/lnbits/lnbits/blob/e3a66e8035a8708cae1614312dadfe57cd26d21e/lnbits/core/wasm_ext/api/host.py#L137), `_current_user_id`, `_user_notification_preferences`, `SendUserNotificationRequest` and [the recipient and WIT tests](https://github.com/lnbits/lnbits/blob/e3a66e8035a8708cae1614312dadfe57cd26d21e/tests/unit/test_wasm_extension_notifications.py#L372).
* The dispatcher rejects extra recipient fields in user, event, schedule, WebSocket and public contexts. Calls with a user resolve only that account's saved channel. Paid-invoice events can resolve the wallet owner. Anonymous public calls fail. A queued response does not imply a configured destination or delivery.
* Local NIP-44 encryption and decryption pass. The Nostr host methods provide no relay publish or DM delivery. Direct WebSocket relay access would require restricting every merchant to admin-only extension access. The validated trial grant fails [permissions.py](https://github.com/lnbits/lnbits/blob/e3a66e8035a8708cae1614312dadfe57cd26d21e/lnbits/core/wasm_ext/api/permissions.py#L92). Admin-only Nostr Tipbot can use this facility. A scoped HTTPS request has no access to the configured instance mailer, Nostr signer or bot credentials. Switching providers, asking users to supply instance secrets and public broadcasts are inappropriate here.
* Proposed host addition for review only — a separate, rate-limited transactional notification capability with approved templates and validated per-order recipients through the instance channels. Keep saved-user delivery semantics unchanged.
