import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { useReach } from '../features/reach/useReach';
import { countConfirmedCountries } from '../features/reach/names';
import type { ClubCounts } from '../content/copy';

/** One row of nlmha_stats_public, computed from the clubs sheet (same number as the DFM banner). */
type StatsRow = { total_students: number | null; clubs: number | null };

/**
 * Students and clubs from nlmha_stats_public; states and countries from public/reach.json, so they always match the
 * reach map (a place counts once it has a club or a director). The US counts as a country once any US state is confirmed. `undefined` while loading, `null` when there is no env,
 * the query fails or the row is incomplete. Callers hide the stats on `null`; there is no fallback number.
 * If reach.json fails, states and countries are left out rather than shown from another source.
 */
export function useAllianceStats(): ClubCounts | null | undefined {
  const [row, setRow] = useState<StatsRow | null | undefined>(supabase ? undefined : null);
  const reach = useReach();
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    supabase
      .from('nlmha_stats_public')
      .select('total_students, clubs')
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!live) return;
        const r = data as StatsRow | null;
        setRow(!error && r?.total_students != null && r.clubs != null ? r : null);
      });
    return () => {
      live = false;
    };
  }, []);
  if (row === null) return null;
  if (row === undefined || reach === null) return undefined;
  const places = reach === 'error' ? {} : { states: reach.states_confirmed.length, countries: countConfirmedCountries(reach.countries_confirmed, reach.states_confirmed) };
  return { students: row.total_students!, clubs: row.clubs!, ...places };
}
