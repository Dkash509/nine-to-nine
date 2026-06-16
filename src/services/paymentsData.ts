import { requireSupabase } from './supabase';
import { isDemo } from '../config/env';
import type { PaymentRow, PaymentRecordStatus, PaymentMethod } from '../types/database';

const PROOF_BUCKET = 'payment-proofs';

export async function createPaymentRecord(p: {
  orderId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentRecordStatus;
  provider: string;
  providerRef?: string | null;
}): Promise<void> {
  if (isDemo) return;
  const sb = requireSupabase();
  await sb.from('payments').insert({
    order_id: p.orderId,
    method: p.method,
    amount: p.amount,
    status: p.status,
    provider: p.provider,
    provider_ref: p.providerRef ?? null,
  });
}

export async function getPaymentForOrder(orderId: string): Promise<PaymentRow | null> {
  if (isDemo) return null;
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('payments')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as PaymentRow;
}

// Staff action: confirm or reject a manual payment. Reflects onto the order.
export async function verifyPayment(paymentId: string, verified: boolean): Promise<void> {
  if (isDemo) return;
  const sb = requireSupabase();
  const { data: session } = await sb.auth.getSession();
  const uid = session.session?.user.id ?? null;
  const status: PaymentRecordStatus = verified ? 'verified' : 'failed';
  const { data: pay } = await sb
    .from('payments')
    .update({ status, verified_by: uid, verified_at: new Date().toISOString() })
    .eq('id', paymentId)
    .select('order_id')
    .maybeSingle();
  if (pay) {
    await sb
      .from('orders')
      .update({ payment_status: verified ? 'paid' : 'failed' })
      .eq('id', (pay as { order_id: string }).order_id);
  }
}

// Phase 1 customer proof upload to the private payment-proofs bucket. Returns the
// stored object path; staff view it via a short-lived signed URL.
export async function uploadProof(orderId: string, fileUri: string): Promise<string | null> {
  if (isDemo) return null;
  const sb = requireSupabase();
  const res = await fetch(fileUri);
  const bytes = await res.arrayBuffer();
  const path = `${orderId}/${Date.now()}.jpg`;
  const { error } = await sb.storage
    .from(PROOF_BUCKET)
    .upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
  if (error) return null;
  await sb
    .from('payments')
    .update({ proof_url: path, status: 'submitted' })
    .eq('order_id', orderId);
  return path;
}

export async function getProofSignedUrl(path: string): Promise<string | null> {
  if (isDemo) return null;
  const sb = requireSupabase();
  const { data, error } = await sb.storage.from(PROOF_BUCKET).createSignedUrl(path, 300);
  if (error || !data) return null;
  return data.signedUrl;
}
