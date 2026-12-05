import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { HeroSection } from '../components/HeroSection';
import { FocusAreasStrip } from '../components/FocusAreasStrip';
import { ServicesSection } from '../components/ServicesSection';
import { AboutSection } from '../components/AboutSection';
import { ProgramsSection } from '../components/ProgramsSection';
import { HealthToolsWidget } from '../components/HealthToolsWidget';
import { WellnessAssessmentWidget } from '../components/WellnessAssessmentWidget';
import { BreakfastTeaSection } from '../components/BreakfastTeaSection';
import { ProductsSection } from '../components/ProductsSection';
import { TransformationsReviewsSection } from '../components/TransformationsReviewsSection';
import { JourneyProcessSection } from '../components/JourneyProcessSection';
import { GallerySection } from '../components/GallerySection';
import { BlogSection } from '../components/BlogSection';
import { FaqSection } from '../components/FaqSection';
import { ContactSection } from '../components/ContactSection';
import { FinalCtaSection } from '../components/FinalCtaSection';

export function HomePage() {
  return (
    <>
      <SeoHead
        title="Bhawna Wellness Center Saharsa – Nutrition & Fitness"
        description="Discover personalized nutrition guidance, weight management, healthy breakfast, American Tea, BMI checkup, and fitness support at Bhawna Wellness Center, Saharsa."
      />
      <HeroSection />
      <FocusAreasStrip />
      <ServicesSection />
      <AboutSection compact />
      <ProgramsSection />
      <HealthToolsWidget />
      <WellnessAssessmentWidget />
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
