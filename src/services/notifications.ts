import { Platform } from 'react-native';
import { requireSupabase } from './supabase';
import type { NotificationRow } from '../types/database';

// Push notification architecture is prepared but not fully implemented, by
// design. To enable real push:
//   1. npx expo install expo-notifications expo-device
//   2. request permission and read the Expo push token
//   3. call savePushToken(userId, token)
//   4. a server or Supabase Edge Function reads push_tokens and calls the Expo
//      push API when orders change.
// Realtime (useRealtime) already keeps open apps in sync; push covers closed apps.

export async function registerForPushNotifications(_userId: string): Promise<string | null> {
  // Returns null until expo-notifications is added. Kept as the single
  // integration point so wiring it up later touches one function.
  return null;
}

export async function savePushToken(userId: string, token: string): Promise<void> {
  const sb = requireSupabase();
  const platform: PushTokenPlatform =
    Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
  await sb
    .from('push_tokens')
    .upsert({ user_id: userId, token, platform }, { onConflict: 'token' });
}

export async function listNotifications(userId: string): Promise<NotificationRow[]> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as NotificationRow[];
}

export async function markNotificationRead(id: string): Promise<void> {
  const sb = requireSupabase();
  await sb.from('notifications').update({ read: true }).eq('id', id);
}

type PushTokenPlatform = 'ios' | 'android' | 'web';
