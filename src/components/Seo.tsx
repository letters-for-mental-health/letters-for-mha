import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pages } from '../content/pages';
import { OG_IMAGE_ALT, OG_IMAGE_PATH } from '../content/site';
import { SITE_URL } from '../lib/site';

function upsert(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) document.head.appendChild((el = create()));
  el.setAttribute(attr, value);
}
const meta = (key: 'name' | 'property', name: string, content: string) =>
  upsert(`meta[${key}="${name}"]`, () => Object.assign(document.createElement('meta'), { [key]: name }) as HTMLElement, 'content', content);

/**
 * Updates the tags already in index.html on route change (imperative on purpose: React 19 would add a second <title>).
 * The static tags in index.html stay as the no-JS / link-preview fallback for the home page.
 */
export function Seo() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const page = pages[path];

  useEffect(() => {
    if (!page) {
      // Not in the list above (404 and team routes): drop the canonical left by the previous page so it never points at the wrong URL.
      document.head.querySelector('link[rel="canonical"]')?.remove();
      return;
    }
    if (page.noindex) meta('name', 'robots', 'noindex');
    else document.head.querySelector('meta[name="robots"]')?.remove();
    const url = SITE_URL + (path === '/' ? '/' : path);
    document.title = page.title;
    meta('name', 'description', page.description);
    if (page.noindex) document.head.querySelector('link[rel="canonical"]')?.remove();
    else upsert('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url);
    meta('property', 'og:title', page.title);
    meta('property', 'og:description', page.description);
    meta('property', 'og:url', url);
    meta('property', 'og:image', SITE_URL + OG_IMAGE_PATH);
    meta('property', 'og:image:alt', OG_IMAGE_ALT);
    meta('name', 'twitter:title', page.title);
    meta('name', 'twitter:description', page.description);
    meta('name', 'twitter:image', SITE_URL + OG_IMAGE_PATH);
  }, [page, path]);

  return null;
}
