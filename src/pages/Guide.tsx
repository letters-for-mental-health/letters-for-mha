import { Link } from 'react-router-dom';
import { guidePage as p } from '../content/copy';
import { Crane } from '../components/motion/Crane';

const Section = ({ heading, children }: { heading: string; children: React.ReactNode }) => (
  <section className="grid gap-2 border-b border-ink/15 py-7 sm:grid-cols-[14rem_1fr] sm:gap-8">
    <h2 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink">{heading}</h2>
    <div className="max-w-[38rem] space-y-3 text-[1.05rem] leading-relaxed text-ink-muted">{children}</div>
  </section>
);
const List = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="space-y-2">
    {items.map((item, i) => (
      <li key={i} className="flex gap-3">
        <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 bg-green-deep" aria-hidden="true" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

// Copy lives in src/content/copy.ts (guidePage).
export default function Guide() {
  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      <header className="grid items-end gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <h1 className="h-page">{p.heading}</h1>
          <p className="lede mt-6 max-w-xl">{p.intro}</p>
          <Link to="/write" className="btn-primary mt-8 min-h-[44px]">{p.writeCta}</Link>
        </div>
        <Crane className="hidden w-48 -rotate-6 justify-self-end md:col-span-4 md:block" />
      </header>

      <div className="mt-16 grid gap-x-12 border-t border-ink/20 md:grid-cols-12">
        <div className="md:col-span-8">
          <Section heading={p.bottomLine.heading}>
            <List
              items={[
                ...p.bottomLine.points,
                <>
                  {p.bottomLine.submitBefore}{' '}
                  <Link to="/write" className="text-link">{p.bottomLine.submitLink}</Link>
                  {p.bottomLine.submitAfter}
                </>,
              ]}
            />
          </Section>

          <Section heading={p.topics.heading}>
            <List items={p.topics.points} />
            <p>{p.topics.note}</p>
          </Section>

          <Section heading={p.tips.heading}>
            <List items={p.tips.points.map((t) => <><strong className="font-semibold text-ink">{t.lead}</strong> {t.text}</>)} />
          </Section>

          <Section heading={p.sample.heading}>
            <p className="text-[0.95rem]">{p.sample.note}</p>
            <div className="border border-ink/10 bg-cream/70 p-6 sm:p-8">
              <div className="space-y-4 text-[1.02rem] leading-[1.75] text-ink-muted">
                <p className="text-ink">{p.sample.salutation}</p>
                {p.sample.paragraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                <p className="pt-2">{p.sample.signoff}</p>
                <p className="font-caveat text-[1.7rem] leading-none text-ink">{p.sample.signature}</p>
              </div>
            </div>
          </Section>

          <Section heading={p.submit.heading}>
            <p>
              {p.submit.intro}{' '}
              <Link to="/write" className="text-link">{p.submit.link}</Link>{' '}
              {p.submit.after}
            </p>
            <List items={p.submit.points} />
          </Section>

          <Section heading={p.struggling.heading}>
            <p>{p.struggling.body}</p>
          </Section>

          <Section heading={p.questions.heading}>
            <p>{p.questions.body}</p>
            <p>
              {p.questions.emailLabel}{' '}
              <a href={`mailto:${p.questions.email}`} className="text-link">{p.questions.email}</a>
            </p>
          </Section>
        </div>

        <aside className="pt-7 md:col-span-4">
          <p className="caption text-ink-muted">Last updated {p.updated}</p>
        </aside>
      </div>
    </article>
  );
}
