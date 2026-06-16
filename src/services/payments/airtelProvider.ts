import type { PaymentProvider, PaymentIntent, PaymentInitResult, PaymentRecordStatus } from './types';
import { supabase } from '../supabase';

// Phase 2: Airtel Money Merchant API (collections / USSD push). Merchant
// credentials live server-side; the app triggers a Supabase Edge Function which
// calls Airtel and returns a reference. The customer approves on their handset.
export function createAirtelProvider(): PaymentProvider {
  return {
    id: 'airtel_api',
    method: 'airtel',
    async initiate(intent: PaymentIntent): Promise<PaymentInitResult> {
      if (!supabase) throw new Error('Airtel auto payments need Supabase and the payments edge function.');
      const { data, error } = await supabase.functions.invoke('payments-airtel-initiate', {
        body: { orderId: intent.orderId, amount: intent.amount, phone: intent.customerPhone },
      });
      if (error) throw new Error(error.message);
      const res = data as { providerRef: string; status: PaymentRecordStatus };
      return { status: res.status, provider: 'airtel_api', providerRef: res.providerRef, requiresProof: false };
    },
    async checkStatus(providerRef: string): Promise<PaymentRecordStatus> {
      if (!supabase) throw new Error('Airtel auto payments not configured.');
      const { data, error } = await supabase.functions.invoke('payments-airtel-status', {
        body: { providerRef },
      });
      if (error) throw new Error(error.message);
      return (data as { status: PaymentRecordStatus }).status;
    },
  };
}
