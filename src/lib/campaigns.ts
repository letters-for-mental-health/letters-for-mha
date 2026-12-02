// Parsing for public/campaigns.json (written by the outreach hub; contract in docs/campaigns.md).
// Pure data, no imports, so scripts/campaigns.test.mjs can load it straight from Node.
// Everything here is rendered as React text, never as HTML.

export const SUPPORTER_TYPES = ['individual', 'club', 'school', 'director', 'legislator', 'assembly member', 'organization', 'other'] as const;
export type SupporterType = (typeof SUPPORTER_TYPES)[number];

/** Section headings for the supporters list, in display order. */
export const SUPPORTER_GROUPS: Record<SupporterType, string> = {
  individual: 'Individuals',
  club: 'Clubs',
  school: 'Schools',
  director: 'Directors',
  legislator: 'Legislators',
  'assembly member': 'Assembly members',
  organization: 'Organizations',
  other: 'Other',
};

export type Supporter = { name: string; type: SupporterType; detail: string };

/** One campaign. Counts are null when the file doesn't give a valid number, so the page hides them instead of guessing. */
export type Campaign = {
  number: number;
  title: string;
  purpose: string;
  banner_text: string;
  /** Only https:// links survive parsing; anything else is ''. */
  cta_url: string;
  launched: string;
  letters_written: number | null;
  supporter_count: number | null;
  supporters: Supporter[];
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const count = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** Accept only absolute https URLs (rejects javascript:, data:, http:, relative paths). */
export function safeUrl(v: unknown): string {
  const s = str(v);
  if (!/^https:\/\//i.test(s)) return '';
  try {
    return new URL(s).protocol === 'https:' ? s : '';
  } catch {
    return '';
  }
}

function parseSupporter(v: unknown): Supporter | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const name = str(o.name);
  if (!name) return null;
  const t = str(o.type).toLowerCase();
  const type = (SUPPORTER_TYPES as readonly string[]).includes(t) ? (t as SupporterType) : 'other';
  return { name, type, detail: str(o.detail) };
}

function parseCampaign(v: unknown): Campaign | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const number = o.number;
  const title = str(o.title);
  const launched = str(o.launched);
  if (typeof number !== 'number' || !Number.isInteger(number) || number < 1 || !title || !isDate(launched)) return null;
  const supporters = Array.isArray(o.supporters) ? o.supporters.map(parseSupporter).filter((s): s is Supporter => s !== null) : [];
  return {
    number,
    title,
    purpose: str(o.purpose),
    banner_text: str(o.banner_text),
    cta_url: safeUrl(o.cta_url),
    launched,
    letters_written: count(o.letters_written),
    supporter_count: count(o.supporter_count),
    supporters,
  };
}

/** Parsed campaigns, newest number first. Bad entries are dropped; a bad file gives []. Duplicate numbers keep the first. */
export function parseCampaigns(json: unknown): Campaign[] {
  if (!json || typeof json !== 'object' || !Array.isArray((json as { campaigns?: unknown }).campaigns)) return [];
  const seen = new Set<number>();
  const out: Campaign[] = [];
  for (const raw of (json as { campaigns: unknown[] }).campaigns) {
    const c = parseCampaign(raw);
    if (c && !seen.has(c.number)) {
      seen.add(c.number);
      out.push(c);
    }
  }
  return out.sort((a, b) => b.number - a.number);
}

/** Live = launched on or before `today` (YYYY-MM-DD). Newest first by launch date, then number. */
export function liveCampaigns(list: Campaign[], today: string): Campaign[] {
  return list.filter((c) => c.launched <= today).sort((a, b) => (a.launched === b.launched ? b.number - a.number : a.launched < b.launched ? 1 : -1));
}

/** Supporters grouped in SUPPORTER_TYPES order; empty groups are left out. */
export function groupSupporters(list: Supporter[]): { type: SupporterType; label: string; people: Supporter[] }[] {
  return SUPPORTER_TYPES.map((type) => ({ type, label: SUPPORTER_GROUPS[type], people: list.filter((s) => s.type === type) })).filter((g) => g.people.length > 0);
}

/** Local date as YYYY-MM-DD. */
// One clock for every visitor: the Pacific date, the same zone the hub stamps `launched` in.
// A visitor's own timezone must not decide when a campaign appears (Hawaii and Alaska would see it hours late).
export function todayISO(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(d);
}
