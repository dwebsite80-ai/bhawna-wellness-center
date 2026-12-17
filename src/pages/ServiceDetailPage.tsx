import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SeoHead } from '../components/SeoHead';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { SafeImage } from '../components/SafeImage';
import { BookingFormWidget } from '../components/BookingFormWidget';
import { buildServiceEnquiryUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, siteData } = useWellness();
  const { services, settings } = siteData;

  const service = services.find((s) => s.slug === slug);

  useEffect(() => {
    if (!service) return;
    trackAnalyticsEvent(
      'service_viewed',
      {
        service_slug: service.slug,
        service_name: service.titleEn,
        language: lang,
      },
      { dedupeKey: `service_viewed:${service.slug}` },
    );
  }, [service?.slug, service?.titleEn, lang]);

  if (!service) {
    return (
      <>
        <SeoHead noindex />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display font-bold text-3xl text-[#103D32]">
            {lang === 'hi' ? 'सेवा उपलब्ध नहीं है' : 'Service Not Found'}
          </h1>
          <Link
            to="/services"
            className="inline-block px-5 py-3 rounded-xl bg-[#008C76] text-white btn-type text-sm"
          >
            {t.nav.allServices}
          </Link>
        </div>
      </>
    );
  }

  const title = lang === 'hi' ? service.titleHi : service.titleEn;
  const fullDesc = lang === 'hi' ? service.fullDescHi : service.fullDescEn;
  const objectives = lang === 'hi' ? service.objectivesHi : service.objectivesEn;
  const suitable = lang === 'hi' ? service.suitableForHi : service.suitableForEn;

  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={title}
        subtitle={lang === 'hi' ? service.shortDescHi : service.shortDescEn}
        breadcrumbLabel={title}
        parentBreadcrumb={{ label: t.nav.services, to: '/services' }}
      />

      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#103D32]/10 aspect-[4/3]">
              <SafeImage
                src={service.image}
                alt={
                  lang === 'hi'
                    ? `${title} – भावना वेलनेस सेंटर, सहरसा`
                    : `${title} – Bhawna Wellness Center Saharsa`
                }
                objectPosition="center top"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#103D32] mb-3">
                  {lang === 'hi' ? 'सेवा का विवरण' : 'Overview & Guidance'}
                </h2>
                <p className="text-base text-[#52665D] leading-relaxed">{fullDesc}</p>
              </div>

              <div>
                <h3 className="font-display font-bold text-lg text-[#103D32] mb-3">
                  {lang === 'hi' ? 'मुख्य उद्देश्य' : 'General Objectives'}
                </h3>
                <ul className="space-y-2.5">
                  {objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2.5 text-sm text-[#172B25]">
                      <CheckCircle2 className="w-4 h-4 text-[#65B946] mt-0.5 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-sm text-[#52665D] p-4 rounded-xl bg-[#F0F8F3]">
                <strong className="text-[#103D32]">
                  {lang === 'hi' ? 'उपयुक्त: ' : 'Suitable For: '}
                </strong>
                {suitable}
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href={buildServiceEnquiryUrl(service.titleEn, settings.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('whatsapp_click', {
                      location: 'service_detail',
                      service_slug: service.slug,
                    })
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>{t.actions.enquireWhatsApp}</span>
                </a>
                <Link
                  to="/services"
                  className="px-5 py-3.5 rounded-xl border border-[#103D32]/20 text-sm font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3]"
                >
                  {t.nav.allServices}
                </Link>
              </div>
            </div>
          </div>

          {service.faqs.length > 0 && (
            <div className="max-w-3xl space-y-4">
              <h3 className="font-display font-bold text-2xl text-[#103D32]">
                {lang === 'hi' ? 'इस सेवा से जुड़े प्रश्न' : 'Service FAQs'}
              </h3>
              <div className="space-y-3">
                {service.faqs.map((faq) => (
                  <div
                    key={faq.qEn}
                    className="p-5 rounded-2xl bg-[#F9FCFA] border border-[#103D32]/10"
                  >
                    <p className="font-display font-bold text-base text-[#103D32] mb-1.5">
                      {lang === 'hi' ? faq.qHi : faq.qEn}
                    </p>
                    <p className="text-sm text-[#52665D]">
                      {lang === 'hi' ? faq.aHi : faq.aEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-8 border-t border-[#103D32]/10">
            <BookingFormWidget defaultService={service.titleEn} />
          </div>
        </div>
      </section>
    </>
  );
}
