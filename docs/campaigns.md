# Campaigns

Numbered campaigns (Campaign #1, #2, ...) show on the site in three places:

- a dismissible banner under the navbar for the newest live campaign (`src/components/layout/CampaignBanner.tsx`), hidden once dismissed for the browser session;
- `/campaigns`, a list of live campaigns (`src/pages/Campaigns.tsx`);
- `/campaign/:number`, one campaign with its purpose, counts, supporters and a call to action (`src/pages/Campaign.tsx`).

## Data contract

The outreach hub writes `public/campaigns.json`. The site fetches it at runtime (`src/lib/useCampaigns.ts`), like `reach.json`, so a new file shows without a code change.

```json
{
  "updated": "YYYY-MM-DD",
  "campaigns": [
    {
      "number": 1,
      "title": "",
      "purpose": "",
      "banner_text": "",
      "cta_url": "",
      "launched": "YYYY-MM-DD",
      "letters_written": 0,
      "supporter_count": 0,
      "supporters": [
        { "name": "", "type": "individual|club|school|director|legislator|assembly member|organization|other", "detail": "" }
      ]
    }
  ]
}
```

Parsing (`src/lib/campaigns.ts`, tested by `node scripts/campaigns.test.mjs`):

- A campaign needs a positive integer `number`, a non-empty `title` and a `launched` date; otherwise it is skipped. Duplicate numbers keep the first.
- **Live** = `launched` is today or earlier (the Pacific date for every visitor, so all time zones see it at once). The banner shows the live campaign with the latest `launched`, then the highest number.
- `letters_written` and `supporter_count` must be whole numbers 0 or above; anything else hides that stat. No number is ever filled in.
- `cta_url` must start with `https://`; anything else (including `javascript:`) is dropped and the button falls back to the site's letter form (`/#write`).
- Supporters need a `name`; an unknown `type` becomes `other`. All strings render as text, never HTML.
- A missing, empty or malformed file hides the banner and shows "No campaigns are live right now" on `/campaigns`.

## Privacy

Every supporter in `campaigns.json` is shown publicly by name, with its `detail`. The site does no filtering: whatever the hub exports is what visitors see. The hub must only export people and groups who agreed to be listed, and must never put minors' grades, emails or phone numbers in `detail`.

## Letter counts from the database (not live yet)

`supabase/migrations/20261026120000_nlmha_campaign_letters.sql` adds a nullable `nlmha_letters.campaign_number` and a counts-only view `nlmha_campaign_letter_counts (campaign_number, letters)`. It is not applied; Nik reviews and applies it by hand. Until then, and until the page is wired to it, `letters_written` comes from the JSON.

`public/sitemap.xml` is static and does not list campaign pages.
