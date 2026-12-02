# Country route template

Each country page is one entry in `src/content/countries.ts`. Collect everything below from the partner first.

## Checklist to collect

| # | Item | Notes |
|---|------|-------|
| 1 | Logo file(s) | SVG or PNG on transparent background. Goes in `public/countries/<slug>/` |
| 2 | Brand colors | Primary, secondary, accent as 6-digit hex. The page checks contrast and falls back to LMHA green if too light |
| 3 | Intro | 2 to 3 sentences, no em dashes |
| 4 | "Why letters here" | One line (optional) |
| 5 | Partner credit | Exact organization name, website, wording they want ("In partnership with ...") |
| 6 | Director display name | First name + last initial only, written OK by the director |
| 7 | Local resources | Name, what it is, phone or website, and the OFFICIAL page where the number is confirmed. Unconfirmed = `verified: false` (never shown) |
| 8 | Consent | Written yes for any quote (`quote.consent: true`) and for any photo. No student names, emails or letter text on country pages |
| 9 | Reviewer | Name of the partner contact who reads the draft page and says "go live" in writing |

## Add a country in 3 steps

1. Put logo files in `public/countries/<slug>/` and add an entry to `countries` in `src/content/countries.ts` with `status: 'draft'`. `name` must match `public/reach.json`.
2. Run `npm run dev`, open `/<slug>`, send the partner the draft link (draft pages are noindex and not in the sitemap).
3. After the reviewer approves, set `status: 'live'` and merge. The route, SEO tags and sitemap line come from the entry.

Fallbacks: missing theme uses LMHA colors; no verified resource shows Find a Helpline; no partner, quote or "why" hides that block.
