import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';

type NotificationCenterState = {
  readIds: string[];
  markRead: (ids: string[]) => void;
};

// Tracks which notification feed items the customer has seen. The feed itself is
// composed in the Notification Center screen from orders, promotions, loyalty,
// and announcements, so each item has a stable id used here for the unread badge.
export const useNotificationCenter = create<NotificationCenterState>()(
  persist(
    (set, get) => ({
      readIds: [],
      markRead: (ids) => {
        const merged = new Set([...get().readIds, ...ids]);
        set({ readIds: Array.from(merged) });
      },
    }),
    {
      name: 'ntn.notifcenter.v1',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
