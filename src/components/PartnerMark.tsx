import type { Partner } from '../content/partners';

/** Logo on a white tile, or the name as a text wordmark when there is no logo file. Never a broken image. */
export function PartnerMark({ p, className = 'h-24' }: { p: Partner; className?: string }) {
  return (
    <div className={`flex w-full items-center justify-center rounded-xl bg-white p-3 ring-1 ring-line/60 ${className}`}>
      {p.logo ? (
        <img src={`/partner-logos/${p.logo}`} alt={`${p.name} logo`} loading="lazy" className="max-h-full max-w-full object-contain" />
      ) : (
        <span className="text-center font-serif text-lg font-semibold leading-tight text-ink">{p.name}</span>
      )}
    </div>
  );
}
