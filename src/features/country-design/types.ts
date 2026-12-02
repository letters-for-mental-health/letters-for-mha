import type { ComponentType } from 'react';
import type { Country } from '../../content/countries';

/**
 * One file per country in ./designs/<slug>.tsx, default-exporting a CountryDesign.
 * The registry (./index.ts) picks files up by name, so adding a country never edits a shared file.
 * Countries without a design file render with the default CountryPage look.
 */
export type CountryDesign = {
  /**
   * Flag-derived palette. `ink` and `paper` must reach 4.5:1 contrast (text), `accent` 3:1 on `paper`.
   * `band` is a pale tint used behind the partner box. All 6-digit hex.
   */
  colors: { ink: string; paper: string; band: string; accent: string };
  /** Full-bleed hero built from the flag's shapes and colors. Must render the page's only <h1> (the country name). */
  Hero: ComponentType<HeroProps>;
  /** Optional decorative divider drawn between sections (aria-hidden, flag motif). */
  Divider?: ComponentType;
};

export type HeroProps = {
  slug: string;
  country: Country;
  /** Status line from public/reach.json, or null. Render it when present. */
  status: string | null;
};
