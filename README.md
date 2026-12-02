# International Letters for Mental Health Alliance

Website for LMHA, a Dear Future Me initiative. Student clubs write letters about mental health to school boards, local leaders and legislators, and we send them together.

Vite + React 19 + TypeScript + Tailwind 3, deployed on Vercel. Data lives in the Dear Future Me Supabase project (tables prefixed `nlmha_`).

```sh
npm install
cp .env.example .env.local   # fill in; the site runs without it, the letter form just shows an error
npm run dev
npm run build
```

Editing words, links or team info? See "Where to edit content" in [AGENTS.md](AGENTS.md).

## License

All rights reserved. The code is public to read, not to reuse: see [LICENSE](LICENSE). Security reports: [SECURITY.md](SECURITY.md).
