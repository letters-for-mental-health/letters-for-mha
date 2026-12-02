// Safeguarding: which letters a reviewer must read first (lmha-ops site/docs/safeguarding.md).
// Keep this file free of imports and non-erasable TS: scripts/safeguarding.test.mjs
// imports it directly with Node.
//
// RISK_PHRASES over-flag on purpose. A flag only moves a letter to the top of the
// human review queue, so a false positive costs a reviewer a minute while a miss
// could cost far more. Advocacy writing like "suicide rates rose" will flag; that
// is expected.
//
// The same list lives in the DFM repo migration
// supabase/migrations/20261020000000_ilmha_uploads_safeguarding.sql
// (nlmha_letters_safeguard), which is what actually sets the flag. Change both
// together; scripts/safeguarding.test.mjs fails if a phrase is missing there.
//
// Format: lowercase, letters and spaces only, no apostrophes ("dont", not
// "don't"). A trailing * matches any word ending ("suicid*" -> suicide, suicidal).
export const RISK_PHRASES: string[] = [
  'suicid*',
  'kill myself',
  'killing myself',
  'end my life',
  'ending my life',
  'want to die',
  'wanna die',
  'dont want to be alive',
  'dont want to live',
  'self harm*',
  'hurt myself',
  'hurting myself',
  'cut myself',
  'cutting myself',
  'no reason to live',
  'better off dead',
  'better off without me',
  'overdos*',
  'not safe at home',
  'someone is hurting me',
  'abusing me',
  'abused me',
];

/** Lowercase, drop apostrophes, and treat hyphens and runs of whitespace as one space. Mirrors the SQL. */
const normalize = (text: string) => text.toLowerCase().replace(/['’]/g, '').replace(/[\s-]+/g, ' ');

const PATTERNS = RISK_PHRASES.map((p) => [p, new RegExp(`\\b${p.replace('*', '\\w*')}\\b`)] as const);

/** Phrases from RISK_PHRASES found in text, whole words only. */
export function riskTerms(text: string): string[] {
  const body = normalize(text);
  return PATTERNS.filter(([, re]) => re.test(body)).map(([p]) => p);
}

export const SUPPORT: { label: string; detail: string; href: string; country?: string }[] = [
  { label: 'Find a Helpline', detail: 'Free, confidential helplines in most countries. Pick yours.', href: 'https://findahelpline.com' },
  { label: '988 Suicide & Crisis Lifeline', detail: 'Call or text 988 (US), any time.', href: 'tel:988', country: 'United States' },
  { label: 'Crisis Text Line', detail: 'Text HOME to 741741 (US).', href: 'sms:741741?body=HOME', country: 'United States' },
  { label: 'Kids Helpline', detail: 'Call 1800 55 1800 (Australia), any time. In an emergency, call 000.', href: 'tel:1800551800' },
  { label: 'Lifeline', detail: 'Call 13 11 14 (Australia), any time.', href: 'tel:131114' },
];
