import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

// Flag of India: saffron #FF9933, white, green #138808, navy blue #000080 (Ashoka Chakra, 24 spokes).
// Source: Flag Code of India / BIS IS 1:1968 flag specification (hex values as published for the flag; verify against the BIS sheet).
// Three equal horizontal bands; the chakra sits at the centre of the white band, diameter 3/4 of its height.
const SAFFRON = '#FF9933';
const GREEN = '#138808';
const NAVY = '#000080';

// Chakra outline: rim, inner ring, hub, 24 tapered spokes and 24 rim dots (geometry from the flag-icons in.svg, unit radius 20).
function Chakra({ className, tone = NAVY, bg }: { className?: string; tone?: string; bg: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true" focusable="false">
      <circle r="20" fill={tone} />
      <circle r="17.5" fill={bg} />
      <circle r="3.5" fill={tone} />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} fill={tone} transform={`rotate(${i * 15})`}>
          <circle r=".9" transform="rotate(7.5 -8.8 133.5)" />
          <path d="M0 17.5.6 7 0 2l-.6 5z" />
        </g>
      ))}
    </svg>
  );
}

// The whole flag becomes the layout: saffron cap, white field that carries the words, green foot. The chakra turns very slowly.
function Hero({ country, status }: HeroProps) {
  return (
    <section style={{ color: 'var(--c-ink)' }}>
      <div className="mt-[4.5rem] h-16 sm:h-20 lg:h-28" style={{ background: SAFFRON }} aria-hidden="true" />
      <div className="relative overflow-hidden">
        <div className="mx-auto grid max-w-page items-center gap-8 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14">
          <div>
            <p className="label">Student perspectives{country.status === 'live' && ' · Live'}</p>
            <h1 className="h-page mt-5">{country.name}</h1>
            <LocalName country={country} />
            <p className="lede mt-6 max-w-xl" style={{ color: 'var(--c-ink)' }}>{country.intro}</p>
            <LocalIntro country={country} style={{ color: 'var(--c-ink)' }} />
            {country.why && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">{country.why}</p>}
            {status && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">{status}</p>}
            <Link to="/write" className="btn-primary mt-8">Write a letter</Link>
          </div>
          <Chakra bg="var(--c-paper)" className="order-first mx-auto h-36 w-36 motion-safe:animate-[spin_120s_linear_infinite] sm:h-44 sm:w-44 lg:order-none lg:h-auto lg:w-full" />
        </div>
      </div>
      <div className="h-16 sm:h-20 lg:h-28" style={{ background: GREEN }} aria-hidden="true" />
    </section>
  );
}

// One small chakra dot (navy) between saffron and green hairlines.
function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex items-center gap-3">
      <span className="h-[3px] flex-1" style={{ background: SAFFRON }} />
      <Chakra bg="var(--c-paper)" className="h-5 w-5" />
      <span className="h-[3px] flex-1" style={{ background: GREEN }} />
    </div>
  );
}

const design: CountryDesign = {
  colors: { ink: '#0B1052', paper: '#FFFDF7', band: '#FFF0DB', accent: GREEN },
  Hero,
  Divider,
};
export default design;
