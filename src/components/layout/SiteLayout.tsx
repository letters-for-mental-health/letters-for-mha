import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import logo from '../../assets/brand/dfm_logo_main.png';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { scrollToId, scrollToTop, startSmoothScroll } from '../motion/smooth';
import { pageview } from '../../lib/analytics';
import { Seo } from '../Seo';
import { CampaignBanner } from './CampaignBanner';
import { Wave1Banner } from './Wave1Banner';
import { HelplineBanner } from './HelplineBanner';

/** Shell for every route: navbar, page, footer. Handles smooth scroll and /#section links. */
export function SiteLayout() {
  const { pathname, hash } = useLocation();

  useEffect(startSmoothScroll, []);
  useEffect(() => pageview(), [pathname, hash]);

  useEffect(() => {
    if (!hash) {
      scrollToTop();
      return;
    }
    // Lazy pages mount a moment later, so keep looking for the target for up to ~2s.
    const id = decodeURIComponent(hash.slice(1));
    let raf = 0;
    const started = performance.now();
    const tryScroll = () => {
      if (scrollToId(id)) return;
      if (performance.now() - started < 2000) raf = requestAnimationFrame(tryScroll);
    };
    raf = requestAnimationFrame(tryScroll);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  // /write is where QR codes land: logo only, no menu or footer to pull people away from the form.
  const focused = ['/write', '/write-meta-settlement'].includes(pathname.replace(/\/$/, ''));
  // /privacy and /safety carry their own fuller crisis box (with the not-monitored note), so no second banner there.
  const noHelplineBanner = ['/helplines', '/privacy', '/safety'].includes(pathname.replace(/\/$/, ''));

  return (
    <div className="flex min-h-screen flex-col">
      <Seo />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-cream">
        Skip to content
      </a>
      {focused ? (
        <header className="mx-auto w-full max-w-[40rem] px-4 pt-5 sm:px-8">
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-2.5">
            <img src={logo} alt="" width={32} height={31} className="h-8 w-8" />
            <span className="font-comfortaa text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.14em] text-ink-muted">International Letters for Mental Health Alliance</span>
          </Link>
        </header>
      ) : (
        <Navbar />
      )}
      {!focused && <Wave1Banner />}
      {__SHOW_DRAFTS__ && !focused && <CampaignBanner />}
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      {!focused && !noHelplineBanner && <HelplineBanner />}
      {!focused && <Footer />}
    </div>
  );
}
