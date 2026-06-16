import type { PaymentProvider, PaymentIntent, PaymentInitResult } from './types';
import type { PaymentMethod } from '../../types/database';
import { ZMW } from '../../theme/theme';

// Phase 1: the customer pays to the shop's mobile money line, then uploads a
// confirmation. Staff verify it. No external API involved.
export function createManualProvider(method: PaymentMethod, shopNumber: string): PaymentProvider {
  const brand = method === 'airtel' ? 'Airtel Money' : 'MTN Mobile Money';
  return {
    id: `manual_${method}`,
    method,
    async initiate(intent: PaymentIntent): Promise<PaymentInitResult> {
      return {
        status: 'pending',
        provider: `manual_${method}`,
        requiresProof: true,
        instructions: `Send ${ZMW(intent.amount)} to ${shopNumber} via ${brand}, then upload your confirmation. The kitchen verifies it before cooking.`,
      };
    },
  };
}
