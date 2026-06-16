import { useEffect } from 'react';
import * as Location from 'expo-location';
import { updateRiderLocation } from '../services/riderLocation';

// Battery-conscious foreground tracking: only runs while a delivery is active,
// uses balanced accuracy, and throttles to every 15 seconds or 75 metres. It
// stops as soon as the delivery finishes or the screen unmounts. Background
// tracking (app closed) needs a development build + a background task; this is
// the foreground baseline that works in Expo Go.
export function useRiderTracking(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || cancelled) return;
      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 15000,
          distanceInterval: 75,
        },
        (pos) => {
          void updateRiderLocation(pos.coords.latitude, pos.coords.longitude);
        }
      );
    })();

    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [active]);
}
