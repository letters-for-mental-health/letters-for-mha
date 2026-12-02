import type { ReactNode } from 'react';
import { Reveal } from '../components/motion/Reveal';
import { ReachMaps } from '../features/reach/ReachMaps';
import { useReach } from '../features/reach/useReach';
import { ClubOfTheWeek } from '../features/highlight/ClubOfTheWeek';
import { Directors } from '../features/team/Directors';
import { Portrait } from '../features/team/Portrait';
import { cofounders } from '../content/team';
import { useTeam } from '../features/team/useTeam';
import { Crane } from '../components/motion/Crane';
import { FlyingCrane } from '../components/motion/FlyingCrane';

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mx-auto max-w-page scroll-mt-20 px-4 pt-24 sm:px-8 sm:pt-32">
      <Reveal>
        <h2 id={`${id}-h`} className="h-section max-w-3xl">{title}</h2>
        {intro && <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-ink-muted">{intro}</p>}
      </Reveal>
      <div className="mt-10 sm:mt-14">{children}</div>
    </section>
  );
}

export default function About() {
  const { executives, directors, coordinators, loading } = useTeam();
  const reach = useReach();
  return (
    <div className="pb-8">
      <header className="mx-auto grid max-w-page items-end gap-6 px-4 pt-32 sm:grid-cols-[1fr_auto] sm:px-8 sm:pt-40">
        <div>
          <h1 className="h-page">The people behind the letters.</h1>
          <p className="lede mt-6 max-w-lg">
            Student clubs across the US and around the world, and the people who keep them writing.
          </p>
        </div>
        <Crane className="hidden w-56 -rotate-6 sm:block lg:w-72" />
      </header>

      {reach && reach !== 'error' && (
        <Section id="map" title="Where we're writing from" intro="Dark green means confirmed: a club or director has signed up there, or a student organization there has agreed to take part. Light green means we're talking with students there now.">
          <ReachMaps reach={reach} />
        </Section>
      )}

      <section aria-label="Club of the week" className="mx-auto max-w-page px-4 pt-24 sm:px-8 sm:pt-32">
        <ClubOfTheWeek />
      </section>

      <Section
        id="directors"
        title="Directors"
        intro={
          directors.length
            ? "Each director runs one part of the work, like outreach or policy. They're grouped by how wide an area they cover, from cities up to whole countries."
            : undefined
        }
      >
        {loading ? <Skeleton cards={6} small /> : directors.length ? <Directors people={directors} /> : <Onboarding>Directors are being onboarded.</Onboarding>}
      </Section>

      <Section id="coordinators" title="Coordinators" intro={coordinators.length ? 'Coordinators keep clubs connected week to week.' : undefined}>
        {loading ? (
          <div aria-hidden="true" className="columns-2 gap-x-8 sm:columns-3 lg:columns-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="border-t border-ink/15 py-3.5"><div className="h-2.5 w-2/3 rounded-full bg-paper-deep" /></div>
            ))}
          </div>
        ) : !coordinators.length ? (
          <Onboarding>Coordinators are being onboarded.</Onboarding>
        ) : (
        <ul className="columns-2 gap-x-8 font-comfortaa text-sm text-ink sm:columns-3 lg:columns-4">
          {coordinators.map((name, i) => (
            <li key={`${name}-${i}`} className="break-inside-avoid border-t border-ink/15 py-2.5">
              {name}
            </li>
          ))}
        </ul>
        )}
      </Section>

      {executives.length > 0 && (
      <Section id="executives" title="Executive team">
        <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {executives.map((p, i) => (
            <li key={`${p.name}-${i}`}>
              <Portrait person={p} />
              <p className="display mt-4 text-2xl leading-tight">{p.name}</p>
              <p className="mt-1 font-comfortaa text-xs text-ink-muted">{p.role}</p>
              {p.bio && <p className="caption mt-2 text-sm text-ink-muted">{p.bio}</p>}
            </li>
          ))}
        </ul>
      </Section>
      )}

      <Section id="founders" title="Our co-founders">
        <div className="grid gap-14 sm:grid-cols-2 sm:gap-10 lg:gap-20">
          {cofounders.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.12} className={i % 2 ? 'sm:mt-28' : ''}>
              <figure>
                <Portrait person={p} eager className="ring-1 ring-ink/15" />
                <figcaption className="mt-6">
                  <p className="label text-ink">{p.role}</p>
                  <p className="display mt-2 text-4xl leading-none sm:text-5xl">{p.name}</p>
                  {p.bio && <p className="caption mt-4 max-w-md text-lg leading-snug text-ink-muted">{p.bio}</p>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}

/** Shown when a team group has no rows yet. The crane's wings beat slowly; it holds still under reduced motion. */
function Onboarding({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <div role="status" className="flex items-center gap-4 border-t border-ink/15 pt-5">
        <FlyingCrane variant="ink" beat={1.1} pose={{ upper: -128, lower: 48 }} className="w-14 shrink-0 sm:w-16" />
        <p className="caption text-lg text-ink-muted sm:text-xl">{children}</p>
      </div>
    </Reveal>
  );
}

/** Quiet loading cards while the team loads, so the page doesn't jump when people arrive. */
function Skeleton({ cards, small = false }: { cards: number; small?: boolean }) {
  return (
    <ul aria-hidden="true" className={`grid grid-cols-2 sm:grid-cols-3 ${small ? 'gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-5 xl:grid-cols-6' : 'gap-6 lg:grid-cols-4'}`}>
      {Array.from({ length: cards }, (_, i) => (
        <li key={i}>
          <div className="aspect-[4/5] bg-paper-deep" />
          <div className="mt-4 h-4 w-3/4 rounded-full bg-paper-deep" />
          <div className="mt-2 h-2.5 w-1/2 rounded-full bg-paper-deep" />
        </li>
      ))}
    </ul>
  );
}
