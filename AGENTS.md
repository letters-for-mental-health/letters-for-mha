# AGENTS.md

Guide for people and coding agents working on the LMHA site. Internal runbooks (club and team sync, safeguarding review, partner OKs) live in the private `lmha-ops` repo; ask a maintainer for access.

## Hard rules

- **Never run SQL against production and never `supabase db push`.** The Supabase project is the live Dear Future Me database, shared with LMHA. Write the migration in the DFM repo (`supabase/pending/`); a maintainer reviews and applies it by hand.
- Migrations are additive only; SQL lives in the DFM repo (`supabase/` there), this repo only has a pointer README. Every LMHA object is prefixed `nlmha_`. Never alter or drop DFM tables.
- Never commit secrets. `.env.local` is gitignored; `.env.example` lists every variable with empty values.
- Never deploy to production from a local machine. Push, check the Vercel preview, then promote.
- Don't add dependencies without asking.
- **Name no organization as a partner, affiliate or "our partner" on any public page, image, meta tag or file under `public/` without that organization's written OK.** Record each OK in `site/docs/partner-oks.md` in the private lmha-ops repo (who gave it, the date, where the email is, and the exact wording or logo they approved). With no OK on record, do not name the organization anywhere public: describe it generically (for example "a student medical association") or leave it out, and keep draft pages `noindex`.

## Repo map

| Path | What | Owner |
|---|---|---|
| `src/main.tsx`, `src/App.tsx` | Entry, router | landing |
| `src/components/layout/` | Navbar, footer, page shell | landing |
| `src/components/motion/` | Smooth scroll, crane animation | landing |
| `src/pages/Home.tsx` + home sections | Home page, letter form UI | landing |
| `src/pages/About.tsx`, `HighlightUpload.tsx` | About page, club map, team, photo upload page | about |
| `api/` | Vercel functions: club sync and team sync (run on request, no schedule), weekly highlight and photo upload (unused), club of the week is not here (see below) | about |
| `api/letter-upload.ts`, `api/flagged-letters.ts` | Letter photo/PDF upload; counts-only review alert endpoint | data |
| `api/review.ts`, `src/pages/Review.tsx` | `/review`: private passcode-gated letter review queue (OK / Flag). Passcode in `REVIEW_PASSCODE`, signed cookie via `REVIEW_COOKIE_SECRET`, tables `nlmha_letter_reviews` and `nlmha_review_attempts` (DFM migration `20261107000000`). Unlinked, noindex, not in the sitemap. Flags write a row (no email sender on the site) | data |
| `scripts/` | Manual club sync, CSV parser test | about |
| `vercel.json` | Headers and SPA rewrite. No cron schedules since Nov 30, 2026 | about |
| `src/lib/supabase.ts` | Browser Supabase client (null when env is missing) | data |
| `src/lib/letters.ts` | `submitLetter`, `uploadLetter`, `RECIPIENTS`, `LIMITS`, `UPLOAD`, `validateLetter`, `validateUpload` | data |
| `src/pages/Write.tsx`, `src/sections/WriteLetter.tsx` | `/write`, the letter form on its own page (QR target; `SiteLayout` shows only the logo there). `?q=<category>-<n>` preselects a question, `?club=` prefills the club. "Who is this letter for?" picker defaults to `legislators` (letters go to Senator Lena Gonzalez's office) | data |
| `src/sections/QuickPick.tsx` | Home `#write`: one question per category, each linking to `/write?q=...` | landing |
| `src/sections/GuidedAnswers.tsx` | Typed-letter flow: pick one guiding question, the answer box opens straight away (path "self"), "Stuck? Help me write it" swaps to the draft steps; answers of at least four sentences (no maximum), optional extra answers | data |
| `src/lib/answers.ts`, `src/lib/draft.ts` | `countSentences`, `buildContent` (the stored text format), `validateAnswers`; `generateDraft` (fixed templates, no network). `node scripts/answers.test.mjs` | data |
| `src/content/guided.ts` | Guiding questions (verbatim from Tanvi's "Letters Guiding Qs" doc), "Help me write it" options and feelings, form text | data |
| `src/pages/Guide.tsx` | `/guide`, the letter-writing guide (copy in `guidePage`, `src/content/copy.ts`) | data |
| `src/lib/safeguarding.ts` | `RISK_PHRASES`, `riskTerms()`, `SUPPORT` (988, Crisis Text Line, Kids Helpline and Lifeline for Australia, findahelpline) | data |
| `src/lib/image.ts` | `prepareImage()`: client-side downscale + EXIF/GPS strip | data |
| `src/lib/analytics.ts` | PostHog init, `pageview()`, typed `track()`, `<Analytics/>` (Vercel) | data |
| `src/lib/useAllianceStats.ts` | Live student and club counts from `nlmha_stats_public`; state and country counts from `public/reach.json` (a place counts once it has a club or a director, same as the reach map). Hidden when unavailable; no fallback numbers | data |
| `src/content/copy.ts` | All home page copy | data |
| `supabase/README.md` | Pointer to the SQL in the DFM repo | docs |

## Where to edit content

- **Home page words:** `src/content/copy.ts`. Never hardcode counts or invent facts; unconfirmed claims are listed in `site/docs/facts-to-confirm.md` in the private lmha-ops repo. Nothing placeholder may render: empty live data gets an honest empty state.
- **Team bios and photos:** `src/content/team.ts` and `src/assets/team/`.
- **External links** (club sign-up form, DFM, Instagram): `src/content/links.ts`. The sign-up button stays disabled until `CLUB_SIGNUP_FORM_URL` is set.
- **Club list:** the club sign-up form's response sheet. Nothing runs on a schedule since Nov 30, 2026 (the sheet is private, so its export link returned 401). A maintainer runs the sync on request (`site/docs/club-data.md` in the private lmha-ops repo).
- **Club of the week:** the hard-coded list in `src/content/clubOfTheWeek.ts` (52 clubs, one per week, repeats after a year). Edit the file and open a PR.
- **Executives, directors, coordinators:** the directors sheet (`PEOPLE_SHEET_CSV_URL`) and coordinators sheet (`COORDINATORS_SHEET_CSV_URL`), synced on request, not on a schedule (lmha-ops site/docs/team-data.md). Directors show name, school, region and photo, never grade; coordinators never show photos. Co-founders and fixed executives (listed before sheet executives, de-duped by name) stay in `src/content/team.ts`. With no rows, directors and coordinators show an onboarding note and executives show only the fixed ones.

## Data contract

Defined in the DFM repo, `supabase/migrations/` (see its `supabase/README.md`): `20261004000000_editions_security_nlmha.sql` section D3 for letters, `20261020000000_ilmha_uploads_safeguarding.sql` for uploads and safeguarding. **Both are applied live** (trigger, review-queue view, `nlmha-letter-uploads` bucket), so `/api/letter-upload` works.

| Object | Browser (anon key) | Server (service role) |
|---|---|---|
| `nlmha_clubs` | no access | club sync upserts by `sheet_key`, marks missing rows `active = false` |
| `nlmha_clubs_public` (view) | select: `id, name, school, city, state, lat, lng, member_count` of active clubs | |
| `nlmha_highlights` | no access | weekly cron inserts one row per `week_of`; upload API checks `upload_token` + `token_expires_at` |
| `nlmha_highlight_current` (view) | select: `club_id, name, school, city, state, photo_path, week_of` for the latest week | |
| `nlmha_letters` | insert only (`author_name`, `club_name`, `recipient`, `content`); no read/update/delete. Cannot set `status`, `file_path`, `risk_flag`, `risk_terms`, `reviewed_at` | reads letters for review; `/api/letter-upload` inserts uploads with `file_path`; reviewers set `reviewed_at` |
| `nlmha_letters_review_queue` (view) | no access | unreviewed letters, flagged first, then newest |
| bucket `nlmha-letter-uploads` | private: no read/list/write | `/api/letter-upload` stores `<YYYY-MM-DD>/<uuid>.<ext>` |
| bucket `nlmha-club-photos` | public read by URL; no list/write | uploads |

Letter rules (enforced in both `letters.ts` and the database): name optional (blank is stored as `Anonymous`), name and club at most 100 chars, club required, `recipient` one of `society | school_board | legislators | community | other`, content 50 to 5000 chars. A trigger caps inserts at 200 per hour across the whole site; the client shows a friendly message when it trips.

Typed letters from the guided form keep the same insert shape. `content` is `Question: <question>`, then `Path: <I wrote it myself | Help me write it>`, a blank line and the answer; each extra answer follows as a blank line, `Question: ...`, a blank line and its answer (`buildContent` in `src/lib/answers.ts`). Each answer is at most four sentences (`MAX_SENTENCES`, checked in the form; the database only sees the 50 to 5000 character rule). No new columns. Review tooling can split on the `Question:` lines. The question text must never contain a phrase from `RISK_PHRASES`, or every letter that picks it would flag (`scripts/answers.test.mjs` checks).

Uploads: students can send a photo (JPEG/PNG/WebP, shrunk and EXIF/GPS-stripped in the browser) or a PDF instead of typing. `uploadLetter()` POSTs the raw bytes to `/api/letter-upload` with `x-author`, `x-club`, `x-recipient` headers (URI-encoded). The function checks the same limits, caps files at 4 MB, sniffs the bytes, stores the file in the private `nlmha-letter-uploads` bucket and inserts a row whose `content` is a fixed placeholder and `file_path` points at the file (the stored object is removed if the insert fails). It never logs names, clubs or file contents.

Safeguarding (lmha-ops site/docs/safeguarding.md): a before-insert trigger (`nlmha_letters_safeguard`) scans `content` for the phrases in `RISK_PHRASES` (`src/lib/safeguarding.ts`; the SQL copy must match, `node scripts/safeguarding.test.mjs` checks it). A hit fills `risk_terms`, sets `risk_flag` and `status = 'flagged'`; uploads are `status = 'needs_transcription'` unless flagged. It over-flags on purpose. Flagged letters show first in `nlmha_letters_review_queue`. There are no email alerts: `GET /api/flagged-letters?since=<ISO>` with `Authorization: Bearer <ALERT_SECRET>` returns counts only (`flagged`, `needs_transcription`, `latest`) for a private alert job; it is not a Vercel cron.

The views run with their owner's rights and bypass RLS on purpose (same pattern as DFM's `society_letters_public_test`). If you change a view, make sure no token or internal column leaks.

## Analytics

`initAnalytics()` runs once in `main.tsx`; `pageview()` on every route change; `<Analytics/>` mounts Vercel Analytics and Speed Insights. All PostHog calls are no-ops without `VITE_POSTHOG_KEY`. Session replay masks every input. Add `data-private` to any element that displays letter text. Never put letter text, names or club names in `track()` props. Add new events to the `Events` type in `analytics.ts`. Guided form events: `chose_question` (category id and question position only), `chose_path`, `generated_draft` (counts only).

## Commands

```sh
npm run dev       # local site, http://localhost:5173
npm run build     # typecheck + production build
npm run lint      # oxlint
npm run preview   # serve the built site
```

`vercel dev` runs the `api/` functions locally if you need them (needs server env vars).

## Deploy

Vercel, from `main`. Every push gets a preview URL: check it (home, /about, the letter form) before promoting to production. Set env vars in the Vercel dashboard for Preview and Production separately. Server-only variables must not start with `VITE_`, or they get bundled into the browser.

## Working in parallel

Several agents may share this checkout. Commit only the paths you changed (`git add <paths>`), never `git add -A`, and don't stash, reset or switch branches. If `.git/index.lock` exists, wait and retry.
