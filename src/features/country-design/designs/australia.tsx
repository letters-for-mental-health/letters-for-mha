import { Link } from 'react-router-dom';
import { mix } from '../../../lib/contrast';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Flag colors: Australian National Flag under the Flags Act 1953 (Cth) and the Commonwealth flag
 * guidelines: blue Pantone 280 C (#012169), red Pantone 485 C (#DA291C), white. The flag's red lives
 * in the Union Jack canton, which this page leaves out (see below); it appears here only as the accent.
 *
 * Union Jack canton: deliberately omitted. The Southern Cross and Commonwealth Star are the parts
 * of the flag that are Australia's own, and the Jack's nested crosses cannot be drawn faithfully at
 * the small size the divider needs. Its place in the flag (upper hoist) is held by the words.
 *
 * Geometry (flag 2 wide x 1 high): Commonwealth Star 7 points, centre (0.5, 0.75), R 0.17;
 * Southern Cross four 7-point stars R 0.085 at Gamma (1.51, 0.185), Beta (1.20, 0.417),
 * Delta (1.84, 0.373), Alpha (1.54, 0.811), and the small 5-point Epsilon R 0.041 at (1.617, 0.526).
 */
const BLUE = '#012169';
const RED = '#DA291C';
const PAPER = '#F6F8FC';

const star = (cx: number, cy: number, R: number, n: number, k: number, a0 = -90) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? R * k : R;
    const a = ((a0 + (i * 180) / n) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(4)},${(cy + r * Math.sin(a)).toFixed(4)}`;
  }).join(' ');

const CROSS: [number, number][] = [[1.51, 0.185], [1.2, 0.417], [1.84, 0.373], [1.54, 0.811]];

function Cross({ className }: { className?: string }) {
  return (
    <svg viewBox="1.05 0.05 1 0.9" className={className} aria-hidden="true" focusable="false">
      {CROSS.map(([x, y]) => <polygon key={`${x}${y}`} points={star(x, y, 0.085, 7, 0.5)} fill="#fff" />)}
      <polygon points={star(1.617, 0.526, 0.041, 5, 0.4)} fill="#fff" />
    </svg>
  );
}

function Hero({ country, status }: HeroProps) {
  const white = { color: '#fff' };
  return (
    <section className="relative overflow-hidden" style={{ background: PAPER }}>
      <div className="pt-[4.5rem]" />
      <div style={{ background: BLUE }} className="relative">
        <div className="mx-auto grid max-w-page gap-x-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="label text-white">Student perspectives</p>
            <h1 className="h-page mt-5" style={white}>{country.name}</h1>
            <LocalName country={country} style={white} />
            <p className="lede mt-6 max-w-xl" style={white}>{country.intro}</p>
            <LocalIntro country={country} style={white} />
            {country.why && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed" style={white}>{country.why}</p>}
            {status && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed" style={white}>{status}</p>}
            <Link to="/write" className="btn-light mt-8">Write a letter</Link>
          </div>
          {/* The Commonwealth Star sits below the words, where it sits below the canton on the flag. */}
          <div className="mt-10 flex items-end gap-6 lg:col-start-1 lg:row-start-2 lg:mt-12 lg:self-end">
            <svg viewBox="0.31 0.58 0.38 0.34" className="h-24 w-auto sm:h-32" aria-hidden="true" focusable="false">
              <polygon points={star(0.5, 0.75, 0.17, 7, 0.5)} fill="#fff" />
            </svg>
          </div>
          <Cross className="mt-6 h-auto w-full max-w-[17rem] justify-self-center sm:max-w-sm lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-none lg:self-center" />
        </div>
      </div>
      <div className="h-2" style={{ background: RED }} aria-hidden="true" />
    </section>
  );
}

/** One 7-point Commonwealth star and the five stars of the Cross, in a row. */
function Divider() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 112 18" className="mb-6 h-[18px] w-[112px]">
      <polygon points={star(9, 9, 8.5, 7, 0.5)} fill={BLUE} />
      <rect x="24" y="8" width="20" height="2" fill={RED} />
      {[56, 70, 84, 98].map((x) => <polygon key={x} points={star(x, 9, 5.5, 7, 0.5)} fill={BLUE} />)}
      <polygon points={star(105.5, 14, 2.4, 5, 0.4)} fill={RED} />
    </svg>
  );
}

const design: CountryDesign = {
  colors: { ink: BLUE, paper: PAPER, band: mix(BLUE, PAPER, 0.08), accent: RED },
  Hero,
  Divider,
};
export default design;
