import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

// Bundesflagge: black, red #DD0000, gold #FFCE00, three equal horizontal bands (black over red over gold).
// Source: Bundesregierung / Federal Ministry of the Interior flag guidance; hex as published by the Bundesregierung
// corporate design (verify against the official RAL/HKS sheet before print use).
const BLACK = '#000000';
const RED = '#DD0000';
const GOLD = '#FFCE00';

// The flag is read as three tall bands that sit between the headline and the body, running edge to edge like a ruled line.
function Hero({ country, status }: HeroProps) {
  return (
    <section style={{ color: 'var(--c-ink)' }}>
      <div className="mx-auto max-w-page px-4 pb-8 pt-32 sm:px-8 sm:pb-12 sm:pt-40">
        <p className="label">Student perspectives{country.status === 'live' && ' · Live'}</p>
        <h1 className="h-page mt-5 sm:text-[clamp(3.5rem,13vw,11rem)]">{country.name}</h1>
        <LocalName country={country} />
      </div>
      <div aria-hidden="true">
        <div className="h-5 sm:h-9" style={{ background: BLACK }} />
        <div className="h-5 sm:h-9" style={{ background: RED }} />
        <div className="h-5 sm:h-9" style={{ background: GOLD }} />
      </div>
      <div className="mx-auto max-w-page px-4 pb-4 pt-10 sm:px-8 sm:pt-14">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          <p className="lede" style={{ color: 'var(--c-ink)' }}>{country.intro}</p>
          <LocalIntro country={country} style={{ color: 'var(--c-ink)' }} />
          <div>
            {country.why && <p className="text-[1.05rem] leading-relaxed">{country.why}</p>}
            {status && <p className="mt-4 text-[1.05rem] leading-relaxed">{status}</p>}
            <Link to="/write" className="btn-primary mt-6">Write a letter</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Black, red and gold hairlines stacked.
function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex flex-col gap-[3px]">
      <span className="h-1" style={{ background: BLACK }} />
      <span className="h-1" style={{ background: RED }} />
      <span className="h-1" style={{ background: GOLD }} />
    </div>
  );
}

const design: CountryDesign = {
  colors: { ink: '#1A1A1A', paper: '#FFFCF2', band: '#FFF4CC', accent: RED },
  Hero,
  Divider,
};
export default design;
