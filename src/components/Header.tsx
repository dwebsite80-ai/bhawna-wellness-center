import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Clock,
  Globe,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl, formatTelHref } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { BrandMark } from './BrandMark';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Header() {
  const { lang, toggleLang, t, siteData } = useWellness();
  const { settings, services } = siteData;
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'services' | 'tools' | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  const handleOpenDropdown = (menu: 'services' | 'tools') => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenDropdown(menu);
  };

  const handleCloseDropdown = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  const whatsappQuickUrl = buildWhatsAppUrl(
    'Hello Bhawna Wellness Center, I would like to know more about your wellness consultations.',
    settings.whatsappNumber,
  );

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link-type relative py-2 transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'text-[#075B60] font-semibold'
        : 'text-[#172B25] hover:text-[#008C76]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#103D32]/10 transition-shadow duration-200">
      {/* Top Information Bar (Desktop only & collapses cleanly on scroll) */}
      <div
        className={`hidden lg:block bg-[#103D32] text-white transition-all duration-200 overflow-hidden ${
          scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-10 flex items-center justify-between gap-6 topbar-type">
          <div className="flex items-center gap-6 min-w-0">
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('directions_click', { location: 'header_topbar' })}
              className="flex items-center gap-1.5 text-white/90 hover:text-[#B4DB65] transition-colors truncate"
            >
              <MapPin className="w-3.5 h-3.5 text-[#B4DB65] shrink-0" />
              <span className="truncate">
                {lang === 'hi' ? settings.addressHi : settings.address}
              </span>
            </a>
            <span className="hidden xl:flex items-center gap-1.5 text-white/85 whitespace-nowrap shrink-0">
              <Clock className="w-3.5 h-3.5 text-[#B4DB65] shrink-0" />
              <span>
                {lang === 'hi'
                  ? `सुबह: ${settings.morningHours} · शाम: ${settings.eveningHours}`
                  : `Morning: ${settings.morningHours} · Evening: ${settings.eveningHours}`}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <a
              href={formatTelHref(settings.primaryPhone)}
              onClick={() => trackAnalyticsEvent('phone_click', { location: 'header_topbar' })}
              className="flex items-center gap-1.5 text-white/90 hover:text-[#B4DB65] transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#B4DB65]" />
              <span>{settings.primaryPhone}</span>
            </a>
            <a
              href={whatsappQuickUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'header_topbar' })}
              className="flex items-center gap-1.5 text-[#B4DB65] hover:text-white font-medium transition-colors whitespace-nowrap"
            >
              <WhatsAppIcon colored className="w-4 h-4" />
              <span>{t.topbar.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-200 ${
          scrolled ? 'h-16' : 'h-[72px]'
        }`}
      >
        {/* Brand Zone */}
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 group focus-visible:outline-2 focus-visible:outline-[#008C76] rounded-lg"
        >
          <BrandMark
            src={settings.logoUrl}
            className="w-10 h-10 sm:w-11 sm:h-11 transition-transform duration-200 group-hover:scale-105 shrink-0"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-display font-extrabold text-[15px] sm:text-[17px] tracking-tight text-[#103D32] whitespace-nowrap">
              {lang === 'hi' ? settings.hindiName : 'BHAWNA WELLNESS CENTER'}
            </span>
            <span className="text-[11px] font-ui font-medium text-[#075B60] tracking-wide whitespace-nowrap">
              {lang === 'hi' ? 'शिवपुरी ढाला, सहरसा' : 'Shivpuri Dhala, Saharsa'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav
          className="hidden xl:flex items-center gap-6"
          aria-label="Primary Navigation"
        >
          <NavLink to="/" className={navLinkClass} end>
            {({ isActive }) => (
              <span className="relative">
                {t.nav.home}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                  />
                )}
              </span>
            )}
          </NavLink>

          <NavLink to="/about" className={navLinkClass}>
            {({ isActive }) => (
              <span className="relative">
                {t.nav.about}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                  />
                )}
              </span>
            )}
          </NavLink>

          {/* Services Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => handleOpenDropdown('services')}
            onMouseLeave={handleCloseDropdown}
          >
            <NavLink
              to="/services"
              className={navLinkClass}
              onFocus={() => handleOpenDropdown('services')}
            >
              {({ isActive }) => (
                <span className="inline-flex items-center gap-1 relative">
                  {t.nav.services}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-150 ${
                      openDropdown === 'services' ? 'rotate-180' : ''
                    }`}
                  />
                  {isActive && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                    />
                  )}
                </span>
              )}
            </NavLink>

            <AnimatePresence>
              {openDropdown === 'services' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-72 z-50"
                >
                  <div className="bg-white rounded-xl shadow-xl border border-[#103D32]/10 p-2">
                    <Link
                      to="/services"
                      className="block px-3 py-2 text-sm font-ui font-semibold text-[#075B60] hover:bg-[#F0F8F3] rounded-lg"
                    >
                      {t.nav.allServices}
                    </Link>
                    <div className="my-1 border-t border-[#103D32]/10" />
                    {services.slice(0, 6).map((srv) => (
                      <Link
                        key={srv.id}
                        to={`/services/${srv.slug}`}
                        className="block px-3 py-2 text-sm text-[#172B25] hover:bg-[#F0F8F3] hover:text-[#075B60] rounded-lg transition-colors"
                      >
                        {lang === 'hi' ? srv.titleHi : srv.titleEn}
                      </Link>
                    ))}
                    <div className="my-1 border-t border-[#103D32]/10" />
                    <Link
                      to="/breakfast-tea"
                      className="block px-3 py-2 text-sm font-medium text-[#008C76] hover:bg-[#F0F8F3] rounded-lg"
                    >
                      {t.nav.breakfastTea}
                    </Link>
                    <Link
                      to="/products"
                      className="block px-3 py-2 text-sm font-medium text-[#008C76] hover:bg-[#F0F8F3] rounded-lg"
                    >
                      {t.nav.products}
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/programs" className={navLinkClass}>
            {({ isActive }) => (
              <span className="relative">
                {t.nav.programs}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                  />
                )}
              </span>
            )}
          </NavLink>

          {/* Health Tools Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => handleOpenDropdown('tools')}
            onMouseLeave={handleCloseDropdown}
          >
            <NavLink
              to="/tools"
              className={navLinkClass}
              onFocus={() => handleOpenDropdown('tools')}
            >
              {({ isActive }) => (
                <span className="inline-flex items-center gap-1 relative">
                  {t.nav.tools}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-150 ${
                      openDropdown === 'tools' ? 'rotate-180' : ''
                    }`}
                  />
                  {isActive && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                    />
                  )}
                </span>
              )}
            </NavLink>

            <AnimatePresence>
              {openDropdown === 'tools' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full pt-2 w-64 z-50"
                >
                  <div className="bg-white rounded-xl shadow-xl border border-[#103D32]/10 p-2">
                    <Link
                      to="/tools"
                      className="block px-3 py-2 text-sm font-ui font-semibold text-[#075B60] hover:bg-[#F0F8F3] rounded-lg"
                    >
                      {t.nav.tools} (7 Calculators)
                    </Link>
                    <Link
                      to="/assessment"
                      className="block px-3 py-2 text-sm text-[#172B25] hover:bg-[#F0F8F3] hover:text-[#075B60] rounded-lg"
                    >
                      {t.nav.assessment}
                    </Link>
                    <Link
                      to="/blog"
                      className="block px-3 py-2 text-sm text-[#172B25] hover:bg-[#F0F8F3] hover:text-[#075B60] rounded-lg"
                    >
                      {t.nav.blog}
                    </Link>
                    <Link
                      to="/faq"
                      className="block px-3 py-2 text-sm text-[#172B25] hover:bg-[#F0F8F3] hover:text-[#075B60] rounded-lg"
                    >
                      {t.nav.faq}
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/gallery" className={navLinkClass}>
            {({ isActive }) => (
              <span className="relative">
                {t.nav.gallery}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                  />
                )}
              </span>
            )}
          </NavLink>

          <NavLink to="/contact" className={navLinkClass}>
            {({ isActive }) => (
              <span className="relative">
                {t.nav.contact}
                {isActive && (
                  <motion.span
                    layoutId="activeNavUnderline"
                    className="absolute left-0 right-0 -bottom-1.5 h-0.5 bg-[#008C76] rounded-full"
                  />
                )}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch Language between English and Hindi"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#103D32]/15 text-sm font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#008C76]" />
            <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
          </button>

          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#008C76] hover:bg-[#075B60] text-white text-sm btn-type transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            {t.nav.bookConsultation}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#103D32]/15 text-[#103D32] hover:bg-[#F0F8F3] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="xl:hidden bg-white border-t border-[#103D32]/10 shadow-xl max-h-[calc(100vh-72px)] overflow-y-auto"
          >
            <div className="px-4 py-5 space-y-2">
              <div className="p-3 rounded-xl bg-[#F0F8F3] text-xs text-[#172B25] space-y-1 mb-3">
                <p className="font-semibold text-[#103D32]">
                  {lang === 'hi' ? settings.addressHi : settings.address}
                </p>
                <p className="text-[#52665D]">
                  {lang === 'hi'
                    ? `सुबह: ${settings.morningHours} · शाम: ${settings.eveningHours}`
                    : `Morning: ${settings.morningHours} · Evening: ${settings.eveningHours}`}
                </p>
              </div>

              {[
                { to: '/', label: t.nav.home },
                { to: '/about', label: t.nav.about },
                { to: '/services', label: t.nav.allServices },
                { to: '/programs', label: t.nav.programs },
                { to: '/breakfast-tea', label: t.nav.breakfastTea },
                { to: '/products', label: t.nav.products },
                { to: '/tools', label: t.nav.tools },
                { to: '/assessment', label: t.nav.assessment },
                { to: '/gallery', label: t.nav.gallery },
                { to: '/blog', label: t.nav.blog },
                { to: '/faq', label: t.nav.faq },
                { to: '/contact', label: t.nav.contact },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `block px-3.5 py-2.5 rounded-lg font-ui text-[15px] font-medium ${
                      isActive
                        ? 'bg-[#008C76]/10 text-[#075B60] font-semibold'
                        : 'text-[#172B25] hover:bg-[#F0F8F3]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="pt-3 grid grid-cols-2 gap-2.5 border-t border-[#103D32]/10">
                <Link
                  to="/book"
                  className="col-span-2 text-center py-3 rounded-lg bg-[#008C76] text-white font-ui font-semibold text-sm"
                >
                  {t.nav.bookConsultation}
                </Link>
                <a
                  href={formatTelHref(settings.primaryPhone)}
                  onClick={() => trackAnalyticsEvent('phone_click', { location: 'mobile_drawer' })}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-[#103D32]/20 text-[#103D32] font-ui text-sm font-medium"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t.actions.callNow}</span>
                </a>
                <a
                  href={whatsappQuickUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'mobile_drawer' })}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#103D32] text-[#B4DB65] font-ui text-sm font-medium"
                >
                  <WhatsAppIcon colored className="w-4 h-4" />
                  <span>{t.topbar.whatsapp}</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
