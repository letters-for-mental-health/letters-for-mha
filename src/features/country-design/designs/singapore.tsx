import { Link } from 'react-router-dom';
import { mix } from '../../../lib/contrast';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Flag colors: red and white, fixed by the Singapore Arms and Flag and National Anthem Rules
 * (Singapore Statutes Online). Digital red #EF3340 is the Pantone 032 C conversion used by the flag's
 * public style guides; white is #FFFFFF.
 * Geometry (crescent and five stars in a ring, crescent open to the fly) follows the flag construction
 * as drawn in the flag-icons set: outer circle r 86, inner circle r 84.4 shifted 37 to the fly side.
 */
const RED = '#EF3340';
const INK = '#5C0A14';
const PAPER = '#FFF8F6';

const star = (cx: number, cy: number, R: number, n = 5, k = 0.382, a0 = -90) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? R * k : R;
    const a = ((a0 + (i * 180) / n) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

/** Crescent (outer circle minus an offset inner circle) with the ring of five stars in its opening. */
function Emblem({ fill = '#fff', id = 'sg-m', className = '' }: { fill?: string; id?: string; className?: string }) {
  const ring = Array.from({ length: 5 }, (_, i) => {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    return [172 + 42 * Math.cos(a), 123 + 42 * Math.sin(a)] as const;
  });
  return (
    <svg viewBox="36 33 205 180" className={className} aria-hidden="true" focusable="false">
      <defs>
        <mask id={id}>
          <circle cx="127" cy="123" r="86" fill="#fff" />
          <circle cx="164" cy="123" r="84.4" fill="#000" />
        </mask>
      </defs>
      <rect x="36" y="33" width="205" height="180" fill={fill} mask={`url(#${id})`} />
      {ring.map(([x, y], i) => (
        <polygon key={i} points={star(x, y, 19)} fill={fill} />
      ))}
    </svg>
  );
}

function Hero({ country, status }: HeroProps) {
  const muted = { color: INK };
  return (
    <section className="relative overflow-hidden" style={{ background: PAPER }}>
      {/* Top half of the flag: a full-width red field under the navbar strip. */}
      <div className="pt-[4.5rem]">
        <div className="relative" style={{ background: RED }}>
          <div className="mx-auto flex max-w-page items-center px-4 sm:px-8">
            <Emblem className="sg-emblem my-6 h-40 w-auto sm:my-8 sm:h-52" />
          </div>
        </div>
        <div className="h-1.5" style={{ background: mix(RED, PAPER, 0.25) }} aria-hidden="true" />
      </div>
      {/* Bottom half of the flag: white, where the words are. */}
      <div className="mx-auto grid max-w-page gap-8 px-4 pb-14 pt-10 sm:px-8 sm:pt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] md:gap-14">
        <div>
          <p className="label" style={muted}>Student perspectives</p>
          <h1 className="h-page mt-5" style={muted}>{country.name}</h1>
          <LocalName country={country} style={muted} />
        </div>
        <div>
          <p className="lede" style={muted}>{country.intro}</p>
          <LocalIntro country={country} style={muted} />
          {country.why && <p className="mt-4 text-[1.05rem] leading-relaxed" style={muted}>{country.why}</p>}
          {status && <p className="mt-4 text-[1.05rem] leading-relaxed" style={muted}>{status}</p>}
          <Link to="/write" className="btn-primary mt-8">Write a letter</Link>
        </div>
      </div>
    </section>
  );
}

function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex h-[18px] items-center gap-3">
      <span className="h-0.5 w-10" style={{ background: RED }} />
      <Emblem fill={RED} id="sg-d" className="h-[18px] w-auto" />
      <span className="h-0.5 w-10" style={{ background: RED }} />
    </div>
  );
}

const design: CountryDesign = {
  colors: { ink: INK, paper: PAPER, band: mix(RED, PAPER, 0.1), accent: RED },
  Hero,
  Divider,
};
export default design;
