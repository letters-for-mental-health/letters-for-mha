import { Link } from 'react-router-dom';
import type { HeroProps } from './types';
import { LocalIntro, LocalName } from './LocalLines';

/** Text block shared by the flag heroes: the page's only h1, intro, why, status and the letter button. */
export default function HeroBody({
  country, status, muted, btnClass = 'btn-primary', className = '',
}: Pick<HeroProps, 'country' | 'status'> & { muted: string; btnClass?: string; className?: string }) {
  return (
    <div className={className}>
      <h1 className="h-page">
        {country.name}
      </h1>
      <LocalName country={country} />
      <p className="lede mt-6" style={{ color: muted }}>{country.intro}</p>
      <LocalIntro country={country} style={{ color: muted }} />
      {country.why && <p className="mt-4 text-[1.05rem] leading-relaxed" style={{ color: muted }}>{country.why}</p>}
      {status && <p className="mt-4 text-[1.05rem] leading-relaxed" style={{ color: muted }}>{status}</p>}
      <Link to="/write" className={`${btnClass} mt-8`}>Write a letter</Link>
    </div>
  );
}
