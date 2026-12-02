// Manual team refresh. Nothing runs on a schedule (the cron was removed Nov 30, 2026).
//   npm run sync:people -- --file team.csv --coordinators-file coordinators.csv --dry-run   preview from local CSVs, writes nothing (no DB access at all)
//   npm run sync:people -- --file team.csv --coordinators-file coordinators.csv             write (needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local)
// Without --file it reads PEOPLE_SHEET_CSV_URL and COORDINATORS_SHEET_CSV_URL, which only works while those sheets are link-shared.
// Each CSV needs only the columns the sync reads: Timestamp, Full name, School/Year, What region, Photo.
// A real run needs BOTH files: the team sheet covers every role, so leaving the coordinators out would hide them.
// Needs Node 23.6+ (imports the shared .ts module via native type stripping).
import { adminClient, fetchSheet, peopleSheetsFromEnv, sheetToPeople, syncPeople } from '../api/_lib/clubs.ts'

try { process.loadEnvFile('.env.local') } catch { /* fall back to the shell env */ }

const arg = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : undefined }
const dry = process.argv.includes('--dry-run')
const team = arg('--file'), coord = arg('--coordinators-file')

let sheets
if (team || coord) {
  if (!dry && !(team && coord)) { console.error('A real run needs both --file <team.csv> and --coordinators-file <coordinators.csv> (the team sheet covers every role, so leaving the coordinators out would hide them)'); process.exit(1) }
  sheets = [...(team ? [{ url: `file:${team}`, role: 'director' }] : []), ...(coord ? [{ url: `file:${coord}`, role: 'coordinator' }] : [])]
} else {
  try { sheets = peopleSheetsFromEnv() } catch (e) { console.error(`${e.message} (.env.local or shell), or pass --file`); process.exit(1) }
}

if (dry) {
  for (const s of sheets) {
    const { people, skipped } = sheetToPeople(await fetchSheet(s.url), s.role)
    console.table(people.map(({ name, role, title, school, region, photo }) => ({ name, role, title, school, region, photo: photo ? 'yes' : '' })))
    console.log({ sheet: s.role === 'coordinator' ? 'coordinators' : 'team', people: people.length, skipped, dryRun: true })
  }
} else {
  console.log(await syncPeople(sheets, adminClient()))
}
