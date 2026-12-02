import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

/** Row shape of the nlmha_clubs_public view. */
export type Club = {
  id: string;
  name: string;
  school: string | null;
  /** Null for state-only or unresolved clubs. */
  city: string | null;
  state: string | null;
  lat: number | null;
  lng: number | null;
  member_count: number;
  /** Last sync that touched this club; drives the map's "Updated <date>" line. */
  updated_at?: string; // absent on mock clubs
};

export type ClubsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; clubs: Club[]; mock: boolean; /** ISO time of the latest club change; null for mock data. */ updatedAt: string | null };

/** Active clubs from Supabase. Sample clubs from mock.ts only in local dev without env; a production build without env shows the error state. */
export function useClubs(): ClubsState {
  const [state, setState] = useState<ClubsState>({ status: 'loading' });
  useEffect(() => {
    let live = true;
    (async () => {
      if (!supabase) {
        if (!import.meta.env.DEV) return setState({ status: 'error' });
        const { MOCK_CLUBS } = await import('./mock');
        if (live) setState({ status: 'ready', clubs: MOCK_CLUBS, mock: true, updatedAt: null });
        return;
      }
      const { data, error } = await supabase
        .from('nlmha_clubs_public')
        .select('id, name, school, city, state, lat, lng, member_count, updated_at');
      if (!live) return;
      if (error) return setState({ status: 'error' });
      const clubs: Club[] = data ?? [];
      // ISO strings in the same zone sort lexically.
      const updatedAt = clubs.reduce<string | null>((max, c) => (c.updated_at && (!max || c.updated_at > max) ? c.updated_at : max), null);
      setState({ status: 'ready', clubs, mock: false, updatedAt });
    })();
    return () => {
      live = false;
    };
  }, []);
  return state;
}

export const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
  CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky',
  LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
  NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota',
  OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island',
  SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};
