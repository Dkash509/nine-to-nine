import type { Order, OrderStatus } from '../store/types';
import { activePromotions } from '../data/promotions';
import { ANNOUNCEMENTS } from '../data/announcements';
import { nextReward } from '../data/rewards';

export type FeedKind = 'order' | 'promo' | 'loyalty' | 'announcement';

export type FeedItem = {
  id: string;
  kind: FeedKind;
  title: string;
  body: string;
  at: number;
};

function orderStatusText(status: OrderStatus): string {
  return {
    placed: 'was placed',
    accepted: 'was accepted',
    preparing: 'is being prepared',
    ready: 'is ready',
    out_for_delivery: 'is on the way',
    delivered: 'was delivered',
    cancelled: 'was cancelled',
  }[status];
}

// Composes the notification feed from existing data so the badge count and the
// Notification Center stay in sync without duplicating logic.
export function buildNotificationFeed(params: {
  orders: Order[];
  points: number;
  now?: number;
}): FeedItem[] {
  const now = params.now ?? Date.now();
  const items: FeedItem[] = [];

  for (const order of params.orders.slice(0, 8)) {
    const last = order.statusHistory[order.statusHistory.length - 1];
    items.push({
      id: `order-${order.id}-${order.status}`,
      kind: 'order',
      title: `Order #${order.shortCode} ${orderStatusText(order.status)}`,
      body: order.items.map((i) => `${i.qty}x ${i.name}`).join(', '),
      at: last?.at ?? order.createdAt,
    });
  }

  for (const promo of activePromotions(now)) {
    items.push({
      id: `promo-${promo.id}`,
      kind: 'promo',
      title: promo.title,
      body: promo.description,
      at: now,
    });
  }

  const reward = nextReward(params.points);
  if (reward) {
    items.push({
      id: `loyalty-${reward.id}`,
      kind: 'loyalty',
      title: 'Loyalty rewards',
      body: `You are ${reward.pointsCost - params.points} points from ${reward.title}.`,
      at: now,
    });
  }

  for (const announcement of ANNOUNCEMENTS) {
    items.push({
      id: announcement.id,
      kind: 'announcement',
      title: announcement.title,
      body: announcement.body,
      at: announcement.createdAt,
    });
  }

  return items.sort((a, b) => b.at - a.at);
}
