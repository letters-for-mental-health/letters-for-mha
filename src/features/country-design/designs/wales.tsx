import type { CountryDesign, HeroProps } from '../types';
import HeroBody from '../HeroBody';

// Y Ddraig Goch: white over green (#00AB39), red dragon (#C8102E). No dragon drawn: green hills and one red ridge line stand in.
// Ink #0B3A1D 11.6:1 and accent red 5.7:1 on paper.
const RED = '#C8102E';
const GREEN = '#00AB39';

function Hero({ country, status }: HeroProps) {
  return (
    <header className="relative isolate overflow-hidden pt-32 sm:pt-40" style={{ color: 'var(--c-ink)' }}>
      <div className="relative mx-auto max-w-page px-4 pb-48 sm:px-8 sm:pb-60">
        <p className="label mb-5" style={{ color: '#006B24' }}>Student perspectives</p>
        <HeroBody country={country} status={status} muted="#1F4F2E" className="max-w-xl" />
      </div>
      {/* The flag's lower green field, drawn as layered hills with one red line along the ridge. */}
      <svg aria-hidden="true" className="absolute inset-x-0 bottom-0 h-40 w-full sm:h-56" viewBox="0 0 1440 240" preserveAspectRatio="none">
        <path d="M0 120C160 40 300 70 460 120S760 190 960 110 1280 40 1440 100V240H0Z" fill={GREEN} opacity=".35" />
        <path d="M0 160C200 100 360 140 560 170S900 150 1100 120 1340 110 1440 140V240H0Z" fill={GREEN} opacity=".7" />
        <path d="M0 200C240 170 460 210 720 190S1180 170 1440 190V240H0Z" fill="#0B6B2B" />
        <path d="M0 120C160 40 300 70 460 120S760 190 960 110 1280 40 1440 100" fill="none" stroke={RED} strokeWidth="5" vectorEffect="non-scaling-stroke" />
      </svg>
    </header>
  );
}

function Divider() {
  return (
    <svg aria-hidden="true" className="mb-6 block h-4 w-full" viewBox="0 0 300 16" preserveAspectRatio="xMinYMid meet">
      <path d="M0 14C20 0 40 0 60 8S100 16 120 6" fill="none" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="132" y="7" width="168" height="2" fill={GREEN} opacity=".5" />
    </svg>
  );
}

const design: CountryDesign = { colors: { ink: '#0B3A1D', paper: '#FAFDF9', band: '#E6F4E9', accent: RED }, Hero, Divider };
export default design;
