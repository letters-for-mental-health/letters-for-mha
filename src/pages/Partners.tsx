import { Crane } from '../components/motion/Crane';
import { PartnerMark } from '../components/PartnerMark';
import { DraftBanner } from '../components/layout/DraftBanner';
import { partnerCopy as c, visiblePartners } from '../content/partners';
import { pages } from '../content/pages';

const linkLabel = (u: string) => { const h = new URL(u).hostname.replace(/^www\./, ''); return h === 'facebook.com' ? 'Facebook page' : `Visit ${h}`; };
const regions = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'] as const;

export default function Partners() {
  const groups = regions.map((r) => [r, visiblePartners.filter((p) => p.region === r)] as const).filter(([, l]) => l.length);
  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      {pages['/partners']?.noindex && <DraftBanner />}
      <header className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <h1 className="h-page">{c.heading}</h1>
          <p className="lede mt-6 max-w-xl">{c.intro}</p>
        </div>
        <Crane className="hidden w-48 -rotate-6 justify-self-end md:col-span-4 md:block" />
      </header>

      <div className="mt-16 border-t border-ink/20">
        {groups.length === 0 && <p className="py-10 text-[1.05rem] text-ink-muted">{c.empty}</p>}
        {groups.map(([region, list]) => (
          <section key={region} aria-labelledby={`r-${region}`} className="grid gap-5 border-b border-ink/15 py-8 md:grid-cols-[12rem_1fr] md:gap-8">
            <h2 id={`r-${region}`} className="label text-ink-muted">{region}</h2>
            <ul className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <li key={p.slug} className="flex flex-col gap-3 rounded-2xl bg-paper p-4 ring-1 ring-line">
                  <PartnerMark p={p} />
                  <div className="flex-1">
                    <h3 className="font-serif text-[1.1rem] font-semibold leading-snug text-ink">{p.name}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{p.country} · {p.type}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="text-link inline-flex min-h-[44px] items-center text-sm">
                      {linkLabel(p.url)}
                    </a>
                    {!p.ok && <span className="rounded-full bg-yellow-soft/60 px-3 py-1 text-xs text-ink-deep">{c.draftTag}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-12 grid gap-4 rounded-2xl bg-paper p-6 ring-1 ring-line md:grid-cols-[1fr_auto] md:items-center md:p-8">
        <div>
          <h2 className="font-serif text-[1.3rem] font-semibold text-ink">{c.becomeHeading}</h2>
          <p className="mt-2 max-w-xl text-[1.02rem] text-ink-muted">{c.becomeBody}</p>
        </div>
        <a href={`mailto:${c.email}`} className="btn-primary min-h-[44px]">{c.becomeCta}</a>
      </section>
    </article>
  );
}
