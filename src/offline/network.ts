import NetInfo from '@react-native-community/netinfo';
import { create } from 'zustand';

type NetworkState = {
  isOnline: boolean;
  setOnline: (online: boolean) => void;
};

// Connectivity is both a React store (for banners and reactive screens) and a
// synchronously-readable value (for the outbox, which decides queue vs send).
export const useNetwork = create<NetworkState>((set) => ({
  isOnline: true,
  setOnline: (online) => set({ isOnline: online }),
}));

let started = false;

// Call once at app start. Subscribes to NetInfo and mirrors status into the store.
export function startNetworkMonitor(): () => void {
  if (started) return () => undefined;
  started = true;
  const unsubscribe = NetInfo.addEventListener((state) => {
    // Treat "unknown reachability" as online to avoid false offline banners.
    const online = Boolean(state.isConnected) && state.isInternetReachable !== false;
    useNetwork.getState().setOnline(online);
  });
  return unsubscribe;
}

export const isOnlineNow = (): boolean => useNetwork.getState().isOnline;
