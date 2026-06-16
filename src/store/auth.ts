import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { isSupabaseConfigured } from '../config/env';
import { getProfile, signOut as serviceSignOut } from '../services/auth';
import { setMonitoringUser } from '../services/monitoring';
import type { UserRow } from '../types/database';

type AuthStatus = 'unknown' | 'signedOut' | 'signedIn';

type AuthState = {
  status: AuthStatus;
  userId: string | null;
  profile: UserRow | null;
  initialized: boolean;
  init: () => void;
  signInDemo: (role?: UserRow['role']) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

function demoProfile(role: UserRow['role']): UserRow {
  const isRider = role === 'rider';
  return {
    id: isRider ? 'demo-rider' : 'demo-manager',
    full_name: isRider ? 'Kelvin M.' : 'Demo Manager',
    phone: isRider ? '+260 977 010 010' : '+260 977 000 000',
    email: isRider ? 'rider@9to9.local' : 'demo@9to9.local',
    role,
    created_at: new Date().toISOString(),
  };
}

// Session persistence is handled by the Supabase client (AsyncStorage adapter).
// This store mirrors auth state into React so screens can react to it.
export const useAuth = create<AuthState>((set, get) => ({
  status: isSupabaseConfigured ? 'unknown' : 'signedOut',
  userId: null,
  profile: null,
  initialized: false,
  init: () => {
    if (get().initialized) return;
    set({ initialized: true });
    if (!supabase) {
      set({ status: 'signedOut' });
      return;
    }
    const applySession = async (uid: string | null) => {
      setMonitoringUser(uid);
      if (uid) {
        set({ status: 'signedIn', userId: uid, profile: await getProfile(uid) });
      } else {
        set({ status: 'signedOut', userId: null, profile: null });
      }
    };
    void supabase.auth.getSession().then(({ data }) => applySession(data.session?.user.id ?? null));
    supabase.auth.onAuthStateChange((_event, session) =>
      applySession(session?.user.id ?? null)
    );
  },
  signInDemo: (role = 'manager') => {
    const profile = demoProfile(role);
    set({ status: 'signedIn', userId: profile.id, profile, initialized: true });
  },
  refreshProfile: async () => {
    const uid = get().userId;
    if (!uid) return;
    set({ profile: await getProfile(uid) });
  },
  signOut: async () => {
    if (supabase) await serviceSignOut();
    setMonitoringUser(null);
    set({ status: 'signedOut', userId: null, profile: null });
  },
}));
