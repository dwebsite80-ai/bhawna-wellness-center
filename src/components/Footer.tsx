import React from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl, formatTelHref } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { normalizeGaMeasurementId } from '../utils/seo';
import { OPEN_CONSENT_BANNER_EVENT } from './AnalyticsConsentBanner';
import { BrandMark } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Footer() {
  const { lang, t, siteData } = useWellness();
  const { settings, services, seo } = siteData;
  const showConsentToggle = Boolean(
    seo?.gaEnabled && normalizeGaMeasurementId(seo?.gaMeasurementId || ''),
  );

  const whatsappUrl = buildWhatsAppUrl(
    'Hello Bhawna Wellness Center, I would like to enquire about your wellness services.',
    settings.whatsappNumber,
  );

  return (
    <footer className="relative bg-[#103D32] text-white overflow-hidden font-ui pb-20 md:pb-0">
      {/* Subtle botanical wave accent */}
      <svg
        viewBox="0 0 1440 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-12 sm:h-16 text-white block -mt-px"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 0H1440V32C1180 98 880 112 520 56C280 18 120 26 0 64V0Z"
          fill="currentColor"
        />
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/15">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BrandMark
                src={settings.logoUrl}
                variant="dark"
                className="w-11 h-11 shrink-0"
              />
              <div>
                <p className="font-display font-bold text-lg tracking-tight text-white">
                  {lang === 'hi' ? settings.hindiName : settings.businessName}
                </p>
                <p className="text-xs text-[#B4DB65]">
                  {lang === 'hi' ? settings.taglineHi : settings.taglineEn}
                </p>
              </div>
            </div>
            <p className="text-[15px] leading-relaxed text-white/80 font-body">
              {lang === 'hi'
                ? 'शिवपुरी ढाला, सहरसा में व्यक्तिगत पोषण मार्गदर्शन, हेल्दी ब्रेकफास्ट, अमेरिकन टी और फिटनेस सहयोग का विश्वसनीय केंद्र।'
                : 'A trusted nutrition and lifestyle wellness destination in Shivpuri Dhala, Saharsa offering personalized guidance, healthy breakfast, and community support.'}
            </p>
            <p className="text-xs leading-relaxed text-white/65 font-body">
              {lang === 'hi'
                ? settings.independentAssociateNoticeHi
                : settings.independentAssociateNoticeEn}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[18px] font-medium text-white mb-4">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-[15px] text-white/80">
              <li>
                <Link to="/about" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/programs" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.programs}
                </Link>
              </li>
              <li>
                <Link to="/breakfast-tea" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.breakfastTea}
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.products}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.gallery}
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.blog}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.faq}
                </Link>
              </li>
            </ul>
          </div>

          {/* Wellness Services & Tools */}
          <div>
            <h3 className="text-[18px] font-medium text-white mb-4">
              {t.footer.servicesLinks}
            </h3>
            <ul className="space-y-2.5 text-[15px] text-white/80">
              {services.slice(0, 5).map((srv) => (
                <li key={srv.id}>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="hover:text-[#B4DB65] transition-colors"
                  >
                    {lang === 'hi' ? srv.titleHi : srv.titleEn}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/tools" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.tools}
                </Link>
              </li>
              <li>
                <Link to="/assessment" className="hover:text-[#B4DB65] transition-colors">
                  {t.nav.assessment}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-4">
            <h3 className="text-[18px] font-medium text-white">
              {t.footer.visitUs}
            </h3>
            <div className="space-y-3 text-[15px] text-white/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B4DB65] mt-1 shrink-0" />
                <span>{lang === 'hi' ? settings.addressHi : settings.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#B4DB65] mt-1 shrink-0" />
                <div className="tabular-nums">
                  <p>
                    {lang === 'hi' ? 'सुबह: ' : 'Morning: '}
                    {settings.morningHours}
                  </p>
                  <p>
                    {lang === 'hi' ? 'शाम: ' : 'Evening: '}
                    {settings.eveningHours}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#B4DB65] mt-1 shrink-0" />
                <div className="flex flex-col gap-1 tabular-nums">
                  <a
                    href={formatTelHref(settings.primaryPhone)}
                    onClick={() => trackAnalyticsEvent('phone_click', { location: 'footer_primary' })}
                    className="hover:text-[#B4DB65] transition-colors"
                  >
                    {settings.primaryPhone}
                  </a>
                  <a
                    href={formatTelHref(settings.secondaryPhone)}
                    onClick={() => trackAnalyticsEvent('phone_click', { location: 'footer_secondary' })}
                    className="hover:text-[#B4DB65] transition-colors"
                  >
                    {settings.secondaryPhone}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'footer' })}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-[#F0F8F3] text-[#103D32] font-semibold text-sm transition-colors"
              >
                <WhatsAppIcon colored className="w-4 h-4" />
                <span>{t.topbar.whatsapp}</span>
              </a>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('directions_click', { location: 'footer' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/25 hover:border-[#B4DB65] text-white hover:text-[#B4DB65] text-sm transition-colors"
              >
                <span>{t.actions.getDirections}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Verified social links shown only when configured */}
            {(settings.instagramUrl || settings.facebookUrl || settings.youtubeUrl) && (
              <div className="flex items-center gap-4 pt-2 text-sm text-white/80">
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B4DB65]"
                  >
                    Instagram
                  </a>
                )}
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B4DB65]"
                  >
                    Facebook
                  </a>
                )}
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B4DB65]"
                  >
                    YouTube
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-white/70">
          <p>
            © {new Date().getFullYear()} {settings.businessName} · Saharsa, Bihar.{' '}
            {t.footer.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              {t.footer.privacy}
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              {t.footer.terms}
            </Link>
            <Link to="/health-disclaimer" className="hover:text-white transition-colors">
              {t.footer.disclaimer}
            </Link>
            {showConsentToggle && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_BANNER_EVENT))}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'एनालिटिक्स विकल्प' : 'Analytics Preferences'}
              </button>
            )}
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-white/75 hover:text-[#B4DB65] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.footer.adminPortal}</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
