import { requireSupabase } from './supabase';
import { isDemo } from '../config/env';
import type { RiderProfileRow } from '../types/database';

// One row per rider holds the latest location (an upsert, not a history insert),
// which keeps write volume low. For very high rider counts, prefer a Supabase
// Realtime broadcast channel for location and persist only periodically.
export async function updateRiderLocation(lat: number, lng: number): Promise<void> {
  if (isDemo) return;
  const sb = requireSupabase();
  const { data } = await sb.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return;
  await sb.from('rider_profiles').upsert(
    {
      user_id: uid,
      current_lat: lat,
      current_lng: lng,
      location_updated_at: new Date().toISOString(),
      is_online: true,
    },
    { onConflict: 'user_id' }
  );
}

export async function setRiderOnline(online: boolean): Promise<void> {
  if (isDemo) return;
  const sb = requireSupabase();
  const { data } = await sb.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return;
  await sb.from('rider_profiles').upsert({ user_id: uid, is_online: online }, { onConflict: 'user_id' });
}

export async function getRiderProfile(userId: string): Promise<RiderProfileRow | null> {
  if (isDemo) return null;
  const sb = requireSupabase();
  const { data, error } = await sb.from('rider_profiles').select('*').eq('user_id', userId).maybeSingle();
  if (error || !data) return null;
  return data as RiderProfileRow;
}
