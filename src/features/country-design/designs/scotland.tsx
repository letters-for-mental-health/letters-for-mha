import type { CountryDesign, HeroProps } from '../types';
import HeroBody from '../HeroBody';

// Saltire: blue #005EB8 (Pantone 300, gov.scot) and white. White on blue 6.5:1; ink 14:1 and accent 6.3:1 on paper.
const BLUE = '#005EB8';
const DEEP = '#00305F';

function Hero({ country, status }: HeroProps) {
  return (
    <header className="pt-[4.5rem]">
    <div className="relative isolate overflow-hidden pt-12 text-white sm:pt-20" style={{ background: BLUE }}>
      {/* Desktop: a saltire drawn corner to corner in a panel on the right; the left stays calm for text. */}
      <svg aria-hidden="true" className="absolute inset-y-0 right-0 hidden h-full w-[36%] sm:block lg:w-[46%]" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 0L100 100M100 0L0 100" stroke="#fff" strokeWidth="64" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Mobile: the saltire sits in a block under the text. */}
      <svg aria-hidden="true" className="absolute inset-x-0 bottom-0 h-56 w-full sm:hidden" viewBox="0 0 375 224" preserveAspectRatio="xMidYMid slice">
        <path d="M0 0L375 224M375 0L0 224" stroke="#fff" strokeWidth="46" />
      </svg>
      <div className="relative mx-auto max-w-page px-4 pb-72 sm:px-8 sm:pb-28">
        <p className="label mb-5 text-white">Student perspectives</p>
        <HeroBody
          country={country} status={status} muted="#EAF3FC"
          btnClass="btn-light"
          className="max-w-md lg:max-w-lg [&_.h-page]:text-white"
        />
      </div>
    </div>
    </header>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" className="mb-6 block h-4 w-full" viewBox="0 0 300 16" preserveAspectRatio="xMinYMid meet">
      <rect width="28" height="16" fill={BLUE} />
      <path d="M0 0L28 16M28 0L0 16" stroke="#fff" strokeWidth="4" />
      <rect x="36" y="7" width="264" height="2" fill={BLUE} opacity=".35" />
    </svg>
  );
}

const design: CountryDesign = { colors: { ink: DEEP, paper: '#F5F9FE', band: '#E3EEF9', accent: BLUE }, Hero, Divider };
export default design;
