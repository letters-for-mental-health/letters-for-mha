import { useLayoutEffect, useRef } from 'react';
import { cranes } from '../content/copy';
import { Reveal } from '../components/motion/Reveal';
import { FlyingCrane } from '../components/motion/FlyingCrane';
import { Envelope } from '../components/motion/Envelope';
import { gsap, prefersReducedMotion } from '../components/motion/smooth';

/** "Why cranes?": the mascot explained, as a small poster card next to a few plain sentences. */
export function WhyCranes() {
  const root = useRef<HTMLElement>(null);

  // One moment: as the card scrolls through, the crane carries its letter up and to the right,
  // the same way every crane on the site travels.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-carrier]',
        { xPercent: -18, yPercent: 22 },
        { xPercent: 14, yPercent: -16, ease: 'none', scrollTrigger: { trigger: '[data-card]', start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="cranes" aria-labelledby="cranes-h" className="mx-auto max-w-page scroll-mt-20 px-4 pb-24 sm:px-8 md:pb-32">
      <div className="grid items-center gap-12 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-6 md:col-start-1">
          <Reveal>
            <h2 id="cranes-h" className="h-section">{cranes.heading}</h2>
          </Reveal>
          <div className="mt-8 max-w-[34rem] space-y-5 text-[1.12rem] leading-relaxed text-ink-muted">
            {cranes.paragraphs.map((p, i) => (
              <Reveal key={p} delay={i * 0.08}>
                <p className={i === 0 ? 'text-ink' : undefined}>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <figure className="md:col-span-5 md:col-start-8">
          <div data-card aria-hidden="true" className="relative aspect-[4/5] overflow-hidden bg-peach">
            <div className="print-grain pointer-events-none absolute inset-0" />
            <div data-carrier className="absolute left-[6%] top-[12%] w-[86%]">
              <FlyingCrane variant="light" beat={1.7} pose={{ upper: -116, lower: 56 }} className="w-full" />
              {/* the letter, held at the beak */}
              <div className="absolute right-[-3%] top-[37%] w-[12%] rotate-[14deg]">
                <Envelope className="w-full" />
              </div>
            </div>
          </div>
          <figcaption className="caption mt-4 text-right text-[1.05rem] text-ink">{cranes.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
