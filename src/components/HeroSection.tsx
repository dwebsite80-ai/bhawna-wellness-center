import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Users,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

export function HeroSection() {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  const whatsappHeroUrl = buildWhatsAppUrl(
    'Hello Bhawna Wellness Center, I would like to start my wellness journey in Saharsa. Please share consultation timings.',
    settings.whatsappNumber,
  );

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#F0F8F3] via-white to-[#E6F4EC] pt-10 pb-14 lg:pt-14 lg:pb-20 border-b border-[#103D32]/10">
      {/* Subtle organic botanical SVG backdrop */}
      <svg
        className="pointer-events-none absolute -top-24 -right-24 w-[480px] h-[480px] text-[#008C76]/6"
        viewBox="0 0 400 400"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M240 20C320 60 380 150 360 250C340 340 240 390 140 360C50 330 10 230 50 130C90 40 170 -10 240 20Z" />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-ui font-medium text-[#075B60]">
              <span>{lang === 'hi' ? settings.taglineHi : settings.taglineEn}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'hi' ? 'शिवपुरी ढाला, सहरसा' : 'Shivpuri Dhala, Saharsa'}</span>
            </div>

            <h1 className="font-display font-extrabold text-[clamp(2.15rem,4vw,3.55rem)] leading-[1.1] tracking-tight text-[#103D32]">
              {lang === 'hi' ? settings.heroHeadlineHi : settings.heroHeadlineEn}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#52665D] max-w-xl">
              {lang === 'hi' ? settings.heroSubtextHi : settings.heroSubtextEn}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-[15px] shadow-md transition-colors whitespace-nowrap"
              >
                <span>{t.hero.startJourney}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#103D32]/20 bg-white hover:bg-[#F0F8F3] text-[#103D32] btn-type text-[15px] transition-colors whitespace-nowrap"
              >
                <span>{t.hero.exploreServices}</span>
              </Link>

              <a
                href={whatsappHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'hero_cta' })}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-[#075B60] hover:text-[#103D32] hover:bg-[#65B946]/15 font-ui font-semibold text-[15px] transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon colored className="w-4 h-4" />
                <span>{t.hero.chatWhatsApp}</span>
              </a>
            </div>
          </motion.div>

          {/* Right Authentic Center Photograph Frame */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-6 relative flex items-stretch"
          >
            <div className="relative w-full rounded-[28px] overflow-hidden shadow-2xl border border-[#103D32]/10 bg-[#103D32] aspect-[4/3] lg:aspect-auto lg:min-h-[430px]">
              <SafeImage
                src={settings.heroImage}
                alt={
                  lang === 'hi'
                    ? 'भावना वेलनेस सेंटर, शिवपुरी ढाला, सहरसा में सुबह के पोषण सत्र में समुदाय के सदस्य'
                    : 'Bhawna Wellness Center Saharsa community members during a morning nutrition session'
                }
                loading="eager"
                fetchPriority="high"
                decoding="async"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#103D32]/85 via-[#103D32]/15 to-transparent" />

              {/* Measured bottom caption inside frame */}
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
                <p className="text-xs font-ui tracking-wide text-[#B4DB65] mb-1">
                  {lang === 'hi' ? settings.hindiName : settings.businessName}
                </p>
                <p className="text-sm sm:text-base font-medium leading-snug">
                  {lang === 'hi'
                    ? 'सहरसा समुदाय के साथ सुबह व शाम के ताज़ा पोषण और वेलनेस सत्र'
                    : 'Real community nutrition sessions at our Shivpuri Dhala center in Saharsa'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Confirmed Center Schedule Strip (below split, never fabricated stats) */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-[#103D32]/10">
          <div className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-[#103D32]/10">
            <span className="w-10 h-10 rounded-lg bg-[#F0F8F3] text-[#008C76] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-ui text-[#52665D]">{t.hero.morningLabel}</p>
              <p className="font-display font-bold text-[#103D32] tabular-nums">
                {settings.morningHours}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-[#103D32]/10">
            <span className="w-10 h-10 rounded-lg bg-[#F0F8F3] text-[#075B60] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-ui text-[#52665D]">{t.hero.eveningLabel}</p>
              <p className="font-display font-bold text-[#103D32] tabular-nums">
                {settings.eveningHours}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-xl bg-white border border-[#103D32]/10">
            <span className="w-10 h-10 rounded-lg bg-[#F0F8F3] text-[#65B946] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-ui text-[#52665D]">{t.hero.allAgesLabel}</p>
              <p className="font-display font-bold text-[#103D32] text-sm sm:text-base">
                {lang === 'hi' ? settings.allAgeNoteHi : 'Men, Women & Kids'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
