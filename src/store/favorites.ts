import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from './storage';

type FavoritesState = {
  ids: string[];
  toggle: (id: string) => void;
};

// Favorited menu item ids. Components subscribe to `ids` and derive membership,
// which keeps re-renders correct (selecting a function would not update).
export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set({
          ids: get().ids.includes(id)
            ? get().ids.filter((x) => x !== id)
            : [...get().ids, id],
        }),
    }),
    {
      name: 'ntn.favorites.v1',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
