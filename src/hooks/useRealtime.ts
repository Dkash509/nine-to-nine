import { useEffect } from 'react';
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*';

// Subscribe to row changes on a table. No-op when Supabase is not configured,
// so screens can call it unconditionally and stay working in local mode.
export function useRealtimeTable<Row extends Record<string, unknown>>(opts: {
  table: string;
  event?: RealtimeEvent;
  filter?: string;
  enabled?: boolean;
  onChange: (payload: RealtimePostgresChangesPayload<Row>) => void;
}): void {
  const { table, event = '*', filter, enabled = true, onChange } = opts;
  useEffect(() => {
    if (!supabase || !enabled) return;
    const channel = supabase
      .channel(`rt:${table}:${filter ?? 'all'}`)
      .on<Row>(
        'postgres_changes',
        { event, schema: 'public', table, filter },
        (payload) => onChange(payload)
      )
      .subscribe();
    return () => {
      void supabase?.removeChannel(channel);
    };
    // onChange is intentionally omitted; pass a stable callback (useCallback).
  }, [table, event, filter, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
}
