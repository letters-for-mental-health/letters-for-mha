import { useMemo, useState } from 'react';
import { GENERIC_RESOURCE, countries, type Resource } from '../content/countries';
import { SUPPORT } from '../lib/safeguarding';

// Data comes from countries.ts (verified: true only) and SUPPORT. New country entries show up here on their own.
type Group = { name: string; items: Resource[] };

const tel = (href: string) => (href.startsWith('tel:') ? href.slice(4) : undefined);

function buildGroups(): Group[] {
  const map = new Map<string, Resource[]>();
  for (const c of Object.values(countries)) {
    const items = (c.resources ?? []).filter((r) => r.verified);
    if (items.length) map.set(c.name, [...(map.get(c.name) ?? []), ...items]);
  }
  for (const s of SUPPORT.filter((x) => x.country)) {
    const phone = tel(s.href);
    map.set(s.country!, [
      ...(map.get(s.country!) ?? []),
      { name: s.label, what: s.detail, phone, tel: phone, url: phone ? undefined : s.href, source: s.href, verified: true },
    ]);
  }
  return [...map].map(([name, items]) => ({ name, items })).sort((a, b) => a.name.localeCompare(b.name));
}

// ponytail: tiny timezone hint, used after the browser language regions. Extend as countries are added.
const TZ_REGION: [string, string][] = [
  ['America/Toronto', 'CA'], ['America/Vancouver', 'CA'], ['America/Edmonton', 'CA'], ['America/Winnipeg', 'CA'], ['America/Halifax', 'CA'],
  ['Australia/', 'AU'], ['Asia/Singapore', 'SG'], ['Asia/Kolkata', 'IN'], ['Asia/Calcutta', 'IN'], ['Africa/Nairobi', 'KE'],
  ['Europe/Dublin', 'IE'], ['Asia/Bangkok', 'TH'], ['Asia/Karachi', 'PK'], ['Asia/Amman', 'JO'], ['Europe/Berlin', 'DE'],
  ['Asia/Kuala_Lumpur', 'MY'], ['Asia/Manila', 'PH'], ['Europe/London', 'GB'], ['America/New_York', 'US'], ['America/Chicago', 'US'], ['America/Denver', 'US'], ['America/Phoenix', 'US'], ['America/Los_Angeles', 'US'], ['America/Anchorage', 'US'], ['Pacific/Honolulu', 'US'],
];

const ALIAS: Record<string, string> = { 'United Kingdom': 'England', 'Palestinian Territories': 'Palestine' };

/** Best guess of the visitor's country name, no network and no permission prompt. */
function guessCountry(): string | undefined {
  try {
    const names = new Intl.DisplayNames(['en'], { type: 'region' });
    const regions = navigator.languages.map((l) => new Intl.Locale(l).region).filter(Boolean) as string[];
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    const tzRegion = TZ_REGION.find(([p]) => tz.startsWith(p))?.[1];
    const n = [...regions, tzRegion].map((r) => (r ? names.of(r) : undefined)).find(Boolean);
    return n ? ALIAS[n] ?? n : undefined;
  } catch {
    return undefined;
  }
}

function ResourceCard({ r }: { r: Resource }) {
  return (
    <li className="rounded-2xl bg-paper p-5 ring-1 ring-line">
      <p className="font-serif text-[1.1rem] font-semibold text-ink">{r.name}</p>
      <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-muted">{r.what}</p>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
        {r.phone && <a href={`tel:${r.tel ?? r.phone}`} className="text-link inline-flex min-h-[44px] items-center">Call {r.phone}</a>}
        {r.url && <a href={r.url} target={r.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-link inline-flex min-h-[44px] items-center">{r.url.startsWith("sms:") ? "Text" : "Website"}</a>}
      </p>
    </li>
  );
}

export default function Helplines() {
  const groups = useMemo(() => buildGroups(), []);
  const guess = useMemo(() => groups.find((g) => g.name === guessCountry())?.name ?? '', [groups]);
  const [pick, setPick] = useState(guess);
  const current = groups.find((g) => g.name === pick);

  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      <h1 className="h-page">Helplines</h1>
      <p className="lede mt-6 max-w-xl">Free, confidential places to talk to someone. This site is not monitored for emergencies.</p>
      <p className="mt-4 max-w-xl font-semibold text-ink">In an emergency, call your local emergency number.</p>

      <section className="mt-10 rounded-2xl bg-paper p-6 ring-1 ring-line">
        <p className="label">Anywhere in the world</p>
        <p className="mt-2 font-serif text-[1.4rem] font-semibold text-ink">{GENERIC_RESOURCE.name}</p>
        <p className="mt-1 max-w-xl text-ink-muted">{GENERIC_RESOURCE.what} Choose your country and find a line that fits.</p>
        <a href={GENERIC_RESOURCE.url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 inline-flex">Open Find a Helpline</a>
      </section>

      <section className="mt-12" aria-labelledby="your-country">
        <h2 id="your-country" className="font-serif text-[1.5rem] font-semibold text-ink">Your country</h2>
        <label htmlFor="country" className="mt-3 block text-[0.95rem] text-ink-muted">
          {guess ? 'We guessed from your browser settings. Change it if it is wrong.' : 'Pick a country.'}
        </label>
        <select
          id="country"
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          className="mt-2 w-full max-w-sm rounded-lg bg-paper px-3 py-2.5 text-ink ring-1 ring-line focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <option value="">Another country</option>
          {groups.map((g) => (
            <option key={g.name} value={g.name}>{g.name}</option>
          ))}
        </select>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {current ? current.items.map((r) => <ResourceCard key={r.name} r={r} />) : <ResourceCard r={GENERIC_RESOURCE} />}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="all-countries">
        <h2 id="all-countries" className="font-serif text-[1.5rem] font-semibold text-ink">All countries</h2>
        {groups.map((g) => (
          <div key={g.name} className="mt-8">
            <h3 className="font-serif text-[1.15rem] font-semibold text-ink">{g.name}</h3>
            <ul className="mt-3 grid gap-4 sm:grid-cols-2">
              {g.items.map((r) => <ResourceCard key={r.name} r={r} />)}
            </ul>
          </div>
        ))}
        <p className="mt-10 text-ink-muted">Not on the list? Use Find a Helpline above.</p>
      </section>
    </article>
  );
}
