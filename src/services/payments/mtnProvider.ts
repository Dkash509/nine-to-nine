import type { PaymentProvider, PaymentIntent, PaymentInitResult, PaymentRecordStatus } from './types';
import { supabase } from '../supabase';

// Phase 2: MTN MoMo Collections API (requestToPay). Same pattern as Airtel: the
// app calls a Supabase Edge Function that holds the MoMo subscription key and
// API user/secret, requests payment, and the customer approves on their phone.
export function createMtnProvider(): PaymentProvider {
  return {
    id: 'mtn_api',
    method: 'mtn',
    async initiate(intent: PaymentIntent): Promise<PaymentInitResult> {
      if (!supabase) throw new Error('MTN auto payments need Supabase and the payments edge function.');
      const { data, error } = await supabase.functions.invoke('payments-mtn-initiate', {
        body: { orderId: intent.orderId, amount: intent.amount, phone: intent.customerPhone },
      });
      if (error) throw new Error(error.message);
      const res = data as { providerRef: string; status: PaymentRecordStatus };
      return { status: res.status, provider: 'mtn_api', providerRef: res.providerRef, requiresProof: false };
    },
    async checkStatus(providerRef: string): Promise<PaymentRecordStatus> {
      if (!supabase) throw new Error('MTN auto payments not configured.');
      const { data, error } = await supabase.functions.invoke('payments-mtn-status', {
        body: { providerRef },
      });
      if (error) throw new Error(error.message);
      return (data as { status: PaymentRecordStatus }).status;
    },
  };
}
