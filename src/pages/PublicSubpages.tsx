import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { AboutSection } from '../components/AboutSection';
import { ServicesSection } from '../components/ServicesSection';
import { ProgramsSection } from '../components/ProgramsSection';
import { HealthToolsWidget } from '../components/HealthToolsWidget';
import { WellnessAssessmentWidget } from '../components/WellnessAssessmentWidget';
import { BreakfastTeaSection } from '../components/BreakfastTeaSection';
import { ProductsSection } from '../components/ProductsSection';
import { GallerySection } from '../components/GallerySection';
import { BlogSection } from '../components/BlogSection';
import { BookingFormWidget } from '../components/BookingFormWidget';
import { ContactSection } from '../components/ContactSection';
import { FaqSection } from '../components/FaqSection';
import { FinalCtaSection } from '../components/FinalCtaSection';
import { useWellness } from '../context/WellnessContext';

export function AboutPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.aboutHeading}
        subtitle={t.sections.aboutSub}
        breadcrumbLabel={t.nav.about}
      />
      <AboutSection />
      <FinalCtaSection />
    </>
  );
}

export function ServicesPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.servicesHeading}
        subtitle={t.sections.servicesSub}
        breadcrumbLabel={t.nav.services}
      />
      <ServicesSection showAll />
      <FinalCtaSection />
    </>
  );
}

export function ProgramsPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.programsHeading}
        subtitle={t.sections.programsSub}
        breadcrumbLabel={t.nav.programs}
      />
      <ProgramsSection />
      <FinalCtaSection />
    </>
  );
}

export function ToolsPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.toolsHeading}
        subtitle={t.sections.toolsSub}
        breadcrumbLabel={t.nav.tools}
      />
      <HealthToolsWidget />
      <FinalCtaSection />
    </>
  );
}

export function AssessmentPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.assessmentHeading}
        subtitle={t.sections.assessmentSub}
        breadcrumbLabel={t.nav.assessment}
      />
      <WellnessAssessmentWidget />
    </>
  );
}

export function BreakfastTeaPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.breakfastHeading}
        subtitle={t.sections.breakfastSub}
        breadcrumbLabel={t.nav.breakfastTea}
      />
      <BreakfastTeaSection />
      <FinalCtaSection />
    </>
  );
}

export function ProductsPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.productsHeading}
        subtitle={t.sections.productsSub}
        breadcrumbLabel={t.nav.products}
      />
      <ProductsSection showFilters />
      <FinalCtaSection />
    </>
  );
}

export function GalleryPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.galleryHeading}
        subtitle={t.sections.gallerySub}
        breadcrumbLabel={t.nav.gallery}
      />
      <GallerySection />
      <FinalCtaSection />
    </>
  );
}

export function BlogPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.blogHeading}
        subtitle={t.sections.blogSub}
        breadcrumbLabel={t.nav.blog}
      />
      <BlogSection showFilters />
      <FinalCtaSection />
    </>
  );
}

export function BookPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.booking.title}
        subtitle={t.booking.subtitle}
        breadcrumbLabel={t.nav.bookConsultation}
      />
      <section className="py-14 bg-[#F9FCFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <BookingFormWidget />
        </div>
      </section>
    </>
  );
}

export function ContactPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.contactHeading}
        subtitle={t.sections.contactSub}
        breadcrumbLabel={t.nav.contact}
      />
      <ContactSection />
    </>
  );
}

export function FaqPage() {
  const { t } = useWellness();
  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={t.sections.faqHeading}
        subtitle={t.sections.faqSub}
        breadcrumbLabel={t.nav.faq}
      />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
