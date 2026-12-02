import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

/**
 * Pakistan. Flag: dark green field, white vertical hoist band (one quarter of the length), white crescent and five-pointed star.
 * Hex: green #01411C, white #FFFFFF (commonly published values; the flag is specified in the National Flag Rules, 1951).
 * Crescent and star geometry (angle and placement) is copied from the flag-icons Pakistan SVG so it stays exact.
 * Composition: the green field fills the hero edge to edge, the white hoist band is a slim strip at the left, the crescent is large on the right.
 */
const GREEN = '#01411C';

function Emblem() {
  return (
    <svg aria-hidden="true" viewBox="160 118 280 270" className="h-auto w-full" fill="#fff">
      <path d="m403.7 225.4-31.2-6.6-16.4 27.3-3.4-31.6-31-7.2 29-13-2.7-31.7 21.4 23.6 29.3-12.4-15.9 27.6 21 24z" />
      <path d="M415.4 306a121 121 0 0 1-161.3 59.4 122 122 0 0 1-59.5-162.1A119 119 0 0 1 266 139a156 156 0 0 0-11.8 10.9A112.3 112.3 0 0 0 415.5 306z" />
    </svg>
  );
}

function Hero({ country, status }: HeroProps) {
  return (
    <section className="pt-[4.5rem]">
      <div className="relative overflow-hidden text-white" style={{ background: GREEN }}>
        <div aria-hidden="true" className="absolute inset-y-0 left-0 w-[8%] bg-white ring-1 ring-inset ring-[#01411C]/15 sm:w-[16%]" />
        <div className="mx-auto grid max-w-page items-center gap-8 px-4 pb-14 pl-[calc(8%+1.25rem)] pt-10 sm:px-8 sm:pb-20 sm:pl-[calc(16%+2rem)] sm:pt-14 lg:grid-cols-[1fr_20rem] lg:gap-12">
          <div className="max-w-xl lg:max-w-2xl">
            <p className="label">Student perspectives</p>
            <h1 className="h-page mt-5">{country.name}</h1>
            <LocalName country={country} />
            <p className="lede mt-6 !text-white">{country.intro}</p>
            <LocalIntro country={country} className="!text-white" />
            {country.why && <p className="mt-4 text-[1.05rem] leading-relaxed">{country.why}</p>}
            {status && <p className="mt-4 text-[1.05rem] leading-relaxed">{status}</p>}
            <Link to="/write" className="btn-light mt-8">Write a letter</Link>
          </div>
          <div className="order-first w-28 sm:w-40 lg:order-none lg:w-full"><Emblem /></div>
        </div>
      </div>
    </section>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" className="mb-5 block" viewBox="160 118 280 270" style={{ height: 22, width: "auto" }}>
      <path fill={GREEN} d="m403.7 225.4-31.2-6.6-16.4 27.3-3.4-31.6-31-7.2 29-13-2.7-31.7 21.4 23.6 29.3-12.4-15.9 27.6 21 24z" />
      <path fill={GREEN} d="M415.4 306a121 121 0 0 1-161.3 59.4 122 122 0 0 1-59.5-162.1A119 119 0 0 1 266 139a156 156 0 0 0-11.8 10.9A112.3 112.3 0 0 0 415.5 306z" />
    </svg>
  );
}

const design: CountryDesign = { colors: { ink: GREEN, paper: '#F7FAF4', band: '#DEE8DE', accent: '#1F7A3E' }, Hero, Divider };
export default design;
