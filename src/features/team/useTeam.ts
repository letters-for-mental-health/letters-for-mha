import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { executives as staticExecutives, type Person } from '../../content/team';
import { normalizeRegion } from './region';

/** Row shape of the nlmha_people_public view (filled from the directors sheet). */
type PersonPublic = {
  id: string;
  name: string;
  role: 'executive' | 'director' | 'coordinator';
  title: string | null;
  focus: string[] | null;
  region: string | null;
  school: string | null;
  bio: string | null;
  photo_path: string | null;
  sort_order: number | null;
};

export type Team = {
  executives: Person[];
  directors: Person[];
  /** Names only. */
  coordinators: string[];
  loading: boolean;
  error: boolean;
};

const EMPTY: Team = { executives: staticExecutives, directors: [], coordinators: [], loading: false, error: false };

// Static executives come first; a sheet executive with the same name is dropped. Directors are
// never de-duped against them (a static executive can also be a director).
const staticNames = new Set(staticExecutives.map((p) => p.name.trim().toLowerCase()));

const DEFAULT_TITLE = { executive: 'Executive', director: 'Director', coordinator: 'Coordinator' };

function toPerson(r: PersonPublic): Person {
  return {
    name: r.name,
    role: r.title || DEFAULT_TITLE[r.role],
    photo: r.photo_path ? supabase?.storage.from('nlmha-team-photos').getPublicUrl(r.photo_path).data.publicUrl : undefined,
    bio: r.bio || undefined,
    focus: r.focus?.length ? r.focus : undefined,
    region: normalizeRegion(r.region),
    school: r.school || undefined,
  };
}

/**
 * Executives, directors and coordinators from nlmha_people_public. Co-founders are not here:
 * they stay hardcoded in src/content/team.ts, as do the static executives listed first. With no
 * env, a failed query or no rows, every live group is empty and the About page shows its onboarding state. There is no placeholder fallback.
 */
export function useTeam(): Team {
  const [team, setTeam] = useState<Team>(supabase ? { ...EMPTY, loading: true } : EMPTY);
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    (async () => {
      const { data, error } = await supabase
        .from('nlmha_people_public')
        .select('id, name, role, title, focus, region, school, bio, photo_path, sort_order')
        .order('sort_order', { ascending: true, nullsFirst: false })
        .order('name');
      if (!live) return;
      if (error) return setTeam({ ...EMPTY, error: true });
      const rows = (data ?? []) as PersonPublic[];
      const of = (role: PersonPublic['role']) => rows.filter((r) => r.role === role);
      setTeam({
        executives: [
          ...staticExecutives,
          ...of('executive').map(toPerson).filter((p) => !staticNames.has(p.name.trim().toLowerCase())),
        ],
        directors: of('director').map(toPerson),
        coordinators: of('coordinator').map((r) => r.name),
        loading: false,
        error: false,
      });
    })();
    return () => {
      live = false;
    };
  }, []);
  return team;
}
