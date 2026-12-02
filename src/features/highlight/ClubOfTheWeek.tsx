import { FlyingCrane } from '../../components/motion/FlyingCrane';
import { clubOfTheWeek } from '../../content/clubOfTheWeek';

/** One club per week from a hard-coded list (src/content/clubOfTheWeek.ts), worked out in the browser. No database, no weekly job. */
export function ClubOfTheWeek() {
  const h = clubOfTheWeek();
  const week = new Date(`${h.week_of}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  return (
    <article className="grid items-end gap-8 md:grid-cols-[1.35fr_1fr] md:gap-12">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink">
        <FlyingCrane className="absolute left-[8%] top-[10%] w-[52%] -rotate-12" beat={0} />
        <FlyingCrane className="absolute bottom-[8%] right-[6%] w-[38%] -rotate-6" beat={0} pose={{ upper: -100, lower: 40 }} />
      </div>
      <div>
        <p className="caption text-lg text-ink-muted">Club of the week</p>
        <h2 className="display mt-3 text-4xl leading-[1.05] text-ink sm:text-5xl">{h.name}</h2>
        <p className="mt-3 font-comfortaa text-sm text-ink-muted">
          {h.school && (
            <>
              {h.school}
              <br />
            </>
          )}
          {[h.city, h.state].filter(Boolean).join(', ')}
        </p>
        <p className="caption mt-6 text-base text-ink-muted">Week of {week}</p>
      </div>
    </article>
  );
}
