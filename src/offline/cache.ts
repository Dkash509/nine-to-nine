import AsyncStorage from '@react-native-async-storage/async-storage';

// Generic timestamped cache on top of AsyncStorage. Used for stale-while-revalidate
// reads so the apps keep showing recent data while offline.
type Cached<T> = { at: number; value: T };

const PREFIX = 'ntn.cache.';

export async function cacheSet<T>(key: string, value: T): Promise<void> {
  const payload: Cached<T> = { at: Date.now(), value };
  await AsyncStorage.setItem(PREFIX + key, JSON.stringify(payload));
}

export async function cacheGet<T>(key: string): Promise<Cached<T> | null> {
  const raw = await AsyncStorage.getItem(PREFIX + key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Cached<T>;
  } catch {
    return null;
  }
}
