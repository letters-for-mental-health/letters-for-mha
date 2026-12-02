import { useEffect, useState } from 'react';

/** public/reach.json, edited by hand in this repo (the one source for reach numbers). "Confirmed" = a club or director is signed up; "talking" = in conversation. */
export type Reach = {
  updated: string;
  states_confirmed: string[];
  states_talking: string[];
  countries_confirmed: string[];
  countries_talking: string[];
};

const isList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Fetched at runtime so each day's file shows without a deploy. null while loading, 'error' hides the section. */
export function useReach() {
  const [reach, setReach] = useState<Reach | null | 'error'>(null);
  useEffect(() => {
    let live = true;
    fetch('/reach.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => {
        if (!live) return;
        const ok = j && typeof j.updated === 'string' && ['states_confirmed', 'states_talking', 'countries_confirmed', 'countries_talking'].every((k) => isList(j[k]));
        setReach(ok ? j : 'error');
      })
      .catch(() => live && setReach('error'));
    return () => {
      live = false;
    };
  }, []);
  return reach;
}
