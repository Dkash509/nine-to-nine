import type { PaymentMethod, PaymentRecordStatus } from '../../types/database';

export type { PaymentMethod, PaymentRecordStatus };

export type PaymentIntent = {
  orderId: string;
  method: PaymentMethod;
  amount: number;
  currency: 'ZMW';
  customerPhone: string;
};

export type PaymentInitResult = {
  status: PaymentRecordStatus;
  provider: string;
  providerRef?: string;
  // Shown to the customer (e.g. "Send K125 to +260...").
  instructions?: string;
  // Phase 1 manual flows ask the customer to upload a confirmation.
  requiresProof: boolean;
};

// Every payment method is handled by a provider implementing this interface.
// The app never references Airtel/MTN/cash directly; it goes through the
// registry, so providers can be swapped (manual -> API) without app changes.
export interface PaymentProvider {
  readonly id: string;
  readonly method: PaymentMethod;
  // Begin a payment. Phase 1 manual returns instructions + requiresProof.
  // Phase 2 auto triggers a collection request and returns a providerRef.
  initiate(intent: PaymentIntent): Promise<PaymentInitResult>;
  // Poll the provider for status (Phase 2 automated confirmation).
  checkStatus?(providerRef: string): Promise<PaymentRecordStatus>;
}
