import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

// Flag of Canada: red (Pantone 485 C, #D52B1E, as listed for flag-icons / Wikipedia) and white; 1:2:1 vertical
// bands, a red-white-red pale, and a single 11-point maple leaf. Source: Canadian Heritage, "National Flag of Canada
// specifications" (Pantone 485 red). Leaf outline is the flag-icons ca.svg path (MIT).
const RED = '#D52B1E';
const LEAF = 'M201 232l-13.3 4.4 61.4 54c4.7 13.7-1.6 17.8-5.6 25l66.6-8.4-1.6 67 13.9-.3-3.1-66.6 66.7 8c-4.1-8.7-7.8-13.3-4-27.2l61.3-51-10.7-4c-8.8-6.8 3.8-32.6 5.6-48.9 0 0-35.7 12.3-38 5.8l-9.2-17.5-32.6 35.8c-3.5.9-5-.5-5.9-3.5l15-74.8-23.8 13.4c-2 .9-4 .1-5.2-2.2l-23-46-23.6 47.8c-1.8 1.7-3.6 1.9-5 .7L264 130.8l13.7 74.1c-1.1 3-3.7 3.8-6.7 2.2l-31.2-35.3c-4 6.5-6.8 17.1-12.2 19.5-5.4 2.3-23.5-4.5-35.6-7 4.2 14.8 17 39.6 9 47.7z';

function Leaf({ className, fill }: { className?: string; fill: string }) {
  return (
    <svg viewBox="180 120 290 275" className={className} aria-hidden="true" focusable="false">
      <path d={LEAF} fill={fill} />
    </svg>
  );
}

// Recomposed 1:2:1: a red wing holds the leaf, the white pale holds the words, a red wing closes the page.
function Hero({ country, status }: HeroProps) {
  return (
    <section className="relative overflow-hidden" style={{ color: 'var(--c-ink)' }}>
      <div className="mt-[4.5rem] grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex items-end justify-center px-6 pb-8 pt-8 lg:items-center lg:pb-0 lg:pt-0" style={{ background: RED }}>
          <Leaf fill="#ffffff" className="h-28 w-auto sm:h-40 lg:h-auto lg:w-full lg:max-w-[18rem]" />
        </div>
        <div className="px-4 py-12 sm:px-10 lg:py-24">
          <p className="label">Student perspectives{country.status === 'live' && ' · Live'}</p>
          <h1 className="h-page mt-5">{country.name}</h1>
          <LocalName country={country} />
          <p className="lede mt-6 max-w-xl" style={{ color: 'var(--c-ink)' }}>{country.intro}</p>
          <LocalIntro country={country} style={{ color: 'var(--c-ink)' }} />
          {country.why && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">{country.why}</p>}
          {status && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">{status}</p>}
          <Link to="/write" className="btn-primary mt-8">Write a letter</Link>
        </div>
        <div className="hidden lg:block" style={{ background: RED }} aria-hidden="true" />
        <div className="h-3 lg:hidden" style={{ background: RED }} aria-hidden="true" />
      </div>
    </section>
  );
}

// A small leaf between two red rules.
function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex items-center gap-3">
      <span className="h-[3px] flex-1" style={{ background: RED }} />
      <Leaf fill={RED} className="h-5 w-auto" />
      <span className="h-[3px] w-10" style={{ background: RED }} />
    </div>
  );
}

const design: CountryDesign = {
  colors: { ink: '#5A130E', paper: '#FFF9F7', band: '#FBE9E6', accent: RED },
  Hero,
  Divider,
};
export default design;
