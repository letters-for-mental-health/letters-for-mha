import { Link } from 'react-router-dom';

// DRAFT, preview only (route is behind __SHOW_DRAFTS__). Not for production until:
//  1. a school counselor has read it and a safe-messaging check is done (open since Nov 3),
//  2. the event date, time, place and trainer are confirmed (see TODO below), and
//  3. the student lead and school have OK'd being named.
// Deliberately left out: the personal story from the student's impact statement and any named person or school.
const quotes = [
  'QPR gives ordinary people the tools to recognize warning signs and connect someone with help.',
  'No student should feel like they have to face a mental health crisis alone.',
];

const steps = [
  ['Question', 'Ask someone directly whether they are thinking about suicide.'],
  ['Persuade', 'Listen, and encourage them to get help.'],
  ['Refer', 'Connect them with someone who can help.'],
] as const;

export default function Qpr() {
  return (
    <article className="mx-auto max-w-page px-4 pb-16 pt-32 sm:px-8 sm:pt-40">
      <p className="label text-ink">Student-led campaign</p>
      <h1 className="h-page mt-5">Help bring QPR suicide-prevention training to schools</h1>
      <p className="lede mt-6 max-w-xl">
        QPR stands for Question, Persuade, Refer. It is a short training that teaches ordinary people how to notice warning signs and connect a friend with help, much like CPR teaches first aid.
      </p>
      <Link to="/write" className="btn-primary mt-10">Write a supporting letter</Link>

      <section aria-labelledby="qpr-steps" className="mt-16 border-t border-ink/20 pt-8">
        <h2 id="qpr-steps" className="font-serif text-[1.6rem] font-semibold text-ink">What QPR teaches</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map(([name, text], i) => (
            <li key={name} className="rounded-2xl bg-paper p-6 ring-1 ring-line">
              <p className="label text-ink-muted">Step {i + 1}</p>
              <p className="mt-2 font-serif text-[1.3rem] font-semibold text-ink">{name}</p>
              <p className="mt-2 text-ink-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="qpr-why" className="mt-16 border-t border-ink/20 pt-8">
        <h2 id="qpr-why" className="font-serif text-[1.6rem] font-semibold text-ink">Why students want it</h2>
        <div className="mt-6 max-w-2xl space-y-6">
          {quotes.map((q) => (
            <blockquote key={q} className="border-l-2 border-ink/30 pl-5 font-serif text-[1.2rem] leading-snug text-ink">
              &ldquo;{q}&rdquo;
            </blockquote>
          ))}
        </div>
      </section>

      <section aria-labelledby="qpr-event" className="mt-16 border-t border-ink/20 pt-8">
        <h2 id="qpr-event" className="font-serif text-[1.6rem] font-semibold text-ink">The training</h2>
        {/* TODO: date, time, place, trainer and who may attend are not confirmed. Fill from the student lead, never guess. */}
        <p className="mt-4 max-w-2xl text-[1.05rem] text-ink-muted">A one-hour QPR training for students is being planned at a California high school. The date is not set yet, and we will post it here once it is.</p>
      </section>

      <aside aria-labelledby="qpr-help" className="mt-16 rounded-2xl bg-paper p-6 ring-1 ring-line">
        <h2 id="qpr-help" className="font-serif text-[1.2rem] font-semibold text-ink">If you or someone you know is struggling</h2>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Call or text 988 (Suicide &amp; Crisis Lifeline) any time. Nobody reads letters right away, so please do not use the letter form for emergencies. See our <Link to="/safety" className="text-link">safety page</Link> for more.
        </p>
      </aside>
    </article>
  );
}
