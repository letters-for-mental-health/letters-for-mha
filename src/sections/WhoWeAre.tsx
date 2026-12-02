import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '../content/copy';
import { Reveal } from '../components/motion/Reveal';
import { FlyingCrane } from '../components/motion/FlyingCrane';
import { gsap, prefersReducedMotion } from '../components/motion/smooth';

export function WhoWeAre() {
  const steps = useRef<HTMLDivElement>(null);

  // The rule above the steps draws itself as you scroll, and a small crane flies along it.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: steps.current, start: 'top 80%', end: 'bottom 55%', scrub: 0.8 };
      gsap.fromTo('[data-rule]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: st });
      gsap.fromTo('[data-runner]', { x: 0 }, { x: () => steps.current?.offsetWidth ?? 0, ease: 'none', scrollTrigger: { ...st, invalidateOnRefresh: true } });
    }, steps);
    return () => ctx.revert();
  }, []);

  return (
    <section id="who" className="mx-auto max-w-page scroll-mt-20 px-4 py-24 sm:px-8 md:py-32">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Reveal>
            <h2 className="h-section">{home.whoWeAre.heading}</h2>
          </Reveal>
        </div>
        <div className="space-y-5 text-[1.12rem] leading-relaxed text-ink-muted md:col-span-7 md:pt-12">
          {home.whoWeAre.paragraphs.map((p, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p>{p}</p>
            </Reveal>
          ))}
        </div>
      </div>

      {/* The live numbers are in the ImpactBand under the hero, so this section only links to the maps. */}
      <div className="mt-12">
        <Reveal>
          {/* ponytail: inline link text until copy.ts has it */}
          <Link to="/about#map" className="inline-flex min-h-[44px] items-center font-comfortaa text-[0.85rem] font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-[6px] transition-colors hover:decoration-ink">
            See where our clubs are
          </Link>
        </Reveal>
      </div>

      {/* How a campaign works */}
      <div className="mt-28 md:mt-36">
        <Reveal>
          <div className="grid gap-6 md:grid-cols-12">
            <h3 className="display text-[clamp(2rem,3.6vw,3rem)] leading-none md:col-span-5">{home.howItWorks.heading}</h3>
            <p className="caption text-[1.2rem] leading-snug text-ink-muted md:col-span-6 md:col-start-7">{home.howItWorks.intro}</p>
          </div>
        </Reveal>

        <div ref={steps} className="relative mt-14">
          <div className="relative h-px">
            <div className="absolute inset-0 bg-ink/15" />
            <div data-rule className="absolute inset-0 origin-left bg-ink" />
            <div data-runner className="absolute -top-[46px] -ml-6 hidden w-24 md:block">
              <FlyingCrane variant="ink" beat={0.9} pose={{ upper: -128, lower: 48 }} className="w-full" />
            </div>
          </div>
          <ol className="grid gap-10 pt-10 sm:grid-cols-2 md:grid-cols-4 md:gap-8">
            {home.howItWorks.steps.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 0.1}>
                  <span className="display text-[2.5rem] leading-none text-green-deep">{String(i + 1).padStart(2, '0')}</span>
                  <h4 className="mt-4 font-serif text-[1.3rem] font-semibold leading-tight">{s.title}</h4>
                  <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-muted">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
