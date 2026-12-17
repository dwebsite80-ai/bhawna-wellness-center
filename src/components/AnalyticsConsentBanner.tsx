import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { normalizeGaMeasurementId } from '../utils/seo';
import {
  getAnalyticsConsent,
  setAnalyticsConsent,
  syncGa4Runtime,
} from '../utils/analytics';

export const OPEN_CONSENT_BANNER_EVENT = 'bwc:open-consent-banner';

export function AnalyticsConsentBanner() {
  const { lang, siteData } = useWellness();
  const location = useLocation();
  const seo = siteData.seo;

  const [consentState, setConsentState] = useState<'unset' | 'granted' | 'denied'>(() =>
    getAnalyticsConsent(),
  );
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const handler = () => {
      setConsentState(getAnalyticsConsent());
      setForceOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_BANNER_EVENT, handler);
    return () => window.removeEventListener(OPEN_CONSENT_BANNER_EVENT, handler);
  }, []);

  const validGaId = normalizeGaMeasurementId(seo?.gaMeasurementId || '');
  const isAdminRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const shouldRender =
    !isAdminRoute &&
    Boolean(seo?.gaEnabled && validGaId) &&
    (forceOpen || (seo?.gaConsentRequired !== false && consentState === 'unset'));

  if (!shouldRender) return null;

  const handleDecision = (decision: 'granted' | 'denied') => {
    setAnalyticsConsent(decision);
    setConsentState(decision);
    setForceOpen(false);
    syncGa4Runtime(seo, location.pathname);
    window.dispatchEvent(new CustomEvent('bwc:analytics-consent-updated', { detail: decision }));
  };

  return (
    <aside
      role="dialog"
      aria-label={lang === 'hi' ? 'एनालिटिक्स गोपनीयता विकल्प' : 'Analytics Privacy Preferences'}
      className="fixed bottom-16 left-4 right-4 md:bottom-6 md:left-6 md:right-auto md:max-w-sm z-40 rounded-2xl bg-white border border-[#103D32]/15 shadow-2xl p-4 space-y-3 font-ui"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-[#103D32]">
          <ShieldCheck className="w-4 h-4 text-[#008C76] shrink-0" />
          <p className="font-display font-bold text-sm">
            {lang === 'hi' ? 'गोपनीयता एवं एनालिटिक्स' : 'Privacy & Analytics'}
          </p>
        </div>
        {forceOpen && (
          <button
            type="button"
            onClick={() => setForceOpen(false)}
            aria-label="Close"
            className="p-1 rounded-md text-[#52665D] hover:bg-[#F0F8F3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-xs leading-relaxed text-[#52665D]">
        {lang === 'hi'
          ? 'हम वेबसाइट विज़िट की सामान्य जानकारी समझने के लिए बिना किसी व्यक्तिगत पहचान वाले गूगल एनालिटिक्स का उपयोग करते हैं। '
          : 'We use privacy-safe Google Analytics to understand page visits without sharing names, phone numbers, or calculator inputs. '}
        <Link to="/privacy-policy" className="text-[#075B60] underline hover:text-[#008C76]">
          {lang === 'hi' ? 'गोपनीयता नीति' : 'Privacy Policy'}
        </Link>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleDecision('granted')}
          className="flex-1 py-2 px-3 rounded-lg bg-[#008C76] hover:bg-[#075B60] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          {lang === 'hi' ? 'स्वीकार करें' : 'Allow Analytics'}
        </button>
        <button
          type="button"
          onClick={() => handleDecision('denied')}
          className="flex-1 py-2 px-3 rounded-lg border border-[#103D32]/20 hover:bg-[#F0F8F3] text-[#103D32] text-xs font-medium transition-colors cursor-pointer"
        >
          {lang === 'hi' ? 'अस्वीकार करें' : 'Decline'}
        </button>
      </div>
    </aside>
  );
}
