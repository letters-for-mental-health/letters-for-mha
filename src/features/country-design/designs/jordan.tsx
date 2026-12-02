import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Jordan. Flag: black, white, green horizontal bands, red triangle at the hoist carrying a white seven-pointed star.
 * Hex: black #000000, white #FFFFFF, green #007A3D, red #CE1126 (commonly published values).
 * Composition: centered text on paper, then the flag as a full-width band under it (horizontal bands, red chevron
 * pointing right from the hoist with the upright star).
 */
const INK = '#17120F';
const BLACK = '#000000';
const GREEN = '#007A3D';
const RED = '#CE1126';

/** Regular seven-pointed star, one point up, as in the flag. */
const star = (R: number, r: number) =>
  Array.from({ length: 14 }, (_, i) => {
    const a = (Math.PI * i) / 7 - Math.PI / 2;
    const d = i % 2 ? r : R;
    return `${(R + d * Math.cos(a)).toFixed(2)},${(R + d * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

function Hero({ country, status }: HeroProps) {
  return (
    <section className="pt-32 sm:pt-40" style={{ color: INK }}>
      <div className="mx-auto max-w-page px-8 text-center sm:px-16">
        <div className="mx-auto max-w-xl">
          <p className="label">Student perspectives</p>
          <h1 className="h-page mt-4">{country.name}</h1>
          <LocalName country={country} />
          <p className="lede mt-6" style={{ color: INK }}>{country.intro}</p>
          <LocalIntro country={country} style={{ color: INK }} />
          {country.why && <p className="mt-4 text-[1.05rem] leading-relaxed">{country.why}</p>}
          {status && <p className="mt-4 text-[1.05rem] leading-relaxed">{status}</p>}
          <Link to="/write" className="btn-primary mt-8">Write a letter</Link>
        </div>
      </div>
      <div aria-hidden="true" className="relative mt-12 flex h-36 flex-col sm:h-56">
        <div className="flex-1" style={{ background: BLACK }} />
        <div className="flex-1" style={{ background: '#fff' }} />
        <div className="flex-1" style={{ background: GREEN }} />
        <svg viewBox="0 0 100 100" className="absolute inset-y-0 left-0 h-full" style={{ aspectRatio: '1' }}>
          <polygon points="0,0 100,50 0,100" fill={RED} />
          <g transform="translate(19 36)"><polygon points={star(14, 7)} fill="#fff" /></g>
        </svg>
      </div>
    </section>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" className="mb-5 block" width="72" height="20" viewBox="0 0 72 20">
      <polygon points="0,0 18,10 0,20" fill={RED} />
      <rect x="24" y="2" width="48" height="3" fill={BLACK} />
      <rect x="24" y="15" width="48" height="3" fill={GREEN} />
    </svg>
  );
}

const design: CountryDesign = { colors: { ink: INK, paper: '#FBF8F4', band: '#E2EBE2', accent: RED }, Hero, Divider };
export default design;
