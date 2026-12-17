import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Clock, MapPin, Sparkles } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

export function BreakfastTeaSection() {
  const { lang, t, siteData } = useWellness();
  const { settings, offers } = siteData;

  const trialOffer = offers[0];
  const teaEnquiryUrl = buildWhatsAppUrl(
    'Hello Bhawna Wellness Center, I would like to visit for Healthy Breakfast & American Tea in Saharsa. Please share session details.',
    settings.whatsappNumber,
  );

  return (
    <section className="py-16 lg:py-22 bg-white border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Food & Beverage Imagery Composition */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-3xl overflow-hidden border border-[#103D32]/10 shadow-md aspect-[4/3] sm:col-span-2">
              <SafeImage
                src={settings.teaImage}
                alt={
                  lang === 'hi'
                    ? 'भावना वेलनेस सेंटर सहरसा में ताज़ी अमेरिकन टी और केंद्र समय विवरण'
                    : 'Fresh American Tea served at Bhawna Wellness Center Saharsa with center timings poster'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#103D32]/10 aspect-[4/3]">
              <SafeImage
                src={settings.breakfastImage}
                alt={
                  lang === 'hi'
                    ? 'भावना वेलनेस सेंटर सहरसा का स्वच्छ पेय तैयारी स्टेशन'
                    : 'Hygienic beverage preparation station with gloves and dispenser at Bhawna Wellness Center'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl bg-[#103D32] text-white p-5 flex flex-col justify-between">
              <Coffee className="w-7 h-7 text-[#B4DB65]" />
              <div>
                <p className="text-xs font-ui text-[#B4DB65] mb-1">
                  {lang === 'hi' ? 'ताज़ा और स्वच्छ तैयारी' : 'Hygienic Preparation'}
                </p>
                <p className="font-display font-bold text-lg leading-snug">
                  {lang === 'hi'
                    ? `सुबह (${settings.morningHours}) व शाम (${settings.eveningHours}) में ताज़ा सेवा`
                    : `Served fresh in Morning (${settings.morningHours}) & Evening (${settings.eveningHours})`}
                </p>
              </div>
            </div>
          </div>

          {/* Right Editorial Copy & Confirmed ₹899 Trial Highlight */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
                {lang === 'hi' ? 'हेल्दी ब्रेकफास्ट और अमेरिकन टी' : 'Healthy Breakfast & American Tea'}
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-3">
                {t.sections.breakfastHeading}
              </h2>
              <p className="text-base leading-relaxed text-[#52665D]">
                {t.sections.breakfastSub}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#F0F8F3] border border-[#103D32]/10">
                <h3 className="font-display font-bold text-base text-[#103D32] mb-1.5">
                  {lang === 'hi' ? 'हेल्दी ब्रेकफास्ट शेक' : 'Healthy Breakfast Shake'}
                </h3>
                <p className="text-sm text-[#52665D]">
                  {lang === 'hi'
                    ? 'संतुलित प्रोटीन और पोषक तत्वों से भरपूर स्वादिष्ट सुबह का भोजन विकल्प।'
                    : 'Portion-aware, nutrient-dense morning meal shake prepared fresh during club hours.'}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[#F0F8F3] border border-[#103D32]/10">
                <h3 className="font-display font-bold text-base text-[#103D32] mb-1.5">
                  {lang === 'hi' ? 'अमेरिकन टी (American Tea)' : 'Refreshing American Tea'}
                </h3>
                <p className="text-sm text-[#52665D]">
                  {lang === 'hi'
                    ? 'हल्का, ताज़गी भरा गुनगुना पेय जो दिन की ऊर्जावान शुरुआत में सहायक है।'
                    : 'Warm, light herbal beverage served as an energizing everyday refreshment alternative.'}
                </p>
              </div>
            </div>

            {trialOffer && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-[#103D32] to-[#075B60] text-white space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs font-ui text-[#B4DB65]">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {lang === 'hi' ? trialOffer.titleHi : trialOffer.titleEn}
                    </span>
                  </div>
                  <span className="font-display font-extrabold text-2xl text-[#B4DB65] tabular-nums">
                    {trialOffer.priceLabel}
                  </span>
                </div>
                <p className="text-sm text-white/90">
                  {lang === 'hi' ? trialOffer.subtitleHi : trialOffer.subtitleEn}
                </p>
                <ul className="space-y-1 text-xs text-white/80">
                  {(lang === 'hi' ? trialOffer.detailsHi : trialOffer.detailsEn).map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={teaEnquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'breakfast_tea' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-white" />
                <span>{t.actions.enquireWhatsApp}</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#103D32]/20 hover:bg-[#F0F8F3] text-[#103D32] btn-type text-sm transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#008C76]" />
                <span>{t.actions.visitCenter}</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs font-ui text-[#52665D]">
                <Clock className="w-3.5 h-3.5 text-[#008C76]" />
                {settings.morningHours} · {settings.eveningHours}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
