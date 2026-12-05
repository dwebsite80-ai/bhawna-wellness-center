import React from 'react';
import { SeoHead } from '../components/SeoHead';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { useWellness } from '../context/WellnessContext';

export function PrivacyPolicyPage() {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  return (
    <>
      <SeoHead
        title="Privacy Policy – Bhawna Wellness Center Saharsa"
        description="Privacy policy explaining how Bhawna Wellness Center collects, uses, and protects visitor consultation details."
      />
      <PageHeaderBanner
        title={t.footer.privacy}
        subtitle={lang === 'hi' ? settings.hindiName : settings.businessName}
        breadcrumbLabel={t.footer.privacy}
      />
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6 text-sm sm:text-base leading-relaxed text-[#52665D]">
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              1. Information We Collect
            </h2>
            <p>
              When you voluntarily submit a consultation request or contact enquiry, we collect only
              your name, mobile number, preferred service, and optional message solely to coordinate
              your visit at {settings.address}.
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              2. Health Calculators & Assessment Privacy
            </h2>
            <p>
              Our interactive Health Calculators (BMI, BMR, Calories, Protein, Water, Body Fat) and
              the Wellness Assessment run locally in your browser. Calculator inputs are not stored
              on our servers by default.
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              3. Data Protection & Contact
            </h2>
            <p>
              We do not sell or share personal phone numbers with third-party marketers. To update or
              remove a submitted consultation request, call us at {settings.primaryPhone}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export function TermsPage() {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  return (
    <>
      <SeoHead
        title="Terms & Conditions – Bhawna Wellness Center Saharsa"
        description="Terms and conditions for using Bhawna Wellness Center website and consultation scheduling."
      />
      <PageHeaderBanner
        title={t.footer.terms}
        subtitle={lang === 'hi' ? settings.hindiName : settings.businessName}
        breadcrumbLabel={t.footer.terms}
      />
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6 text-sm sm:text-base leading-relaxed text-[#52665D]">
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              1. Independent Wellness Center
            </h2>
            <p>{settings.independentAssociateNoticeEn}</p>
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              2. Consultation Requests
            </h2>
            <p>
              Submitting the website form or WhatsApp message initiates a consultation request. Final
              session confirmation depends on morning (6:30 AM – 9:00 AM) and evening (4:00 PM –
              7:00 PM) center slot availability.
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              3. No Guaranteed Outcomes
            </h2>
            <p>
              Individual wellness, weight management, and fitness progress depend on personal
              consistency, balanced eating habits, activity levels, and individual physiology.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export function HealthDisclaimerPage() {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  return (
    <>
      <SeoHead
        title="Health Disclaimer – Bhawna Wellness Center Saharsa"
        description="Important health and wellness disclaimer regarding nutrition guidance, checkups, and calculators at Bhawna Wellness Center."
      />
      <PageHeaderBanner
        title={t.footer.disclaimer}
        subtitle={lang === 'hi' ? settings.hindiName : settings.businessName}
        breadcrumbLabel={t.footer.disclaimer}
      />
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6 text-sm sm:text-base leading-relaxed text-[#52665D]">
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              General Wellness Guidance Only
            </h2>
            <p>
              Information, healthy breakfast options, American Tea, nutrition guidance, and
              interactive calculators provided by Bhawna Wellness Center are intended strictly for
              general wellness education and lifestyle support. They do not constitute medical
              advice, diagnosis, treatment, or cure for any disease.
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-[#103D32] mb-2">
              Center Wellness Checkups
            </h2>
            <p>
              Center checkups (BMI, body fat percentage estimation, and blood pressure readings) are
              non-clinical wellness screenings used for lifestyle awareness and nutrition coaching.
              Always consult a licensed physician before making major dietary or exercise changes,
              especially if you are pregnant, nursing, under 18, or managing a medical condition.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
