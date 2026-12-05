import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { WellnessProvider } from './context/WellnessContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingContact } from './components/FloatingContact';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  AssessmentPage,
  BlogPage,
  BookPage,
  BreakfastTeaPage,
  ContactPage,
  FaqPage,
  GalleryPage,
  ProductsPage,
  ProgramsPage,
  ServicesPage,
  ToolsPage,
} from './pages/PublicSubpages';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BlogPostDetailPage } from './pages/BlogPostDetailPage';
import {
  HealthDisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/LegalPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WellnessProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-white text-[#172B25]">
            <Header />
            <main className="flex-1">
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
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
            <FloatingContact />
          </div>
        </BrowserRouter>
      </WellnessProvider>
    </MotionConfig>
  );
}
