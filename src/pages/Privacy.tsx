import { Link } from 'react-router-dom';
import { newsletterPrivacySection, privacyPage as p, type LegalSection } from '../content/copy';
import { Crane } from '../components/motion/Crane';

// Copy lives in src/content/copy.ts (privacyPage).
export default function Privacy() {
  const all: LegalSection[] = p.sections;
  const sections = __SHOW_DRAFTS__ ? [...all.slice(0, -1), newsletterPrivacySection, all[all.length - 1]] : all;
  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      <header className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <h1 className="h-page">{p.heading}</h1>
          <p className="lede mt-6 max-w-xl">{p.intro}</p>
        </div>
        <Crane className="hidden w-48 -rotate-6 justify-self-end md:col-span-4 md:block" />
      </header>

      <div className="mt-16 grid gap-x-12 border-t border-ink/20 md:grid-cols-12">
        <div className="md:col-span-8">
          {sections.map((s, i) => (
            <section key={s.heading} className="grid gap-2 border-b border-ink/15 py-7 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <h2 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">{s.heading}</h2>
              <div className="max-w-[38rem] space-y-3 text-[1.05rem] leading-relaxed text-ink-muted">
                {s.body.map((b) => (
                  <p key={b}>{b}</p>
                ))}
                {s.link && (
                  <p>
                    <Link to={s.link.to} className="text-link">
                      {s.link.label}
                    </Link>
                  </p>
                )}
                {i === sections.length - 1 && (
                  <p>
                    <a href={`mailto:${p.contactEmail}`} className="text-link">
                      {p.contactEmail}
                    </a>
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>

        <aside className="pt-7 md:col-span-4">
          <p className="border border-ink/15 bg-paper/60 px-5 py-4 text-[0.95rem] leading-relaxed text-ink-muted">{p.crisis}</p>
          <p className="mt-4"><Link to="/helplines" className="text-link">Helplines by country</Link></p>
          <p className="caption mt-6 text-ink-muted">Last updated {p.updated}</p>
        </aside>
      </div>
    </article>
  );
}
