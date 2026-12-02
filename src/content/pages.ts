import { countries } from './countries.ts';
import { SITE_DESCRIPTION, SITE_NAME } from './site.ts';

// Node (vite.config) has no __SHOW_DRAFTS__, so drafts get no static shells there; preview deep links render through 404.html.
const SHOW_DRAFTS = typeof __SHOW_DRAFTS__ !== 'undefined' && __SHOW_DRAFTS__;

export type Meta = { title: string; description: string; /** draft country pages: reachable, but noindex, no canonical, not in the sitemap */ noindex?: boolean };

/** Public, indexable routes only. Anything not listed here (404, /highlight/*) manages its own head and gets no canonical. */
export const pages: Record<string, Meta> = {
  '/': { title: SITE_NAME, description: SITE_DESCRIPTION },
  '/write': {
    title: `Write a letter | ${SITE_NAME}`,
    description: 'Write a short letter about student mental health: pick one question, write four or more sentences, and send it.',
  },
  '/about': {
    title: `About | ${SITE_NAME}`,
    description: 'Meet the students and directors behind LMHA and see where our student clubs are around the world.',
  },
  '/privacy': {
    title: `Privacy | ${SITE_NAME}`,
    description: 'What happens to a letter you send LMHA: what we collect, who can read it, how long we keep it and how to take it down.',
  },
  '/guide': {
    title: `How to write your letter | ${SITE_NAME}`,
    description: 'A short guide to writing a letter about student mental health: pick one question, write four or more sentences, and send it.',
  },
  '/safety': {
    title: `Safety policy | ${SITE_NAME}`,
    description: 'How LMHA handles letters that worry us, and where to find crisis support.',
  },
  '/helplines': { title: `Helplines by country | ${SITE_NAME}`, description: 'Free, confidential crisis and support lines by country, with Find a Helpline for anywhere else.' },
  // Preview-only drafts: noindex, so never in the sitemap. No static shells on production builds.
  // Hidden: reachable by link only (noindex, so it stays out of the sitemap).
  '/write-meta-settlement': { title: `Write a letter | ${SITE_NAME}`, description: 'A letter for the Meta settlement campaign.', noindex: true },
  ...(SHOW_DRAFTS
    ? {
        '/campaigns': { title: `Campaigns | ${SITE_NAME}`, description: 'Numbered LMHA campaigns and the students and groups supporting them.', noindex: true },
        '/qpr': { title: `QPR training in schools | ${SITE_NAME}`, description: 'Help bring QPR suicide-prevention training to schools.', noindex: true },
        // Remove noindex once partners have given written OKs.
        '/partners': { title: `Our partners | ${SITE_NAME}`, description: 'Organizations working with LMHA.', noindex: true },
      }
    : {}),
  ...Object.fromEntries(
    Object.entries(countries).map(([slug, c]) => [
      `/${slug}`,
      { title: `${c.name} | Student perspectives | ${SITE_NAME}`, description: c.intro, noindex: c.status !== 'live' },
    ]),
  ),
};
