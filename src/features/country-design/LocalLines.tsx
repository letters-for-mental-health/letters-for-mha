import type { CSSProperties } from 'react';
import type { Country } from '../../content/countries';

type Props = { country: Country; style?: CSSProperties; className?: string };

/** The country's name in its local language, under the English h1. Nothing when `local.name` is missing (same as English). */
export function LocalName({ country, style, className = '' }: Props) {
  const l = country.local;
  if (!l?.name) return null;
  return (
    <p lang={l.lang} dir={l.dir} className={`mt-3 font-serif text-[clamp(1.5rem,3vw,2.25rem)] leading-tight local-line ${className}`} style={style}>
      {l.name}
    </p>
  );
}

/** The intro in the local language, under the English intro. match-parent keeps Arabic and Urdu lines on the same side as the English text. */
export function LocalIntro({ country, style, className = '' }: Props) {
  const l = country.local;
  if (!l) return null;
  return (
    <p lang={l.lang} dir={l.dir} className={`mt-3 text-[1.05rem] leading-relaxed local-line ${className}`} style={style}>
      {l.intro}
    </p>
  );
}
