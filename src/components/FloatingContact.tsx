import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarCheck,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl, formatTelHref } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { WhatsAppIcon } from './WhatsAppIcon';

export function FloatingContact() {
  const { t, lang, siteData } = useWellness();
  const { settings } = siteData;
  const [panelOpen, setPanelOpen] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    'Hello Bhawna Wellness Center, I would like to book a wellness consultation in Saharsa.',
    settings.whatsappNumber,
  );

  return (
    <>
      {/* Desktop / Tablet Floating Quick Contact */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-3">
        <AnimatePresence>
          {panelOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              className="w-72 rounded-2xl bg-white shadow-2xl border border-[#103D32]/15 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#103D32]/10">
                <div>
                  <p className="font-display font-bold text-sm text-[#103D32]">
                    {settings.businessName}
                  </p>
                  <p className="text-xs text-[#52665D]">
                    {lang === 'hi'
                      ? `सुबह: ${settings.morningHours} · शाम: ${settings.eveningHours}`
                      : `Morning: ${settings.morningHours} · Evening: ${settings.eveningHours}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close quick contact panel"
                  className="p-1 rounded-md text-[#52665D] hover:bg-[#F0F8F3] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <a
                href={formatTelHref(settings.primaryPhone)}
                onClick={() => trackAnalyticsEvent('phone_click', { location: 'floating_panel' })}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F0F8F3] text-[#172B25] transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-[#F0F8F3] text-[#075B60] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-ui font-medium text-sm">{t.actions.callNow}</p>
                  <p className="text-xs text-[#52665D] tabular-nums">{settings.primaryPhone}</p>
                </div>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'floating_panel' })}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F0F8F3] hover:bg-[#65B946]/20 text-[#103D32] transition-colors"
              >
                <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0">
                  <WhatsAppIcon colored className="w-9 h-9" />
                </span>
                <div>
                  <p className="font-ui font-semibold text-sm">{t.hero.chatWhatsApp}</p>
                  <p className="text-xs text-[#52665D]">Instant WhatsApp chat</p>
                </div>
              </a>

              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('directions_click', { location: 'floating_panel' })}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F0F8F3] text-[#172B25] transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-[#F0F8F3] text-[#008C76] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-ui font-medium text-sm">{t.actions.getDirections}</p>
                  <p className="text-xs text-[#52665D]">Shivpuri Dhala, Saharsa</p>
                </div>
              </a>

              <Link
                to="/book"
                onClick={() => setPanelOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white font-ui font-semibold text-sm transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{t.nav.bookConsultation}</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            className="px-4 py-3 rounded-full bg-white text-[#103D32] border border-[#103D32]/15 shadow-lg hover:bg-[#F0F8F3] font-ui font-medium text-sm transition-colors cursor-pointer"
          >
            {panelOpen ? 'Close' : 'Quick Contact'}
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'floating_fab' })}
            aria-label="Chat on WhatsApp"
            className="w-14 h-14 flex items-center justify-center drop-shadow-xl transition-transform duration-200 hover:scale-105"
          >
            <WhatsAppIcon colored className="w-14 h-14" />
          </a>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar (Compact <= 60px height, never overlaps floating button) */}
      <nav
        aria-label="Mobile Quick Actions"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#103D32]/15 grid grid-cols-4 h-14 px-1"
      >
        <a
          href={formatTelHref(settings.primaryPhone)}
          onClick={() => trackAnalyticsEvent('phone_click', { location: 'mobile_bottom_bar' })}
          className="flex flex-col items-center justify-center gap-0.5 text-[#172B25] hover:text-[#075B60] text-[11px] font-ui font-medium"
        >
          <Phone className="w-4 h-4 text-[#075B60]" />
          <span>{t.topbar.call}</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'mobile_bottom_bar' })}
          className="flex flex-col items-center justify-center gap-0.5 text-[#172B25] hover:text-[#008C76] text-[11px] font-ui font-medium"
        >
          <WhatsAppIcon colored className="w-4 h-4" />
          <span>{t.topbar.whatsapp}</span>
        </a>
        <a
          href={settings.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackAnalyticsEvent('directions_click', { location: 'mobile_bottom_bar' })}
          className="flex flex-col items-center justify-center gap-0.5 text-[#172B25] hover:text-[#075B60] text-[11px] font-ui font-medium"
        >
          <MapPin className="w-4 h-4 text-[#008C76]" />
          <span>Maps</span>
        </a>
        <Link
          to="/book"
          className="flex flex-col items-center justify-center gap-0.5 bg-[#008C76] text-white rounded-lg my-1.5 mx-1 text-[11px] font-ui font-semibold"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>{t.actions.bookNow}</span>
        </Link>
      </nav>
    </>
  );
}
