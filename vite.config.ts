import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { pages } from './src/content/pages.ts'
import { DEFAULT_SITE_URL } from './src/content/site.ts'

// Public, indexable routes. Never add /orgs, /highlight/* or other team routes.
const publicRoutes = Object.entries(pages).filter(([, m]) => !m.noindex).map(([r]) => r)

/** One domain constant: fills %SITE_URL% in index.html and writes robots.txt + sitemap.xml at build. */
function siteUrl(origin: string): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', origin),
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /orgs\nDisallow: /team\nDisallow: /highlight/\nDisallow: /write-meta-settlement\n\nSitemap: ${origin}/sitemap.xml\n`,
      })
      const urls = publicRoutes.map((r) => `  <url><loc>${origin}${r}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

/**
 * After build: one index.html per public route with its own title/description/canonical in the raw HTML (crawlers that skip JS),
 * plus 404.html (no canonical, noindex) which Vercel serves with status 404 for unknown paths.
 */
function perRouteHtml(origin: string): Plugin {
  let out = 'dist'
  return {
    name: 'per-route-html',
    apply: 'build',
    configResolved: (c) => { out = c.build.outDir },
    closeBundle() {
      const base = readFileSync(join(out, 'index.html'), 'utf8')
      const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      for (const [route, m] of Object.entries(pages)) {
        if (route === '/') continue
        const url = origin + route
        let html = base
          .replace(/<title>.*?<\/title>/, `<title>${esc(m.title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(m.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(m.title)}`)
          .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(m.description)}`)
          .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(m.title)}`)
          .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(m.description)}`)
          .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
          .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
        if (m.noindex) html = html.replace(/<link rel="canonical"[^>]*>\n?/, '').replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>')
        mkdirSync(join(out, route), { recursive: true })
        writeFileSync(join(out, route, 'index.html'), html)
      }
      writeFileSync(
        join(out, '404.html'),
        base.replace(/<link rel="canonical"[^>]*>\n?/, '').replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>'),
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const origin = (loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '')
  // Drafts (e.g. partners with no written OK) show on dev and Vercel previews only. Fails closed: any other build
  // (production, a local `npm run build`, a missing VERCEL_ENV) hides them.
  const showDrafts = mode === 'development' || process.env.VERCEL_ENV === 'preview'
  // Partner logos (public/partner-logos) ship only with drafts: no partner has a written OK yet (AGENTS.md).
  let out = 'dist'
  const dropDraftFiles: Plugin = {
    name: 'drop-draft-files',
    apply: 'build',
    configResolved: (c) => { out = c.build.outDir },
    closeBundle() { if (!showDrafts) rmSync(join(out, 'partner-logos'), { recursive: true, force: true }) },
  }
  return { plugins: [react(), siteUrl(origin), perRouteHtml(origin), dropDraftFiles], define: { __SHOW_DRAFTS__: JSON.stringify(showDrafts) } }
})
