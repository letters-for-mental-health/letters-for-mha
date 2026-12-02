# Supabase SQL lives in the Dear Future Me repo

LMHA shares its Supabase project with Dear Future Me. All SQL (live migrations,
pending files, schema snapshot, naming rules) is in `supabase/` of `nikhilesh-s/dear-future-me`
(branch `supabase-organize` until merged). Start with its `supabase/README.md`.

Do not add SQL here and never run `supabase db push`. Nik applies SQL by hand.
`scripts/fixtures/ilmha_uploads_safeguarding.sql` is a test-only copy for `scripts/safeguarding.test.mjs`.
