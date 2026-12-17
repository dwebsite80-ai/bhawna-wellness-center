import React, { Suspense, lazy } from 'react';
import { SeoHead } from '../components/SeoHead';
import { HeroSection } from '../components/HeroSection';
import { FocusAreasStrip } from '../components/FocusAreasStrip';
import { ServicesSection } from '../components/ServicesSection';
import { AboutSection } from '../components/AboutSection';
import { ProgramsSection } from '../components/ProgramsSection';
import { BreakfastTeaSection } from '../components/BreakfastTeaSection';
import { ProductsSection } from '../components/ProductsSection';
import { TransformationsReviewsSection } from '../components/TransformationsReviewsSection';
import { JourneyProcessSection } from '../components/JourneyProcessSection';
import { GallerySection } from '../components/GallerySection';
import { BlogSection } from '../components/BlogSection';
import { FaqSection } from '../components/FaqSection';
import { ContactSection } from '../components/ContactSection';
import { FinalCtaSection } from '../components/FinalCtaSection';

const HealthToolsWidget = lazy(() =>
  import('../components/HealthToolsWidget').then((m) => ({ default: m.HealthToolsWidget })),
);
const WellnessAssessmentWidget = lazy(() =>
  import('../components/WellnessAssessmentWidget').then((m) => ({
    default: m.WellnessAssessmentWidget,
  })),
);

function SectionSkeleton({ minHeightClass = 'min-h-[360px]' }: { minHeightClass?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`${minHeightClass} bg-[#F9FCFA] border-b border-[#103D32]/10`}
    />
  );
}

export function HomePage() {
  return (
    <>
      <SeoHead />
      <HeroSection />
      <FocusAreasStrip />
      <ServicesSection />
      <AboutSection compact />
      <ProgramsSection />
      <Suspense fallback={<SectionSkeleton minHeightClass="min-h-[420px]" />}>
        <HealthToolsWidget />
      </Suspense>
      <Suspense fallback={<SectionSkeleton minHeightClass="min-h-[360px]" />}>
        <WellnessAssessmentWidget />
      </Suspense>
      <BreakfastTeaSection />
      <ProductsSection />
      <TransformationsReviewsSection />
      <JourneyProcessSection />
      <GallerySection maxItems={6} />
      <BlogSection />
      <FaqSection />
      <ContactSection />
      <FinalCtaSection />
    </>
  );
}
