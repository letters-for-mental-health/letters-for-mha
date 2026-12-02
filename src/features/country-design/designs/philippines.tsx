import type { CountryDesign, HeroProps } from '../types';
import HeroBody from '../HeroBody';

// Flag of the Philippines: blue #0038A8, red #CE1126, white, sun and stars #FCD116 (decorative only).
// Ink #0B1F5E 15:1 and accent red 5.5:1 on paper #FBFCFF.
const BLUE = '#0038A8';
const RED = '#CE1126';
const GOLD = '#FCD116';

/** Five-pointed star centred on (0,0), outer radius r. */
const star = (r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r * 0.382 : r;
    return `${(Math.cos(a) * d).toFixed(2)},${(Math.sin(a) * d).toFixed(2)}`;
  }).join(' ');

/** Sun with eight rays of three, as on the flag: a long ray flanked by two short ones. */
function Sun({ className = '' }: { className?: string }) {
  const long = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg aria-hidden="true" viewBox="-100 -100 200 200" className={className}>
      <g className="origin-center [transform-box:fill-box] motion-safe:animate-[spin_180s_linear_infinite]">
        {long.map((a) => <path key={a} d="M-7 -30L0 -96L7 -30Z" fill={GOLD} transform={`rotate(${a})`} />)}
        {long.flatMap((a) => [-7, 7].map((o) => <path key={`${a}${o}`} d="M-3 -30L0 -70L3 -30Z" fill={GOLD} transform={`rotate(${a + o})`} />))}
      </g>
      <circle r="30" fill={GOLD} />
    </svg>
  );
}

const Star = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="-20 -20 40 40" className={className}><polygon points={star(18)} fill={GOLD} /></svg>
);

function Hero({ country, status }: HeroProps) {
  return (
    <header className="relative isolate overflow-hidden pt-[4.5rem]" style={{ color: 'var(--c-ink)' }}>
      <div className="relative">
        {/* Desktop: blue above, red below, and the white hoist triangle carries the text, sun and stars. */}
        <div aria-hidden="true" className="absolute inset-0 hidden sm:block">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <rect width="100" height="50" fill={BLUE} />
            <rect y="50" width="100" height="50" fill={RED} />
            <path d="M0 0L96 50L0 100Z" fill="#FBFCFF" />
          </svg>
          <Sun className="absolute left-[76%] top-1/2 h-28 w-28 lg:left-[66%] lg:h-40 lg:w-40 -translate-x-1/2 -translate-y-1/2" />
          <Star className="absolute left-[3%] top-[9%] h-9 w-9" />
          <Star className="absolute left-[3%] top-[91%] h-9 w-9 -translate-y-full" />
          <Star className="absolute left-[88%] top-1/2 h-9 w-9 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto flex max-w-page items-center px-4 pb-10 pt-12 sm:min-h-[40rem] sm:px-8 sm:py-16">
          <div className="sm:max-w-[26rem]">
            <p className="label mb-5" style={{ color: RED }}>Student perspectives</p>
            <HeroBody country={country} status={status} muted="#25346b" />
          </div>
        </div>
      </div>
      {/* Mobile: the flag recomposed full-bleed beneath the text. */}
      <div aria-hidden="true" className="relative h-56 sm:hidden">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <rect width="100" height="50" fill={BLUE} />
          <rect y="50" width="100" height="50" fill={RED} />
          <path d="M0 0L70 50L0 100Z" fill="#FBFCFF" />
        </svg>
        <Sun className="absolute left-[34%] top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2" />
        <Star className="absolute left-[5%] top-[12%] h-6 w-6" />
        <Star className="absolute left-[5%] top-[88%] h-6 w-6 -translate-y-full" />
        <Star className="absolute left-[60%] top-1/2 h-6 w-6 -translate-y-1/2" />
      </div>
    </header>
  );
}

function Divider() {
  return (
    <div aria-hidden="true" className="mb-6 flex h-4 items-center gap-3">
      <svg width="40" height="16" viewBox="0 0 40 16"><rect width="40" height="8" fill={BLUE} /><rect y="8" width="40" height="8" fill={RED} /><path d="M0 0L22 8L0 16Z" fill="#FBFCFF" /></svg>
      <span className="h-0.5 flex-1" style={{ background: BLUE, opacity: 0.3 }} />
    </div>
  );
}

const design: CountryDesign = { colors: { ink: '#0B1F5E', paper: '#FBFCFF', band: '#E8EEFA', accent: RED }, Hero, Divider };
export default design;
