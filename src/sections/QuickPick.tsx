import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { home } from '../content/copy';
import { QUESTION_CATEGORIES } from '../content/guided';
import { questionParam } from '../lib/answers';

// One question per category (the shortest, so the tiles stay even), each opening /write with it already picked.
const PICKS = QUESTION_CATEGORIES.map((c) => ({ title: c.title, question: c.questions.reduce((a, b) => (b.length < a.length ? b : a)) }));

/** Home #write: pick a question here, write on /write. ?club= from a share link is passed along. */
export function QuickPick() {
  const club = new URLSearchParams(window.location.search).get('club');
  const href = (q?: string) => {
    const p = new URLSearchParams();
    if (q) p.set('q', questionParam(q));
    if (club) p.set('club', club);
    const s = p.toString();
    return `/write${s ? `?${s}` : ''}`;
  };
  return (
    <section id="write" className="mx-auto max-w-page scroll-mt-20 px-4 py-24 sm:px-8 md:py-32">
      <h2 className="h-section">{home.quickPick.heading}</h2>
      <p className="lede mt-4 max-w-xl">{home.quickPick.intro}</p>
      <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-ink-muted">{home.writeLetter.intro}</p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PICKS.map((p) => (
          <li key={p.title}>
            <Link to={href(p.question)} className="group flex h-full flex-col border border-ink/15 bg-cream p-5 transition-colors hover:border-ink">
              <span className="label text-ink-muted">{p.title}</span>
              <span className="mt-3 flex-1 font-serif text-[1.02rem] leading-snug text-ink">{p.question}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 font-comfortaa text-[0.8rem] font-semibold text-ink">
                Answer this <ArrowRight size={15} strokeWidth={2} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link to={href()} className="btn-primary mt-8">{home.quickPick.all}</Link>
    </section>
  );
}
