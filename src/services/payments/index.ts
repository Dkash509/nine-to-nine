import { getProvider, paymentsMode } from './registry';
import { createPaymentRecord } from '../paymentsData';
import type { PaymentIntent, PaymentInitResult } from './types';

export { paymentsMode };
export type { PaymentIntent, PaymentInitResult, PaymentProvider } from './types';

// The single entry point the app uses to start a payment. It asks the configured
// provider to initiate, records the payment, and returns instructions/status.
// Providers stay swappable; screens never touch a specific provider.
export async function startPayment(intent: PaymentIntent): Promise<PaymentInitResult> {
  const provider = getProvider(intent.method);
  const result = await provider.initiate(intent);
  await createPaymentRecord({
    orderId: intent.orderId,
    method: intent.method,
    amount: intent.amount,
    status: result.status,
    provider: result.provider,
    providerRef: result.providerRef ?? null,
  });
  return result;
}
