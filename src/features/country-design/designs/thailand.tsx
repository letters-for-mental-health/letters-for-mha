import { Link } from 'react-router-dom';
import { mix } from '../../../lib/contrast';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Flag colors: Thong Trairong, red / white / blue as set by the Thai National Flag Act (B.E. 2460,
 * 1917; revised B.E. 2522). Digital values from the flag's published reference: red #A51931
 * (Pantone 187 C family), white #F4F5F8, blue #2D2A4A (Pantone 281 C family).
 * Geometry: five horizontal stripes in 1 : 1 : 2 : 1 : 1; the blue band is double width.
 */
const RED = '#A51931';
const WHITE = '#F4F5F8';
const BLUE = '#2D2A4A';

function Hero({ country, status }: HeroProps) {
  // u is one stripe unit. The blue band is at least 2u and grows with the words.
  return (
    <section className="relative overflow-hidden" style={{ background: WHITE }}>
      <div className="pt-[4.5rem]" />
      <div aria-hidden="true" className="h-10 sm:h-14" style={{ background: RED }} />
      <div aria-hidden="true" className="h-10 sm:h-14" style={{ background: WHITE }} />
      <div className="relative" style={{ background: BLUE, color: WHITE }}>
        <div className="mx-auto flex max-w-page flex-col px-4 py-12 sm:px-8 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <div>
            <p className="label text-white">Student perspectives</p>
            <h1 className="h-page mt-5" style={{ color: WHITE }}>{country.name}</h1>
            <LocalName country={country} style={{ color: WHITE }} />
          </div>
          <div className="mt-6 max-w-xl lg:mt-0 lg:pb-2">
            <p className="lede" style={{ color: WHITE }}>{country.intro}</p>
            <LocalIntro country={country} style={{ color: WHITE }} />
            {country.why && <p className="mt-4 text-[1.05rem] leading-relaxed" style={{ color: WHITE }}>{country.why}</p>}
            {status && <p className="mt-4 text-[1.05rem] leading-relaxed" style={{ color: WHITE }}>{status}</p>}
            <Link to="/write" className="btn-light mt-8">Write a letter</Link>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="h-10 sm:h-14" style={{ background: WHITE }} />
      <div aria-hidden="true" className="h-10 sm:h-14" style={{ background: RED }} />
    </section>
  );
}

/** The five stripes in miniature, 1 : 1 : 2 : 1 : 1, 18 px tall. */
function Divider() {
  const rows: [number, number, string][] = [[0, 3, RED], [3, 3, '#fff'], [6, 6, BLUE], [12, 3, '#fff'], [15, 3, RED]];
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 90 18" className="mb-6 h-[18px] w-[90px]">
      {rows.map(([y, h, c]) => <rect key={y} x="0" y={y} width="90" height={h} fill={c} />)}
      <rect x="0.5" y="0.5" width="89" height="17" fill="none" stroke={mix(BLUE, WHITE, 0.25)} />
    </svg>
  );
}

const design: CountryDesign = {
  colors: { ink: BLUE, paper: WHITE, band: mix(BLUE, WHITE, 0.08), accent: RED },
  Hero,
  Divider,
};
export default design;
