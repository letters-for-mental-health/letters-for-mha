// Partner organizations for /partners and the home logo carousel.
// `ok` is true only for organizations recorded in lmha-ops site/docs/partner-oks.md (none yet). Until then an entry shows on preview builds
// only (__SHOW_DRAFTS__), tagged "Awaiting written OK". `okRef` names the row in that table (organization, date).
// Add an organization only after it has agreed to take part; evidence per entry is in the P1 report. Logos: public/partner-logos/.
export type Partner = {
  slug: string;
  name: string;
  country: string;
  region: 'Asia' | 'Europe' | 'Africa' | 'Americas' | 'Oceania';
  type: string;
  url: string;
  /** File in public/partner-logos/. Missing: the tile shows the name as a text wordmark. */
  logo?: string;
  ok: boolean;
  okRef?: string;
};

// Draft entries (no written OK yet) are kept in the private lmha-ops repo, not in this public code.
const draftEntries: Partner[] = [];

/** Entries the current build may show. Production: only organizations with a recorded written OK. */
// Draft entries are only referenced when __SHOW_DRAFTS__ is true, so the production bundle drops them. Move an entry to `approved` (with ok: true and okRef) once its OK is in lmha-ops site/docs/partner-oks.md.
const approved: Partner[] = [];
export const visiblePartners: Partner[] = __SHOW_DRAFTS__ ? [...approved, ...draftEntries] : approved;

export const partnerCopy = {
  heading: 'Our partners',
  intro: 'Organizations working with LMHA. We list a name and logo only with the organization\'s written OK.',
  empty: 'Partner organizations will be listed here once they confirm.',
  draftTag: 'Awaiting written OK',
  becomeHeading: 'Become a partner',
  becomeBody: 'Student groups, youth organizations and nonprofits can partner with LMHA. It is free, and nothing about you is shown until you say so in writing.',
  becomeCta: 'Email hello@ilmha.org',
  email: 'hello@ilmha.org',
  carouselLabel: 'Our partners',
  carouselLink: 'See all partners',
} as const;
