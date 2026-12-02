import type { CountryDesign, HeroProps } from '../types';
import HeroBody from '../HeroBody';

// Northern Ireland has no official flag of its own in current use, so this uses the Union Flag palette only:
// navy #012169, red #C8102E, white. No Ulster Banner, no St Patrick's Saltire. Ink 15:1 and accent 5.7:1 on paper.
const NAVY = '#012169';
const RED = '#C8102E';

function Hero({ country, status }: HeroProps) {
  return (
    <header className="relative isolate overflow-hidden pt-32 sm:pt-40" style={{ color: 'var(--c-ink)' }}>
      {/* Hairline lattice: the Union Flag's cross and diagonals as fine navy lines, one red line, quiet and off to the right. */}
      <svg aria-hidden="true" className="absolute inset-y-0 right-0 top-24 h-[calc(100%-6rem)] hidden sm:block sm:w-[68%]" style={{ WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 55%)', maskImage: 'linear-gradient(to right, transparent 0%, #000 55%)' }} viewBox="0 0 600 500" preserveAspectRatio="xMaxYMid slice">
        <g fill="none" stroke={NAVY} strokeWidth="1" opacity=".5">
          <path d="M0 0L600 500M600 0L0 500" />
          <path d="M-20 -17L580 483M20 17L620 517M580 -17L-20 483M620 17L20 517" />
          <path d="M300 0V500M0 250H600" strokeWidth="2" />
          <path d="M280 0V500M320 0V500M0 230H600M0 270H600" />
        </g>
        <path d="M0 250H600M300 0V500" fill="none" stroke={RED} strokeWidth="1.5" opacity=".75" />
      </svg>
      <div className="relative mx-auto max-w-page px-4 pb-20 sm:px-8 sm:pb-28">
        <p className="label mb-5" style={{ color: RED }}>Student perspectives</p>
        <HeroBody country={country} status={status} muted="#1d2f63" className="max-w-xl" />
      </div>
    </header>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" className="mb-6 block h-4 w-full" viewBox="0 0 300 16" preserveAspectRatio="xMinYMid meet">
      <path d="M0 0L16 16M16 0L0 16" stroke={NAVY} strokeWidth="1.5" />
      <path d="M8 0V16M0 8H16" stroke={RED} strokeWidth="1.5" />
      <rect x="26" y="7.25" width="274" height="1.5" fill={NAVY} opacity=".3" />
    </svg>
  );
}

const design: CountryDesign = { colors: { ink: NAVY, paper: '#FBFBFE', band: '#E8ECF6', accent: RED }, Hero, Divider };
export default design;
