import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';
import { shortId } from '../utils/id';
import type { Reward } from '../data/rewards';

export type Voucher = {
  id: string;
  code: string;
  label: string;
  type: 'fixed' | 'percent';
  value: number;
  createdAt: number;
  used: boolean;
};

type LoyaltyState = {
  // Points spent on redemptions. Available points = earned (from orders) minus this.
  redeemedPoints: number;
  vouchers: Voucher[];
  redeem: (reward: Reward) => Voucher;
  markVoucherUsed: (code: string) => void;
};

function voucherFromReward(reward: Reward): Voucher {
  const type: Voucher['type'] = reward.kind === 'voucher_percent' ? 'percent' : 'fixed';
  return {
    id: shortId(),
    code: '99R' + shortId(),
    label: reward.title,
    type,
    value: reward.value,
    createdAt: Date.now(),
    used: false,
  };
}

export const useLoyalty = create<LoyaltyState>()(
  persist(
    (set, get) => ({
      redeemedPoints: 0,
      vouchers: [],
      redeem: (reward) => {
        const voucher = voucherFromReward(reward);
        set({
          redeemedPoints: get().redeemedPoints + reward.pointsCost,
          vouchers: [voucher, ...get().vouchers],
        });
        return voucher;
      },
      markVoucherUsed: (code) =>
        set({
          vouchers: get().vouchers.map((v) =>
            v.code.toUpperCase() === code.toUpperCase() ? { ...v, used: true } : v
          ),
        }),
    }),
    {
      name: 'ntn.loyalty.v1',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
