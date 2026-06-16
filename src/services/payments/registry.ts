import { createManualProvider } from './manualProvider';
import { cashProvider } from './cashProvider';
import { createAirtelProvider } from './airtelProvider';
import { createMtnProvider } from './mtnProvider';
import type { PaymentProvider } from './types';
import type { PaymentMethod } from '../../types/database';

// Phase is config-driven, not hardcoded. EXPO_PUBLIC_PAYMENTS_MODE=manual (Phase 1,
// proof upload) or auto (Phase 2, Airtel/MTN APIs). Cash is always cash.
export type PaymentsMode = 'manual' | 'auto';
export const paymentsMode: PaymentsMode =
  process.env.EXPO_PUBLIC_PAYMENTS_MODE === 'auto' ? 'auto' : 'manual';

const SHOP_AIRTEL = process.env.EXPO_PUBLIC_SHOP_AIRTEL ?? '+260 978 884 148';
const SHOP_MTN = process.env.EXPO_PUBLIC_SHOP_MTN ?? '+260 978 884 148';

export function getProvider(method: PaymentMethod): PaymentProvider {
  if (method === 'cod') return cashProvider;
  if (paymentsMode === 'auto') {
    return method === 'airtel' ? createAirtelProvider() : createMtnProvider();
  }
  return createManualProvider(method, method === 'airtel' ? SHOP_AIRTEL : SHOP_MTN);
}
