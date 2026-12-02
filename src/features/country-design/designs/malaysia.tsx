import { Link } from 'react-router-dom';
import { mix } from '../../../lib/contrast';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Flag colors: Jalur Gemilang, fixed by the Federal Constitution of Malaysia (Article 160 and the
 * National Flag provisions: fourteen red and white stripes, a dark blue canton, a yellow crescent
 * and 14-point star). Digital values as published in the flag-icons set and the flag's reference
 * sheets: red #CC0001, blue #010066, yellow #FFCC00, white #FFFFFF.
 * Geometry: stripes 1/14 of the hoist; canton is 8 stripes tall and half the length; crescent outer
 * circle r 80 at (127.6,140.5), inner circle r 71.1 at (145.1,140.5); star 14 points, R 66.5.
 */
const RED = '#CC0001';
const BLUE = '#010066';
const YELLOW = '#FFCC00';
const PAPER = '#FBF9F4';

const star = (cx: number, cy: number, R: number, n: number, k: number, a0 = -90) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? R * k : R;
    const a = ((a0 + (i * 180) / n) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

function Hero({ country, status }: HeroProps) {
  const ink = { color: BLUE };
  return (
    <section className="relative overflow-hidden" style={{ background: PAPER }}>
      <div className="mx-auto max-w-page px-4 pb-12 pt-32 sm:px-8 sm:pb-16 sm:pt-40">
        <div className="flex max-w-3xl flex-col">
          <p className="label" style={ink}>Student perspectives</p>
          <h1 className="h-page mt-5" style={ink}>{country.name}</h1>
          <LocalName country={country} style={ink} />
          <p className="lede mt-6 max-w-xl" style={ink}>{country.intro}</p>
          <LocalIntro country={country} style={ink} />
          {country.why && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed" style={ink}>{country.why}</p>}
          {status && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed" style={ink}>{status}</p>}
          <Link to="/write" className="btn-primary mt-8 self-start">Write a letter</Link>
        </div>
      </div>
      {/* The flag's fly, seen from the back, so the blue canton sits at the left (hoist) edge: fourteen stripes, eight stripes tall. */}
      <div className="relative" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i} className="h-[15px] sm:h-[22px]" style={{ background: i % 2 ? '#fff' : RED }} />
        ))}
        <div className="absolute left-0 top-0 flex h-[120px] w-[210px] items-center justify-center sm:h-[176px] sm:w-[308px]" style={{ background: BLUE }}>
          <svg viewBox="40 60 240 160" className="h-full w-full p-3 sm:p-4" focusable="false">
            <defs>
              <mask id="my-m">
                <circle cx="127.6" cy="140.5" r="80" fill="#fff" />
                <circle cx="145.1" cy="140.5" r="71.1" fill="#000" />
              </mask>
            </defs>
            <rect x="40" y="60" width="240" height="160" fill={YELLOW} mask="url(#my-m)" />
            <polygon points={star(207.5, 140.3, 66.5, 14, 0.42)} fill={YELLOW} />
          </svg>
        </div>
      </div>
    </section>
  );
}

/** Fourteen 1 px stripes, blue canton and star at the left: a flag stamp 14 px tall. */
function Divider() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 84 14" className="mb-6 h-[14px] w-[84px]">
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x="0" y={i} width="84" height="1" fill={i % 2 ? '#fff' : RED} />
      ))}
      <rect width="42" height="8" fill={BLUE} />
      <polygon points={star(21, 4, 3.2, 14, 0.5)} fill={YELLOW} />
    </svg>
  );
}

const design: CountryDesign = {
  colors: { ink: BLUE, paper: PAPER, band: mix(BLUE, PAPER, 0.07), accent: RED },
  Hero,
  Divider,
};
export default design;
