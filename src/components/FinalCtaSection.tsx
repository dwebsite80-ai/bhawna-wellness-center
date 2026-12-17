import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl, formatTelHref } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { WhatsAppIcon } from './WhatsAppIcon';

export function FinalCtaSection() {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  const whatsappUrl = buildWhatsAppUrl(
    'Hello Bhawna Wellness Center, I would like to book a wellness consultation at Shivpuri Dhala, Saharsa.',
    settings.whatsappNumber,
  );

  return (
    <section className="py-16 lg:py-20 bg-gradient-to-br from-[#075B60] to-[#103D32] text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <p className="text-sm font-ui text-[#B4DB65]">
          {lang === 'hi' ? settings.taglineHi : settings.taglineEn}
        </p>
        <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight">
          {t.sections.finalCtaHeading}
        </h2>
        <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed">
          {t.sections.finalCtaSub}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#65B946] hover:bg-[#57a53b] text-[#103D32] btn-type text-sm font-bold transition-colors"
          >
            <span>{t.nav.bookConsultation}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'final_cta' })}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#103D32] hover:bg-[#F0F8F3] btn-type text-sm transition-colors"
          >
            <WhatsAppIcon colored className="w-4 h-4" />
            <span>{t.hero.chatWhatsApp}</span>
          </a>

          <a
            href={formatTelHref(settings.primaryPhone)}
            onClick={() => trackAnalyticsEvent('phone_click', { location: 'final_cta' })}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/25 hover:border-[#B4DB65] text-white hover:text-[#B4DB65] btn-type text-sm transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>{settings.primaryPhone}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
