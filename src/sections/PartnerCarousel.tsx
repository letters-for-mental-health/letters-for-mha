import { Link } from 'react-router-dom';
import { PartnerMark } from '../components/PartnerMark';
import { partnerCopy as c, visiblePartners } from '../content/partners';

// CSS-only marquee (keyframes `partner-scroll` at the end of index.css). Renders nothing until an entry is visible.
export function PartnerCarousel() {
  if (!visiblePartners.length) return null;
  const reps = Math.ceil(8 / visiblePartners.length); // enough tiles that one half is wider than a wide screen
  const half = Array.from({ length: reps }, () => visiblePartners).flat();
  const tile = (p: (typeof half)[number], i: number) => (
    <li key={`${p.slug}-${i}`} className="partner-item w-44 shrink-0 px-2 sm:w-52">
      <PartnerMark p={p} className="h-24 sm:h-28" />
      <p className="mt-2 text-center text-sm text-ink-muted">{p.name}</p>
    </li>
  );
  return (
    <section aria-label={c.carouselLabel} className="partner-band border-y border-ink/15 py-10">
      <div className="mx-auto flex max-w-page items-baseline justify-between gap-4 px-4 pb-6 sm:px-8">
        <h2 className="label text-ink-muted">{c.carouselLabel}</h2>
        <Link to="/partners" className="text-link inline-flex min-h-[44px] items-center text-sm">{c.carouselLink}</Link>
      </div>
      <div className="partner-viewport overflow-hidden">
        <div className="partner-track flex w-max">
          <ul className="partner-set flex">{half.map(tile)}</ul>
          <ul className="partner-set partner-dup flex" aria-hidden="true">{half.map(tile)}</ul>
        </div>
      </div>
    </section>
  );
}
