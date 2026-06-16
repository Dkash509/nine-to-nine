import type { PaymentProvider, PaymentIntent, PaymentInitResult } from './types';
import { ZMW } from '../../theme/theme';

// Cash on delivery: nothing to collect up front; the rider takes payment.
export const cashProvider: PaymentProvider = {
  id: 'cash',
  method: 'cod',
  async initiate(intent: PaymentIntent): Promise<PaymentInitResult> {
    return {
      status: 'pending',
      provider: 'cash',
      requiresProof: false,
      instructions: `Pay ${ZMW(intent.amount)} in cash to the rider when your order arrives.`,
    };
  },
};
