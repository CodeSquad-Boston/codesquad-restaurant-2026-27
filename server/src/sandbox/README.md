# Sandbox vendors

These three routers pretend to be **other companies' APIs**. They run inside our server so the class
needs no accounts, but you should treat them exactly like a third party:

- Call them over HTTP with `fetch`, with the API key header, from **our** services. Never import their files.
- They talk back with **signed webhooks** to `/api/webhooks/...`. Verify the signature.
- Don't edit them to make a feature work. If you think a vendor is broken, open an issue labeled `vendor`.

| Vendor | Pretends to be | Base URL | Docs |
| --- | --- | --- | --- |
| DashSim | DoorDash Drive / Uber Direct | `/sandbox/dashsim/v1` | `docs/SANDBOX.md#dashsim` |
| FreshCo | A food distributor like Sysco | `/sandbox/freshco/v1` | `docs/SANDBOX.md#freshco` |
| MockPay | Stripe Checkout, when you have no Stripe key | `/sandbox/mockpay` | `docs/SANDBOX.md#mockpay` |
