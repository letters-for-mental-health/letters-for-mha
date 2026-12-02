import { Link } from 'react-router-dom';
import { useAllianceStats } from '../lib/useAllianceStats';
import { useReach } from '../features/reach/useReach';
import { roundClosed } from '../lib/deadline';


const asOf = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
};

/** Live numbers under the hero. A tile with no data is left out; there are no fallback numbers. */
export function ImpactBand() {
  const stats = useAllianceStats();
  const reach = useReach();
  const tiles = stats
    ? [
        { n: stats.students, one: 'student in the Alliance', many: 'students in the Alliance' },
        { n: stats.clubs, one: 'student club', many: 'student clubs' },
        { n: stats.states, one: 'US state or territory', many: 'US states and territories' },
        { n: stats.countries, one: 'country', many: 'countries' },
      ].flatMap((t) => (t.n == null ? [] : [{ value: t.n.toLocaleString('en-US'), label: t.n === 1 ? t.one : t.many }]))
    : [];
  const updated = reach && reach !== 'error' ? asOf(reach.updated) : null;
  const showDeadline = !roundClosed();
  if (!tiles.length && !showDeadline) return null;

  return (
    <section aria-label="Our reach" className="border-y border-ink/15 bg-paper-deep/50">
      <div className="mx-auto max-w-page px-4 py-8 sm:px-8 md:py-10">
        <div className={`grid gap-x-6 gap-y-6 ${tiles.length ? 'grid-cols-2 md:grid-cols-[repeat(4,1fr)_1.5fr]' : 'max-w-xs grid-cols-1'}`}>
          {tiles.map((t) => (
            <dl key={t.label} className="flex flex-col-reverse justify-end">
              <dt className="label mt-2 text-ink-muted">{t.label}</dt>
              <dd className="display text-[clamp(2rem,4vw,3rem)] leading-none tabular-nums">{t.value}</dd>
            </dl>
          ))}
          {showDeadline && (
            <Link
              to="/write"
              className={`${tiles.length ? 'col-span-2 md:col-span-1' : ''} rounded-2xl bg-paper p-4 ring-1 ring-line transition-colors hover:bg-yellow-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
            >
              <span className="label block text-ink-muted">Last day for letters</span>
              <span className="mt-1 block font-serif text-[1.25rem] leading-snug text-ink">Monday, November 30</span>
            </Link>
          )}
        </div>
        {updated && <p className="mt-5 text-[0.8rem] text-ink-muted">As of {updated}</p>}
      </div>
    </section>
  );
}
