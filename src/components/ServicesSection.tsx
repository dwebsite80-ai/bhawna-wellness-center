import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Apple,
  ArrowRight,
  Coffee,
  Dumbbell,
  HeartPulse,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildServiceEnquiryUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Scale,
  TrendingUp,
  Activity,
  Dumbbell,
  HeartPulse,
  Coffee,
  Apple,
  Sparkles,
};

interface ServicesSectionProps {
  showAll?: boolean;
}

export function ServicesSection({ showAll = false }: ServicesSectionProps) {
  const { lang, t, siteData } = useWellness();
  const { services, settings } = siteData;

  const displayed = showAll ? services : services.filter((s) => s.featured).slice(0, 6);

  return (
    <section className="py-16 lg:py-20 bg-[#F9FCFA] border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
              {lang === 'hi' ? 'हमारी प्रमाणित सेवाएं' : 'Our Core Services'}
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight">
              {t.sections.servicesHeading}
            </h2>
          </div>
          <div className="flex flex-col sm:items-end gap-2">
            <p className="text-sm text-[#52665D] max-w-md md:text-right">
              {t.sections.servicesSub}
            </p>
            {!showAll && (
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-ui font-semibold text-[#075B60] hover:text-[#008C76]"
              >
                <span>{t.actions.viewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((srv, index) => {
            const Icon = ICON_MAP[srv.iconName] || Activity;
            const title = lang === 'hi' ? srv.titleHi : srv.titleEn;
            const desc = lang === 'hi' ? srv.shortDescHi : srv.shortDescEn;
            const isMarquee = !showAll && index === 0;

            return (
              <article
                key={srv.id}
                className={`group bg-white rounded-2xl border border-[#103D32]/10 overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-lg ${
                  isMarquee ? 'md:col-span-2 lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                }`}
              >
                <div
                  className={`relative overflow-hidden bg-[#F0F8F3] ${
                    isMarquee ? 'lg:col-span-6 aspect-[4/3] lg:aspect-auto' : 'aspect-[4/3]'
                  }`}
                >
                  <SafeImage
                    src={srv.image}
                    alt={title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                  />
                </div>

                <div
                  className={`p-6 flex flex-col justify-between gap-5 ${
                    isMarquee ? 'lg:col-span-6 lg:p-8' : 'flex-1'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2.5 text-xs font-ui font-medium text-[#075B60] mb-3">
                      <span className="w-8 h-8 rounded-lg bg-[#F0F8F3] text-[#008C76] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span>
                        {String(index + 1).padStart(2, '0')}.{' '}
                        {lang === 'hi' ? 'वेलनेस सेवा' : 'Wellness Service'}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-[#103D32] mb-2.5">
                      {title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#52665D]">{desc}</p>
                  </div>

                  <div className="pt-4 border-t border-[#103D32]/10 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      to={`/services/${srv.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-ui font-semibold text-[#075B60] hover:text-[#008C76] transition-colors"
                    >
                      <span>{t.actions.exploreService}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <a
                      href={buildServiceEnquiryUrl(srv.titleEn, settings.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('whatsapp_click', {
                          location: 'services_card',
                          service_slug: srv.slug,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F8F3] hover:bg-[#65B946]/20 text-[#103D32] text-xs font-ui font-semibold transition-colors"
                    >
                      <WhatsAppIcon colored className="w-3.5 h-3.5" />
                      <span>{t.actions.enquireWhatsApp}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
