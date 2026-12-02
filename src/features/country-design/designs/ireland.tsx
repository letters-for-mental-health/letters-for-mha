import { Link } from 'react-router-dom';
import type { CountryDesign, HeroProps } from '../types';
import { LocalIntro, LocalName } from '../LocalLines';

// Flag of Ireland: green (Pantone 347 C, #169B62), white, orange (Pantone 151 C, #FF883E), equal vertical thirds.
// Source: Department of the Taoiseach, "The National Flag" guidance (Pantone 347 / 151); hex as commonly published for those Pantones.
const GREEN = '#169B62';
const ORANGE = '#FF883E';

// The flag is turned into a banner hung from the top edge on the right, in true thirds with a swallow-tail cut,
// while the words sit on the open paper at left.
function Hero({ country, status }: HeroProps) {
  return (
    <section className="relative overflow-hidden" style={{ color: 'var(--c-ink)' }}>
      <div className="mx-auto grid max-w-page grid-cols-[minmax(0,1fr)_5.5rem] gap-5 px-4 sm:grid-cols-[minmax(0,1fr)_12rem] sm:gap-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="pb-14 pt-32 sm:pb-20 sm:pt-40">
          <p className="label">Student perspectives{country.status === 'live' && ' · Live'}</p>
          <h1 className="h-page mt-5 break-words">{country.name}</h1>
          <LocalName country={country} />
          <p className="lede mt-6 max-w-xl" style={{ color: 'var(--c-ink)' }}>{country.intro}</p>
          <LocalIntro country={country} style={{ color: 'var(--c-ink)' }} />
          {country.why && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">{country.why}</p>}
          {status && <p className="mt-4 max-w-xl text-[1.05rem] leading-relaxed">{status}</p>}
          <Link to="/write" className="btn-primary mt-8">Write a letter</Link>
        </div>
        <div
          aria-hidden="true"
          className="mt-[4.5rem] grid grid-cols-3 self-stretch ring-1 ring-black/20 motion-safe:animate-[ie-hang_1.1s_cubic-bezier(0.22,1,0.36,1)_both]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 92%, 0 100%)', minHeight: '16rem' }}
        >
          <div style={{ background: GREEN }} />
          <div style={{ background: '#fff', boxShadow: 'inset 1px 0 0 rgba(13,59,39,.22), inset -1px 0 0 rgba(13,59,39,.22)' }} />
          <div style={{ background: ORANGE }} />
        </div>
      </div>
      <style>{'@keyframes ie-hang{from{transform:translateY(-3rem);opacity:.4}to{transform:none;opacity:1}}'}</style>
    </section>
  );
}

// Three short vertical ticks: green, white outline, orange.
function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex h-3 w-24">
      <span className="flex-1" style={{ background: GREEN }} />
      <span className="flex-1 ring-1 ring-inset ring-black/15" style={{ background: '#FFFFFF' }} />
      <span className="flex-1" style={{ background: ORANGE }} />
    </div>
  );
}

const design: CountryDesign = {
  colors: { ink: '#0D3B27', paper: '#F7FCF9', band: '#E3F4EA', accent: GREEN },
  Hero,
  Divider,
};
export default design;
