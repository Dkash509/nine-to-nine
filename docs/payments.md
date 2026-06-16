# Payment architecture

Supports the Zambian methods 9TO9 uses: **Airtel Money**, **MTN Mobile Money**,
and **Cash on Delivery**. Built on a provider abstraction so no payment provider
is hardcoded and Phase 1 (manual) upgrades to Phase 2 (APIs) without touching the
screens.

## Provider abstraction (`src/services/payments/`)
Every method is handled by a `PaymentProvider` implementing one interface:

```ts
interface PaymentProvider {
  id: string;
  method: 'airtel' | 'mtn' | 'cod';
  initiate(intent): Promise<PaymentInitResult>;   // start a payment
  checkStatus?(ref): Promise<PaymentRecordStatus>; // poll (Phase 2)
}
```

| File | Role |
| --- | --- |
| `types.ts` | `PaymentIntent`, `PaymentInitResult`, `PaymentProvider` |
| `manualProvider.ts` | Phase 1: instructs the customer to pay the shop line and upload proof |
| `cashProvider.ts` | Cash on delivery |
| `airtelProvider.ts` | Phase 2: Airtel Money Merchant API (via Edge Function) |
| `mtnProvider.ts` | Phase 2: MTN MoMo Collections API (via Edge Function) |
| `registry.ts` | `getProvider(method)` chosen by `EXPO_PUBLIC_PAYMENTS_MODE` (manual / auto) |
| `index.ts` | `startPayment(intent)` facade the app calls |

The app only ever calls `startPayment` and the staff `verifyPayment`. Swapping
manual for API is a config flag (`EXPO_PUBLIC_PAYMENTS_MODE=auto`), not a code
change in the screens.

## Data (`payments` table, migration 0007)
One row per payment attempt: `order_id`, `method`, `amount`, `status`
(`pending` -> `submitted` -> `verified` / `failed`), `provider`, `provider_ref`,
`reference`, `proof_url`, `verified_by`, `verified_at`. RLS: a customer manages
the payment for their own order; staff read all and verify. Shop mobile-money
numbers live on `shops.airtel_number` / `mtn_number`. Proofs go to a private
`payment-proofs` storage bucket (owner or staff can read).

## Phase 1: manual verification (live now)
1. Customer picks a method at checkout. The logos render via `PaymentLogo`
   (`assets/pay-airtel.png`, `pay-mtn.png`, `pay-cod.png`).
2. On placing the order, `startPayment` records a `pending` payment and returns
   instructions (send K-amount to the shop line, then upload proof).
3. Customer uploads a confirmation screenshot. `uploadProof` stores it privately
   and sets the payment to `submitted`. (The picker UI is the one remaining piece,
   see "Next" below; the service and storage are ready.)
4. Staff open the order, tap **View payment proof**, and **Mark as paid** or
   **Reject** (`PaymentVerifyCard`). Verifying sets the order `payment_status`.
   Cash orders skip this and are collected by the rider.

## Phase 2: automated confirmation (prepared)
- `airtelProvider` / `mtnProvider` call a **Supabase Edge Function**
  (`payments-airtel-initiate`, `payments-mtn-initiate`) that holds the merchant
  credentials and triggers a collection request (USSD push / requestToPay). The
  customer approves on their handset.
- The provider's callback hits a webhook Edge Function that updates the payment to
  `verified` and the order to `paid`. `checkStatus` is the polling fallback.
- Secrets never live in the app: the client only invokes functions; the functions
  hold the keys (Supabase function secrets).

### Implementation plan for Phase 2
1. Get an Airtel Money merchant account (collections) and MTN MoMo Collections
   credentials (subscription key + API user/secret).
2. Deploy Edge Functions: `payments-airtel-initiate`, `payments-airtel-webhook`,
   `payments-mtn-initiate`, `payments-mtn-webhook`. Store credentials as function
   secrets.
3. Each `initiate` function: authenticate to the provider, request payment for the
   order amount + customer MSISDN, write `provider_ref` to the `payments` row.
4. Each webhook: verify the signature, map the provider status to
   `verified` / `failed`, update `payments` and `orders.payment_status`.
5. Flip `EXPO_PUBLIC_PAYMENTS_MODE=auto`. No screen changes: the registry returns
   the API providers, and the same `startPayment` flow now triggers a real push.

## Next (small, staged)
- Customer **proof-upload screen**: `npx expo install expo-image-picker`, pick an
  image, call `uploadProof(orderId, uri)`. Everything else (storage bucket, RLS,
  `uploadProof`, staff proof viewing) is already in place.
