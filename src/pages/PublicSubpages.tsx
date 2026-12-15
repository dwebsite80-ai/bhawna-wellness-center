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
      <SeoHead
        title="About Bhawna Wellness Center – Saharsa, Bihar"
        description="Meet our coaches and explore Bhawna Wellness Center's mission, vision, and 80% Nutrition + 20% Exercise lifestyle philosophy in Saharsa."
      />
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
      <SeoHead
        title="Wellness Services in Saharsa – Bhawna Wellness Center"
        description="Weight loss, weight gain, weight management, fitness guidance, BMI & BP wellness checkup, healthy breakfast, and American Tea in Saharsa."
      />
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
      <SeoHead
        title="Wellness Programs in Saharsa – Bhawna Wellness Center"
        description="Structured Weight Loss, Weight Gain, Fitness & Active Lifestyle, and Healthy Nutrition programs at Bhawna Wellness Center, Saharsa."
      />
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
      <SeoHead
        title="Health & Fitness Calculators – BMI, BMR, Calories & Water Intake"
        description="Free browser-based BMI, Mifflin-St Jeor BMR, daily calories, healthy weight range, protein, water intake, and body fat calculators."
      />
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
      <SeoHead
        title="Personalized Wellness Assessment – Bhawna Wellness Center"
        description="Complete a quick 6-step lifestyle and nutrition assessment with instant general wellness guidance."
      />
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
      <SeoHead
        title="Healthy Breakfast & American Tea in Saharsa – Bhawna Wellness Center"
        description="Visit Shivpuri Dhala, Saharsa during morning (6:30 AM – 9:00 AM) and evening (4:00 PM – 7:00 PM) sessions for Healthy Breakfast shakes and American Tea."
      />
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
      <SeoHead
        title="Nutrition Products & Trial Packs – Bhawna Wellness Center Saharsa"
        description="Explore authentic nutrition club offerings, American Tea, Healthy Breakfast shakes, and our ₹899 Wellness Trial Pack in Saharsa."
      />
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
      <SeoHead
        title="Photo Gallery – Bhawna Wellness Center Saharsa"
        description="View authentic photos of Bhawna Wellness Center's community sessions, consultation desk, team coaches, and beverage station in Saharsa."
      />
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
      <SeoHead
        title="Wellness Blog – Nutrition & Healthy Habits | Bhawna Wellness Center"
        description="Read practical, evidence-based articles on balanced nutrition, BMI awareness, and daily healthy habits."
      />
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
      <SeoHead
        title="Book Wellness Consultation in Saharsa – Bhawna Wellness Center"
        description="Schedule your wellness consultation or send a pre-filled WhatsApp enquiry to Bhawna Wellness Center, Shivpuri Dhala, Saharsa."
      />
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
      <SeoHead
        title="Contact Us & Directions – Bhawna Wellness Center, Shivpuri Dhala, Saharsa"
        description="Address: Shivpuri Dhala, Saharsa, Bihar 852201. Call +91 8084630340 or +91 9955177407. Open 6:30 AM – 9:00 AM and 4:00 PM – 7:00 PM."
      />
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
      <SeoHead
        title="Frequently Asked Questions – Bhawna Wellness Center Saharsa"
        description="Find answers about session timings, wellness checkups, weight management guidance, and booking at Bhawna Wellness Center."
      />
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
