import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from './smooth';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Fades and lifts children once when they scroll into view. */
export function Reveal({ children, delay = 0, className = '', y = 22 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(prefersReducedMotion);

  useEffect(() => {
    const el = ref.current;
    if (shown || !el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  const style = shown
    ? { transition: `opacity 0.8s ${EASE} ${delay}s, transform 0.8s ${EASE} ${delay}s` }
    : { opacity: 0, transform: `translateY(${y}px)` };
  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
