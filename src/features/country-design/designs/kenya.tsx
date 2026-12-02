import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Kenya. Flag: black, red, green horizontal bands, each edged with white fimbriation, with the shield and spears at center.
 * Hex: black #000000, red #BB0000, green #006600, white #FFFFFF. Source: Constitution of Kenya 2010, Art. 9 and the
 * National Flag, Emblems and Names Act describe the colors; the hex values are the commonly published ones (flag-icons).
 * Composition: the flag (flag-icons ke.svg) bleeds in from the right edge on sm+, a stripe strip across the top on phones; text sits on paper.
 */
const INK = '#161616';
const BLACK = '#000000';
const RED = '#BB0000';
const GREEN = '#006600';

function Stripes() {
  // Flag is 6:1:6:1:6. Phones get the stripe strip; sm and up get the real flag (shield and spears).
  return (
    <div aria-hidden="true" className="sm:absolute sm:inset-y-0 sm:right-0 sm:w-[34%]">
      <div className="flex h-16 flex-col sm:hidden">
        <div style={{ flex: 30, background: BLACK }} />
        <div style={{ flex: 5, background: '#fff' }} />
        <div style={{ flex: 30, background: RED }} />
        <div style={{ flex: 5, background: '#fff' }} />
        <div style={{ flex: 30, background: GREEN }} />
      </div>
      <img src="/flags/ke.svg" alt="" className="hidden h-full w-full object-cover sm:block" />
    </div>
  );
}

function Hero({ country, status }: HeroProps) {
  return (
    <section className="pt-32 sm:pt-40" style={{ color: INK }}>
      <div className="relative">
        <Stripes />
        <div className="mx-auto max-w-page px-4 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14">
          <div className="max-w-xl sm:pr-6 lg:max-w-2xl">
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
    </section>
  );
}

function Divider() {
  return (
    <div aria-hidden="true" className="mb-5 flex h-4 w-28 flex-col">
      <div style={{ flex: 6, background: BLACK }} />
      <div style={{ flex: 1, background: '#fff' }} />
      <div style={{ flex: 6, background: RED }} />
      <div style={{ flex: 1, background: '#fff' }} />
      <div style={{ flex: 6, background: GREEN }} />
    </div>
  );
}

const design: CountryDesign = { colors: { ink: INK, paper: '#FBF8F3', band: '#E2E9DB', accent: RED }, Hero, Divider };
export default design;
