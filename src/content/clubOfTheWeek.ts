// Club of the week, hard-coded (Nik, Nov 30, 2026): one club per week for a year, then the list repeats.
// 52 clubs that signed up, picked from the public club list (nlmha_clubs_public) and spread across states.
// To change the list or the start date, edit this file and open a PR. No database, no weekly job, no email.
// No imports and no browser globals: scripts/club-of-week.test.mjs loads this file in Node.
export type FeaturedClub = { name: string; school: string; city: string; state: string }

/** The Monday (Pacific) that starts week 1. */
export const FIRST_WEEK = '2026-11-30'

export const CLUB_ROTATION: FeaturedClub[] = [
  { name: 'Hart Mathcounts', school: 'Hart Middle School', city: 'Pleasanton', state: 'CA' },
  { name: 'HOSA Future Health Professionals Syosset Chapter', school: '', city: 'Long Island', state: 'NY' },
  { name: 'FHS robotics club', school: 'Foothill High School', city: 'Pleasanton', state: 'CA' },
  { name: 'NeuroBridge', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Choose Love Club at Staples High School', school: '', city: 'Westport', state: 'CT' },
  { name: 'Dublin HOSA', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Service for Smiles', school: 'Dublin High School', city: 'Dublin', state: 'CA' },
  { name: 'DHS Chess Club', school: 'Dublin High School', city: 'Dublin', state: 'CA' },
  { name: 'Bingham High School esports team', school: '', city: 'South Jordan', state: 'UT' },
  { name: 'SEDS Aerospace', school: 'Foothill High School', city: 'Pleasanton', state: 'CA' },
  { name: 'Manukhta', school: '', city: 'San Ramon', state: 'CA' },
  { name: 'Students for Suicide Prevention', school: '', city: 'Bozeman', state: 'MT' },
  { name: 'HSAFP Research Journal Club FHS', school: 'Foothill High School', city: 'Pleasanton', state: 'CA' },
  { name: 'National French Honors Society', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'STEMpathize', school: '', city: 'Pleasantville', state: 'NJ' },
  { name: 'Mens Mental Wellness', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'Zen den', school: '', city: 'San Ramon', state: 'CA' },
  { name: 'Build-A-Biz', school: '', city: 'Chicago', state: 'IL' },
  { name: 'Build and Design club', school: 'Foothill High School', city: 'Pleasanton', state: 'CA' },
  { name: 'OA ACS', school: 'Oxford Academy', city: 'Cypress', state: 'CA' },
  { name: 'EHS National Honors Society', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Cave Spring High School Morgan’s Message', school: '', city: 'Roanoke', state: 'VA' },
  { name: 'Animal Care Team', school: '', city: 'Cypress', state: 'CA' },
  { name: 'Dublin Interact', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Syosset High School Model UN Club', school: '', city: 'Syosset', state: 'NY' },
  { name: 'Exodius FTC', school: '', city: 'Fremont', state: 'CA' },
  { name: 'Student Filmmakers Association', school: 'Foothill High School', city: 'Pleasanton', state: 'CA' },
  { name: 'Visi Morgan’s Message Club', school: '', city: 'Washington', state: 'DC' },
  { name: 'DHS NAMI', school: 'Dublin High School', city: 'Dublin', state: 'CA' },
  { name: 'Dublin DECA', school: 'Dublin High School', city: 'Dublin', state: 'CA' },
  { name: 'NAMI on Campus Club, State University of New York at Brockport', school: '', city: 'Village of Brockport', state: 'NY' },
  { name: 'Emerald Key Club', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Young Innovators @ DHS', school: 'Dublin High School', city: 'Dublin', state: 'CA' },
  { name: 'MedLife', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'Psychology Club', school: '', city: 'Fairfield', state: 'CT' },
  { name: 'CSI (Californiasteminnovators)', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'EHS Programming Club', school: '', city: 'Dublin', state: 'CA' },
  { name: 'PSI CHI', school: '', city: 'Marquette', state: 'MI' },
  { name: 'Dublin Economics Club', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Oxford Academy TSA', school: '', city: 'Cypress', state: 'CA' },
  { name: 'Student Psychological Association', school: '', city: 'Marquette', state: 'MI' },
  { name: 'tri valley mars society', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'Stemsters', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'Forget Me Not International', school: '', city: 'Syosset', state: 'NY' },
  { name: 'Latino Student Union', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Oxford Academy The Filipino Club', school: '', city: 'Cypress', state: 'CA' },
  { name: 'EHS ISA', school: '', city: 'Dublin', state: 'CA' },
  { name: 'Syosset High School Model Congress Club', school: '', city: 'Long Island', state: 'NY' },
  { name: 'Toastmasters Galant Gavaliers Gavel Club', school: '', city: 'Pleasanton', state: 'CA' },
  { name: 'Berean Business Club', school: '', city: 'Walnut Creek', state: 'CA' },
  { name: 'University View aCADEMY', school: '', city: 'Baton Rouge', state: 'LA' },
  { name: 'Wells Middle School Chess Coaching', school: 'Wells Middle School', city: 'Dublin', state: 'CA' },
]

/** Monday of the Pacific week containing `now`, as YYYY-MM-DD. */
export function weekStart(now: Date): string {
  const ymd = now.toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' })
  const d = new Date(`${ymd}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.toISOString().slice(0, 10)
}

/** The featured club for the week containing `now`, with that week's Monday. Repeats after 52 weeks. */
export function clubOfTheWeek(now: Date = new Date()): FeaturedClub & { week_of: string } {
  const week_of = weekStart(now)
  const weeks = Math.round((Date.parse(`${week_of}T12:00:00Z`) - Date.parse(`${FIRST_WEEK}T12:00:00Z`)) / (7 * 86400000))
  const i = ((weeks % CLUB_ROTATION.length) + CLUB_ROTATION.length) % CLUB_ROTATION.length
  return { ...CLUB_ROTATION[i], week_of }
}
