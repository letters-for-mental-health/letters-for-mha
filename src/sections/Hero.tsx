import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '../content/copy';
import { FlyingCrane } from '../components/motion/FlyingCrane';
import { Envelope } from '../components/motion/Envelope';
import { Crane } from '../components/motion/Crane';
import { gsap, prefersReducedMotion, scrollToId } from '../components/motion/smooth';

// Three cranes, like the poster: two high, one low. Positions are % of the green block.
const FLOCK = [
  { left: '42%', top: '6%', width: '50%', pose: { upper: -122, lower: 62 }, beat: 1.5, delay: 0 },
  { left: '3%', top: '30%', width: '50%', pose: { upper: -112, lower: 52 }, beat: 1.7, delay: 0.4 },
  { left: '44%', top: '50%', width: '44%', pose: { upper: -104, lower: 44 }, beat: 1.4, delay: 0.8 },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .from('[data-line]', { yPercent: 105, duration: 1.1, stagger: 0.08 })
        .from('[data-block]', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' }, 0.1)
        .from('[data-bird]', { xPercent: -60, yPercent: 30, opacity: 0, duration: 1.8, stagger: 0.18, ease: 'power3.out' }, 0.7)
        .from('[data-env]', { opacity: 0, y: 30, duration: 1.2, stagger: 0.2 }, 1.1)
        .from('[data-fade]', { opacity: 0, y: 16, duration: 0.9, stagger: 0.08 }, 0.5);

      // On scroll the flock climbs out of the block at different speeds.
      gsap.utils.toArray<HTMLElement>('[data-bird]').forEach((el, i) => {
        gsap.to(el, {
          xPercent: 30 + i * 12,
          yPercent: -70 - i * 25,
          ease: 'none',
          scrollTrigger: { trigger: '[data-block]', start: 'top 30%', end: 'bottom top', scrub: 0.6 },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    if (scrollToId(id)) e.preventDefault();
  };

  return (
    <section ref={root} id="top" className="mx-auto max-w-page px-4 pb-16 pt-24 sm:px-8 md:pt-28">
      {/* Wordmark lockup. "International Letters" is one line at every width: the optical size is pinned
          (opsz 144) so the line is exactly 8.616em long at -0.02em tracking (measured), and --wm sizes it to
          the h1's own width (100cqi / 8.7, ~1% spare), capped at 8rem. The subline sits three perfect-fourth
          steps down (x0.422, the same 4:3 ratio as .h-page to .h-section) and is indented 0.107em so the ink of
          the italic f lines up with the ink of the I. */}
      <h1 className="text-ink [container-type:inline-size] [--wm:min(8rem,100cqi/8.7)]">
        <span className="block overflow-hidden">
          <span
            data-line
            className="display block whitespace-nowrap text-[length:var(--wm)] leading-[0.9] [font-optical-sizing:none] [font-variation-settings:'SOFT'_100,'WONK'_0,'opsz'_144]"
          >
            International Letters
          </span>
        </span>{' '}
        <span className="block overflow-hidden pb-[0.06em] text-[length:max(1rem,var(--wm)*0.422)]">
          <span data-line className="caption ml-[0.107em] mt-[0.12em] block leading-[1.1] tracking-[-0.01em]">
            for Mental Health Alliance
          </span>
        </span>
      </h1>

      <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-12 md:gap-12">
        <div
          data-block
          className="relative aspect-square overflow-hidden bg-green-deep md:col-span-7 md:aspect-[5/4]"
          role="img"
          aria-label="Three cranes, our mascot, flying with letters on a green square"
        >
          {/* screen-print grain on the block */}
          <div className="print-grain pointer-events-none absolute inset-0" />
          {FLOCK.map((b, i) => (
            <div key={i} data-bird className="absolute" style={{ left: b.left, top: b.top, width: b.width }}>
              <FlyingCrane pose={b.pose} beat={b.beat} delay={b.delay} className="w-full" />
            </div>
          ))}
          <div data-env className="absolute bottom-[12%] left-[12%] w-[9%] -rotate-6">
            <Envelope className="w-full" />
          </div>
          <div data-env className="absolute right-[4%] top-[50%] w-[7%] rotate-6">
            <Envelope className="w-full" />
          </div>
        </div>

        <div className="flex flex-col md:col-span-5 md:pt-1">
          <p data-fade className="display text-[clamp(1.6rem,2.6vw,2.25rem)] font-semibold leading-[1.12]">
            {home.hero.title}
          </p>
          <p data-fade className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-ink-muted">
            {home.hero.subtitle}
          </p>
          <div data-fade className="mt-8 flex flex-wrap gap-3">
            <Link to="/#write" onClick={(e) => go(e, 'write')} className="btn-primary">
              {home.hero.primaryCta}
            </Link>
          </div>
          <div className="mt-12 flex items-end justify-between gap-6 md:mt-auto md:pt-10">
            <div data-fade aria-hidden="true" className="w-24 shrink-0 md:w-28"><Crane className="w-full -rotate-6" /></div>
            <p data-fade className="caption max-w-[20rem] text-right text-[1.05rem] leading-snug text-ink md:text-[1.15rem]">
              {home.hero.caption}{' '}
              <Link to="/#cranes" onClick={(e) => go(e, 'cranes')} className="whitespace-nowrap underline decoration-green-deep/50 decoration-2 underline-offset-4 transition-colors hover:decoration-ink">
                {home.hero.captionLink}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
