// Loyalty rewards catalog. Redeeming a reward produces a voucher (see
// src/store/loyalty.ts) that the customer applies at checkout like a promo code.

export type RewardKind = 'voucher_fixed' | 'voucher_percent' | 'free_item';

export type Reward = {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  kind: RewardKind;
  value: number; // kwacha for fixed/free_item, percentage for percent
};

export const REWARDS: Reward[] = [
  {
    id: 'voucher-20',
    title: 'K20 off voucher',
    description: 'K20 off any order.',
    pointsCost: 50,
    kind: 'voucher_fixed',
    value: 20,
  },
  {
    id: 'free-side',
    title: 'Free side',
    description: 'A free Loaded Fries or Hummus on your next order.',
    pointsCost: 80,
    kind: 'free_item',
    value: 45,
  },
  {
    id: 'voucher-15pc',
    title: '15% off voucher',
    description: '15% off your whole order.',
    pointsCost: 120,
    kind: 'voucher_percent',
    value: 15,
  },
  {
    id: 'free-shawarma',
    title: 'Free Classic Shawarma',
    description: 'One free Classic Chicken Shawarma.',
    pointsCost: 200,
    kind: 'free_item',
    value: 65,
  },
];

// Milestones power the progress bar on the rewards screen.
export const MILESTONES: number[] = [50, 80, 120, 200];

export function nextReward(points: number): Reward | undefined {
  return [...REWARDS].sort((a, b) => a.pointsCost - b.pointsCost).find((r) => r.pointsCost > points);
}
