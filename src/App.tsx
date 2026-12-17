import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { WellnessProvider, useWellness } from './context/WellnessContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingContact } from './components/FloatingContact';
import { AnalyticsConsentBanner } from './components/AnalyticsConsentBanner';
import { HomePage } from './pages/HomePage';
import { resolvePageSeo } from './utils/seo';
import { syncGa4Runtime, trackPageView } from './utils/analytics';

const AboutPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.AboutPage })),
);
const ServicesPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.ServicesPage })),
);
const ProgramsPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.ProgramsPage })),
);
const ToolsPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.ToolsPage })),
);
const AssessmentPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.AssessmentPage })),
);
const BreakfastTeaPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.BreakfastTeaPage })),
);
const ProductsPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.ProductsPage })),
);
const GalleryPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.GalleryPage })),
);
const BlogPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.BlogPage })),
);
const BookPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.BookPage })),
);
const ContactPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.ContactPage })),
);
const FaqPage = lazy(() =>
  import('./pages/PublicSubpages').then((m) => ({ default: m.FaqPage })),
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const BlogPostDetailPage = lazy(() =>
  import('./pages/BlogPostDetailPage').then((m) => ({ default: m.BlogPostDetailPage })),
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage })),
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsPage })),
);
const HealthDisclaimerPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.HealthDisclaimerPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteSuspenseFallback() {
  return (
    <div className="min-h-[45vh] flex items-center justify-center px-4 py-16">
      <div className="flex items-center gap-3 text-sm font-ui text-[#52665D]">
        <span className="w-4 h-4 rounded-full border-2 border-[#008C76] border-t-transparent animate-spin" />
        <span>Loading page...</span>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AnalyticsRouteTracker() {
  const { pathname } = useLocation();
  const { lang, siteData } = useWellness();

  useEffect(() => {
    syncGa4Runtime(siteData.seo, pathname);
    const resolved = resolvePageSeo({
      pathname,
      lang,
      siteData,
      requestOrigin: window.location.origin,
    });
    if (resolved.isKnownRoute && !resolved.isAdmin) {
      trackPageView(pathname, resolved.title, lang);
    }
  }, [pathname, lang, siteData]);

  useEffect(() => {
    const onConsentUpdate = () => {
      syncGa4Runtime(siteData.seo, pathname);
      const resolved = resolvePageSeo({
        pathname,
        lang,
        siteData,
        requestOrigin: window.location.origin,
      });
      if (resolved.isKnownRoute && !resolved.isAdmin) {
        trackPageView(pathname, resolved.title, lang);
      }
    };
    window.addEventListener('bwc:analytics-consent-updated', onConsentUpdate);
    return () => window.removeEventListener('bwc:analytics-consent-updated', onConsentUpdate);
  }, [pathname, lang, siteData]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WellnessProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AnalyticsRouteTracker />
          <div className="min-h-screen flex flex-col bg-white text-[#172B25]">
            <Header />
            <main className="flex-1">
              <Suspense fallback={<RouteSuspenseFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/services/:slug" element={<ServiceDetailPage />} />
                  <Route path="/programs" element={<ProgramsPage />} />
                  <Route path="/tools" element={<ToolsPage />} />
                  <Route path="/assessment" element={<AssessmentPage />} />
                  <Route path="/breakfast-tea" element={<BreakfastTeaPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/:slug" element={<BlogPostDetailPage />} />
                  <Route path="/book" element={<BookPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/health-disclaimer" element={<HealthDisclaimerPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <FloatingContact />
            <AnalyticsConsentBanner />
          </div>
        </BrowserRouter>
      </WellnessProvider>
    </MotionConfig>
  );
}
