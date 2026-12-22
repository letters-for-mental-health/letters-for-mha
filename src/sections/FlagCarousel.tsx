import { useState } from 'react';
import { useReach } from '../features/reach/useReach';

// Place name (as in reach.json) -> file in public/flags. Unknown names are skipped.
// Northern Ireland uses the Union Flag on purpose: flag-icons' gb-nir is the Ulster Banner.
const CODES: Record<string, string> = {
  'United States': 'us',
  Canada: 'ca',
  England: 'gb-eng',
  India: 'in',
  Ireland: 'ie',
  Kenya: 'ke',
  Malaysia: 'my',
  Nigeria: 'ng',
  'Northern Ireland': 'gb',
  Philippines: 'ph',
  Scotland: 'gb-sct',
  Singapore: 'sg',
  Wales: 'gb-wls',
};
const label = (n: string) => (n === 'Philippines' ? 'the Philippines' : n);

/** Confirmed places only (the US plus reach.json countries_confirmed). CSS marquee; static wrapped row for reduced motion. */
export function FlagCarousel() {
  const reach = useReach();
  const [paused, setPaused] = useState(false);
  if (!reach || reach === 'error') return null;
  const places = ['United States', ...reach.countries_confirmed.filter((c) => c !== 'United States')].filter((n) => CODES[n]);
  if (!places.length) return null;

  const row = (hidden: boolean) => (
    <ul className="flag-track" aria-hidden={hidden || undefined}>
      {places.map((n) => (
        <li key={n} className="flag-item">
          <img src={`/flags/${CODES[n]}.svg`} alt="" width={48} height={36} loading="lazy" className="h-9 w-12 rounded-sm object-cover ring-1 ring-ink/15" />
          <span className="text-[0.85rem] text-ink">{n}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={`Where we have confirmed clubs or directors: ${places.map(label).join(', ')}`} className={`flag-marquee overflow-hidden py-8${paused ? ' flag-paused' : ''}`}>
      <p className="label text-center text-ink-muted">Taking part so far</p>
      <p className="mb-4 text-center motion-reduce:hidden">
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className="text-link inline-flex min-h-[44px] items-center text-sm">{paused ? 'Play' : 'Pause'}</button>
      </p>
      <div className="flag-viewport">
        {row(false)}
        {row(true)}
        {row(true)}
        {row(true)}
      </div>
    </section>
  );
}
