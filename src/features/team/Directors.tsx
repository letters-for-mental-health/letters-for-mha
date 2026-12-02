import { useMemo, useState } from 'react';
import type { Person } from '../../content/team';
import { Portrait } from './Portrait';
import { TIER_NAME, TIER_ORDER, placeLabel, tierOf, type Tier } from './region';

const GENERIC = /^director( of outreach)?$/i;

/** Directors grouped into tiers (TIER_ORDER). Empty tiers are not rendered. Chips filter by focus only; where a director is is the tier. */
export function Directors({ people }: { people: Person[] }) {
  const [filter, setFilter] = useState<string | null>(null);
  const tags = useMemo(() => [...new Set(people.flatMap((p) => p.focus ?? []))].sort(), [people]);
  const shown = filter ? people.filter((p) => p.focus?.includes(filter)) : people;
  // A director with no region has no tier; they go with the cities rather than disappearing.
  const byTier = (t: Tier) => shown.filter((p) => (tierOf(p.region) ?? 'city') === t);

  return (
    <div>
      {tags.length > 1 && (
        <div role="group" aria-label="Filter directors" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[null, ...tags].map((t) => (
            <button
              key={t ?? 'all'}
              type="button"
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
              className={`min-h-[44px] shrink-0 rounded-full px-4 py-2 font-comfortaa text-xs font-semibold transition-colors duration-150 ease-paper ${
                filter === t ? 'bg-ink text-cream' : 'text-ink ring-1 ring-inset ring-ink/20 hover:ring-ink/50'
              }`}
            >
              {t ?? 'Everyone'}
            </button>
          ))}
        </div>
      )}
      <div className="space-y-14 sm:space-y-16">
        {TIER_ORDER.map((t) => {
          const list = byTier(t);
          if (!list.length) return null;
          const heading = `Directors of ${TIER_NAME[t]} Outreach`;
          return (
            <section key={t} aria-labelledby={`dir-${t}`}>
              <h3 id={`dir-${t}`} className="flex items-baseline gap-3 border-b border-ink/15 pb-3 font-serif text-2xl leading-tight text-ink sm:text-3xl">
                {heading}
                <span className="font-comfortaa text-xs font-semibold tabular-nums text-ink-muted">{list.length}</span>
              </h3>
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5 xl:grid-cols-6">
                {list.map((p, i) => (
                  <li key={`${p.name}-${i}`}>
                    <Portrait person={p} className="rounded-sm" />
                    <p className="mt-3 font-serif text-lg leading-tight text-ink">{p.name}</p>
                    <p className="mt-1 font-comfortaa text-xs leading-snug text-ink-muted">{GENERIC.test(p.role) ? `Director of ${TIER_NAME[t]} Outreach` : p.role}</p>
                    {(p.school || p.region) && (
                      <p className="mt-0.5 font-comfortaa text-xs text-ink-muted">{[p.school, p.region && placeLabel(p.region)].filter(Boolean).join(' · ')}</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} directors shown</p>
    </div>
  );
}
