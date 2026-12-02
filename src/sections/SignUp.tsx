import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { home } from '../content/copy';
import { CLUB_SIGNUP_FORM_URL } from '../content/links';
import { Reveal } from '../components/motion/Reveal';
import { FlyingCrane } from '../components/motion/FlyingCrane';
import { gsap, prefersReducedMotion } from '../components/motion/smooth';
import { track } from '../lib/analytics';

// A small V of cranes crosses the red square as the band scrolls past.
const V = [
  { top: '22%', left: '34%', w: 'w-[58%]', delay: 0 },
  { top: '56%', left: '8%', w: 'w-[44%]', delay: 0.3 },
  { top: '4%', left: '2%', w: 'w-[36%]', delay: 0.6 },
];

export function SignUp() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-v]',
        { xPercent: -35, yPercent: 45 },
        { xPercent: 35, yPercent: -45, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.8 } },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="clubs" className="relative scroll-mt-16 bg-ink text-cream [&_:focus-visible]:outline-cream">
      <div className="relative mx-auto grid max-w-page gap-10 px-4 py-24 sm:px-8 md:grid-cols-12 md:py-36">
        <div className="md:col-span-6">
          <Reveal>
            <h2 className="h-section">{home.signUp.heading}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-8 max-w-lg space-y-4 text-[1.1rem] leading-relaxed text-cream/90">
              {home.signUp.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <a
              href={CLUB_SIGNUP_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('club_signup_clicked', { location: 'signup' })}
              className="btn-light mt-10 !px-7 !py-3.5 !text-[0.95rem]"
            >
              {home.signUp.cta}
              <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
            </a>
          </Reveal>
        </div>
        <div aria-hidden="true" className="relative aspect-square overflow-hidden bg-green-deep md:col-span-5 md:col-start-8 md:self-center">
          <div className="print-grain pointer-events-none absolute inset-0" />
          {V.map((b, i) => (
            <div key={i} data-v className={`absolute ${b.w}`} style={{ top: b.top, left: b.left }}>
              <FlyingCrane beat={1.5} delay={b.delay} className="w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
