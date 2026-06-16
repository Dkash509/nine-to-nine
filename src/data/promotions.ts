// Promotions engine (local data). Supports percentage and fixed discounts,
// optional codes, daily specials (by weekday), and limited-time windows.
// When the backend is live this is replaced by the promotions table; the
// shape and helpers stay the same.

export type PromoType = 'percentage' | 'fixed';

export type Promotion = {
  id: string;
  title: string;
  description: string;
  type: PromoType;
  value: number; // percentage 0-100, or fixed kwacha
  code?: string; // optional: typed at checkout. Omitted promos apply automatically.
  minSubtotal?: number;
  days?: number[]; // 0=Sun..6=Sat. Omitted means every day.
  startsAt?: number;
  endsAt?: number;
  highlight?: boolean; // surface as a banner / daily special
};

const DAY = 24 * 60 * 60 * 1000;

export const PROMOTIONS: Promotion[] = [
  {
    id: 'welcome10',
    title: 'Welcome offer',
    description: '10% off your order. Use code WELCOME10.',
    type: 'percentage',
    value: 10,
    code: 'WELCOME10',
    minSubtotal: 80,
    highlight: true,
  },
  {
    id: 'freedelivery',
    title: 'Free delivery',
    description: 'K25 off when you spend K150 or more. Code FREEDEL.',
    type: 'fixed',
    value: 25,
    code: 'FREEDEL',
    minSubtotal: 150,
  },
  {
    id: 'tuesday-platters',
    title: 'Platter Tuesday',
    description: '15% off everything every Tuesday. Applied automatically.',
    type: 'percentage',
    value: 15,
    days: [2],
    highlight: true,
  },
  {
    id: 'weekend-combo',
    title: 'Weekend treat',
    description: 'K20 off K120 and over, Saturday and Sunday.',
    type: 'fixed',
    value: 20,
    minSubtotal: 120,
    days: [0, 6],
    highlight: true,
  },
];

function isActive(p: Promotion, now: number): boolean {
  if (p.startsAt && now < p.startsAt) return false;
  if (p.endsAt && now > p.endsAt) return false;
  if (p.days && !p.days.includes(new Date(now).getDay())) return false;
  return true;
}

export function activePromotions(now: number = Date.now()): Promotion[] {
  return PROMOTIONS.filter((p) => isActive(p, now));
}

// Promos that apply with no code (automatic), used for the daily special banner.
export function automaticPromotions(now: number = Date.now()): Promotion[] {
  return activePromotions(now).filter((p) => !p.code);
}

export function dailySpecial(now: number = Date.now()): Promotion | undefined {
  return activePromotions(now).find((p) => p.highlight);
}

export function findPromoByCode(code: string, now: number = Date.now()): Promotion | undefined {
  const upper = code.trim().toUpperCase();
  return activePromotions(now).find((p) => p.code?.toUpperCase() === upper);
}

// Kwacha discount for a promo against a subtotal. Returns 0 if the minimum is
// not met. Discount never exceeds the subtotal.
export function computeDiscount(promo: Promotion, subtotal: number): number {
  if (promo.minSubtotal && subtotal < promo.minSubtotal) return 0;
  const raw =
    promo.type === 'percentage' ? Math.round((subtotal * promo.value) / 100) : promo.value;
  return Math.min(raw, subtotal);
}

export { DAY };
