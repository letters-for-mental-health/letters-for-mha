import { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from './smooth';

// The Alliance mascot: a flat red-crowned crane in flight, after mid-century poster art
// (docs/reference/tsuru-reference.png), recolored in DFM tones. Faces right around a body origin.
// Wings are generated so the feather fringe stays crisp at any size.

type Pt = [number, number];
const f = (n: number) => n.toFixed(1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** One feather: base centered on `at`, pointing at angle `a` (radians). Wound like the wing outline so overlaps never punch holes. */
function feather([x, y]: Pt, a: number, len: number, w: number) {
  const dx = Math.cos(a), dy = Math.sin(a), nx = dy, ny = -dx;
  const side = (s: number, k: number): Pt => [x + dx * len * k + nx * w * s, y + dy * len * k + ny * w * s];
  const [b1, c1, c2, b2] = [side(0.5, 0), side(0.4, 0.62), side(-0.4, 0.62), side(-0.5, 0)];
  return `M${f(b1[0])} ${f(b1[1])} Q${f(c1[0])} ${f(c1[1])} ${f(x + dx * len)} ${f(y + dy * len)} Q${f(c2[0])} ${f(c2[1])} ${f(b2[0])} ${f(b2[1])} Z`;
}

/** Wing in local space: root at origin, pointing +x, leading edge on -y, trailing edge on +y. */
function wingPaths(L: number, W: number, primaries: number, secondaries: number) {
  // Pale coverts plus long primary fingers fanning from the hand.
  let pale = `M0 ${f(-W * 0.2)} C${f(L * 0.22)} ${f(-W * 0.46)} ${f(L * 0.5)} ${f(-W * 0.34)} ${f(L * 0.72)} ${f(-W * 0.04)} C${f(L * 0.7)} ${f(W * 0.3)} ${f(L * 0.6)} ${f(W * 0.56)} ${f(L * 0.46)} ${f(W * 0.62)} L0 ${f(W * 0.66)} Z`;
  for (let i = 0; i < primaries; i++) {
    const t = i / (primaries - 1);
    const a = lerp(-0.08, 0.95, t), sink = L * 0.1;
    const at: Pt = [lerp(L * 0.64, L * 0.47, t) - Math.cos(a) * sink, lerp(-W * 0.02, W * 0.5, t) - Math.sin(a) * sink];
    pale += ' ' + feather(at, a, lerp(L * 0.42, L * 0.27, t) + sink, W * 0.28);
  }
  // Dark secondaries: a band along the inner trailing edge with a serrated fringe.
  let dark = `M${f(L * 0.03)} ${f(W * 0.42)} C${f(L * 0.2)} ${f(W * 0.4)} ${f(L * 0.38)} ${f(W * 0.36)} ${f(L * 0.5)} ${f(W * 0.3)} L${f(L * 0.52)} ${f(W * 0.66)} C${f(L * 0.36)} ${f(W * 0.8)} ${f(L * 0.18)} ${f(W * 0.84)} ${f(L * 0.02)} ${f(W * 0.8)} Z`;
  for (let i = 0; i < secondaries; i++) {
    const t = i / (secondaries - 1);
    const a = lerp(1.2, 1.75, t), sink = W * 0.14;
    const at: Pt = [lerp(L * 0.49, L * 0.05, t) - Math.cos(a) * sink, lerp(W * 0.66, W * 0.8, Math.sin((t * Math.PI) / 2)) - Math.sin(a) * sink];
    dark += ' ' + feather(at, a, lerp(W * 0.58, W * 0.36, t) + sink, W * 0.22);
  }
  return { pale, dark };
}

const UPPER = wingPaths(150, 52, 8, 10);
const LOWER = wingPaths(122, 44, 7, 8);

export type CraneVariant = 'poster' | 'ink' | 'light';
// Hex values mirror tailwind tokens: cream, paper, ink.deep, ink, peach.
const PALETTE = {
  poster: { body: '#FBF7EE', dark: '#22372A', crown: '#FFD1BD', cheek: '#FBF7EE' },
  ink: { body: '#3A5C42', dark: '#3A5C42', crown: '#FFD1BD', cheek: '#F9F5ED' },
  // For light blocks (peach): paper bodies, ink details.
  light: { body: '#FFFDF8', dark: '#3A5C42', crown: '#FFD1BD', cheek: '#FFFDF8' },
} as const;

type Props = {
  variant?: CraneVariant;
  className?: string;
  /** Wing beat in seconds per stroke; 0 = gliding still. */
  beat?: number;
  delay?: number;
  /** Resting wing angles: upper wing raise and lower wing drop, in degrees. */
  pose?: { upper: number; lower: number };
};

export function FlyingCrane({ variant = 'poster', className = '', beat = 1.6, delay = 0, pose = { upper: -122, lower: 62 } }: Props) {
  const upper = useRef<SVGGElement>(null);
  const lower = useRef<SVGGElement>(null);
  const c = PALETTE[variant];

  useLayoutEffect(() => {
    if (!beat || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const opts = { duration: beat, ease: 'sine.inOut', yoyo: true, repeat: -1, delay, svgOrigin: '0 0' };
      gsap.fromTo(upper.current, { rotation: pose.upper }, { ...opts, rotation: pose.upper + 20, scaleY: -0.88 });
      gsap.fromTo(lower.current, { rotation: pose.lower }, { ...opts, rotation: pose.lower - 14, scaleX: 0.9 });
    });
    return () => ctx.revert();
  }, [beat, delay, pose.upper, pose.lower]);

  return (
    <svg viewBox="-150 -175 310 300" className={className} aria-hidden="true" overflow="visible">
      <g transform="rotate(-10)">
        {/* far wing, behind the body */}
        <g transform="translate(-6 4)">
          <g ref={lower} transform={`rotate(${pose.lower})`}>
            <path d={LOWER.pale} fill={c.body} />
            <path d={LOWER.dark} fill={c.dark} />
          </g>
        </g>
        {/* legs trail behind */}
        <g stroke={c.dark} strokeWidth={2.4} strokeLinecap="round" fill="none">
          <path d="M-40 6 L-124 18 M-124 18 l-10 -4 M-124 18 l-11 3" />
          <path d="M-38 10 L-120 26 M-120 26 l-10 -3 M-120 26 l-10 4" />
        </g>
        {/* body, pale lower neck and tail */}
        <path d="M-80 4 C-58 -20 8 -24 46 -14 C62 -19 76 -24 84 -27 L86 -21 C74 -16 60 -8 44 2 C30 12 -20 24 -80 4 Z" fill={c.body} />
        <path d="M-80 4 L-95 -2 L-88 9 Z" fill={c.body} />
        {/* dark upper neck, head, pale nape, crown, long beak */}
        <path d="M50 -15 C70 -21 88 -28 104 -33 L106 -26 C90 -21 72 -12 54 -5 Z" fill={c.dark} />
        <path d="M100 -34 C104 -38 112 -37 115 -32 C114 -28 108 -26 100 -26 Z" fill={c.dark} />
        <path d="M96 -30 C99 -34 104 -34 105 -31 C102 -29 99 -27 96 -26 Z" fill={c.cheek} />
        <circle cx={109} cy={-36} r={2.8} fill={c.crown} />
        <path d="M113 -33 L148 -28 L113 -27 Z" fill={c.dark} />
        {/* near wing, in front */}
        <g transform="translate(4 -8)">
          <g ref={upper} transform={`rotate(${pose.upper}) scale(1 -1)`}>
            <path d={UPPER.pale} fill={c.body} />
            <path d={UPPER.dark} fill={c.dark} />
          </g>
        </g>
      </g>
    </svg>
  );
}
