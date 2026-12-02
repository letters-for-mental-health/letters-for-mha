import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/layout/SiteLayout';
import Home from './pages/Home';
import { countries } from './content/countries';
import { visiblePartners } from './content/partners';

const About = lazy(() => import('./pages/About'));
const HighlightUpload = lazy(() => import('./pages/HighlightUpload'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Guide = lazy(() => import('./pages/Guide'));
const Write = lazy(() => import('./pages/Write'));
const Safety = lazy(() => import('./pages/Safety'));
const Review = lazy(() => import('./pages/Review'));
const Helplines = lazy(() => import('./pages/Helplines'));
// Draft pages: the flag is a build constant, so production never emits these chunks.
const Campaigns = __SHOW_DRAFTS__ ? lazy(() => import('./pages/Campaigns')) : () => null;
const CampaignPage = __SHOW_DRAFTS__ ? lazy(() => import('./pages/Campaign')) : () => null;
const Qpr = __SHOW_DRAFTS__ ? lazy(() => import('./pages/Qpr')) : () => null;
const Partners = lazy(() => import('./pages/Partners'));
// Hidden route (noindex, not linked, not in the sitemap) so Tanvi can review it live. It names no partner until BC2M gives a written OK.
const WriteMetaSettlement = lazy(() => import('./pages/WriteMetaSettlement'));
const NotFound = lazy(() => import('./pages/NotFound'));
const CountryPage = lazy(() => import('./pages/CountryPage'));

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Routes>
        <Route path="review" element={<Review />} />
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="guide" element={<Guide />} />
          <Route path="write" element={<Write />} />
          <Route path="safety" element={<Safety />} />
          <Route path="helplines" element={<Helplines />} />
          <Route path="write-meta-settlement" element={<WriteMetaSettlement />} />
          {(__SHOW_DRAFTS__ || visiblePartners.length > 0) && <Route path="partners" element={<Partners />} />}
          <Route path="highlight/:token" element={<HighlightUpload />} />
          {Object.entries(countries).map(([slug, c]) => (
            <Route key={slug} path={slug} element={<CountryPage slug={slug} country={c} />} />
          ))}
          {/* Revived parked features (S3, Nov 23): preview-only until Nik says go. Remove the __SHOW_DRAFTS__ guard to publish. */}
          {__SHOW_DRAFTS__ && (
            <>
              <Route path="campaigns" element={<Campaigns />} />
              <Route path="campaign/:number" element={<CampaignPage />} />
              <Route path="qpr" element={<Qpr />} />
            </>
          )}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
