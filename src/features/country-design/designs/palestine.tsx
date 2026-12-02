import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Palestine. Flag: black, white, green horizontal bands with a red triangle at the hoist (no star, no emblem).
 * Hex: black #000000, white #FFFFFF, green #009639, red #ED2E38 (commonly published values, as in flag-icons;
 * there is no public government construction sheet with hex values).
 * Composition: the three bands become the hero itself, wide white middle for text, the red triangle runs the full height at the left.
 */
const INK = '#111111';
const GREEN = '#009639';
const RED = '#ED2E38';

function Hero({ country, status }: HeroProps) {
  return (
    <section className="pt-[4.5rem]" style={{ color: INK }}>
      <div className="relative">
        <div aria-hidden="true" className="h-9 bg-black sm:h-14" />
        <div className="relative bg-white">
          <div className="mx-auto max-w-page px-4 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14">
            <div className="max-w-xl pl-[14%] sm:pl-[26%] lg:max-w-2xl">
              <p className="label">Student perspectives</p>
              <h1 className="h-page mt-5">{country.name}</h1>
              <LocalName country={country} />
              <p className="lede mt-6" style={{ color: INK }}>{country.intro}</p>
              <LocalIntro country={country} style={{ color: INK }} />
              {country.why && <p className="mt-4 text-[1.05rem] leading-relaxed">{country.why}</p>}
              {status && <p className="mt-4 text-[1.05rem] leading-relaxed">{status}</p>}
              <Link to="/write" className="btn-primary mt-8">Write a letter</Link>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="h-9 sm:h-14" style={{ background: GREEN }} />
        {/* Triangle: base on the hoist edge across all three bands, apex at mid height, one quarter of the width. */}
        <svg aria-hidden="true" className="absolute inset-y-0 left-0 h-full w-[12%] sm:w-[25%]" viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon points="0,0 100,50 0,100" fill={RED} />
        </svg>
      </div>
    </section>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" className="mb-5 block" width="96" height="18" viewBox="0 0 96 18">
      <rect width="96" height="6" fill="#000" />
      <rect y="6" width="96" height="6" fill="#E9E5DA" />
      <rect y="12" width="96" height="6" fill={GREEN} />
      <polygon points="0,0 24,9 0,18" fill={RED} />
    </svg>
  );
}

const design: CountryDesign = { colors: { ink: INK, paper: '#FBFAF6', band: '#E2F0E3', accent: GREEN }, Hero, Divider };
export default design;
