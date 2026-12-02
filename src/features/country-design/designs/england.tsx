import type { CountryDesign, HeroProps } from '../types';
import HeroBody from '../HeroBody';

// St George's Cross: red #C8102E (Pantone 186 C) on white. Ink 12.4:1 and accent 5.9:1 on paper.
const RED = '#C8102E';

function Hero({ country, status }: HeroProps) {
  return (
    <header className="relative isolate overflow-hidden pt-32 sm:pt-40" style={{ color: 'var(--c-ink)' }}>
      {/* The cross as layout: a vertical bar and a horizontal bar. Text sits in the upper-left white quarter. */}
      <div aria-hidden="true" className="absolute inset-y-0 top-24 bottom-10 right-[9%] w-5 sm:bottom-14 sm:right-[14%] sm:w-10" style={{ background: RED }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-10 h-5 sm:bottom-14 sm:h-10" style={{ background: RED }} />
      {/* Fine inner rules echo the cross arms in each quarter. */}
      <div aria-hidden="true" className="absolute inset-y-0 top-24 bottom-10 right-[calc(9%+2.25rem)] w-px opacity-30 sm:bottom-14 sm:right-[calc(14%+3.5rem)]" style={{ background: RED }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[4.25rem] h-px opacity-30 sm:bottom-[6.5rem]" style={{ background: RED }} />
      <div className="relative mx-auto max-w-page px-4 pb-32 sm:px-8 sm:pb-44">
        <p className="label mb-5" style={{ color: RED }}>Student perspectives</p>
        <HeroBody country={country} status={status} muted="#4a1a22" className="max-w-xl pr-16 sm:pr-0 [&_.h-page]:tracking-tight" />
      </div>
    </header>
  );
}

function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex h-4 items-center gap-3">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M6 0h4v6h6v4h-6v6H6v-6H0V6h6z" fill={RED} /></svg>
      <span className="h-0.5 flex-1" style={{ background: RED, opacity: 0.35 }} />
    </div>
  );
}

const design: CountryDesign = { colors: { ink: '#4a0a14', paper: '#FFFBF9', band: '#FBE8EA', accent: RED }, Hero, Divider };
export default design;
