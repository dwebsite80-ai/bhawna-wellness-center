import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import {
  buildWhatsAppUrl,
  formatAppointmentWhatsAppMessage,
} from '../utils/whatsapp';
import {
  getTodayIstIso,
  isValidIsoCalendarDate,
  normalizeEmailAddress,
  normalizeIndianMobile,
} from '../utils/validation';
import { trackAnalyticsEvent } from '../utils/analytics';
import { WhatsAppIcon } from './WhatsAppIcon';

interface BookingFormWidgetProps {
  defaultService?: string;
}

const TRIAL_PACK_OPTION = '₹899 Wellness Trial Pack';

function createSubmissionKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `apt-${crypto.randomUUID()}`;
  }
  return `apt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function BookingFormWidget({ defaultService }: BookingFormWidgetProps) {
  const { lang, t, siteData } = useWellness();
  const { services, settings } = siteData;
  const [searchParams] = useSearchParams();

  const todayIso = useMemo(() => getTodayIstIso(), []);
  const requestedServiceParam = searchParams.get('service')?.trim() || '';
  const resolvedDefaultService =
    defaultService?.trim() ||
    requestedServiceParam ||
    services[0]?.titleEn ||
    'Weight Management';

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [service, setService] = useState(resolvedDefaultService);
  const [preferredDate, setPreferredDate] = useState(todayIso);
  const [preferredTime, setPreferredTime] = useState('Morning Session (6:30 AM – 7:45 AM)');
  const [customerEmail, setCustomerEmail] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const startedTrackedRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(createSubmissionKey());

  const trackBookingStartedOnce = () => {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;
    trackAnalyticsEvent(
      'booking_started',
      { service_name: service, language: lang },
      { dedupeKey: `booking_started:${service}` },
    );
  };
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    id: string;
    bookingRef?: string;
    status: string;
    stored: boolean;
  } | null>(null);

  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedNum, setCopiedNum] = useState(false);

  // Sync preselected service when navigating from a service, program, product, or tool CTA
  useEffect(() => {
    const next = defaultService?.trim() || requestedServiceParam;
    if (next) {
      setService(next);
    }
  }, [defaultService, requestedServiceParam]);

  // Regenerate idempotency key when customer alters request details
  useEffect(() => {
    idempotencyKeyRef.current = createSubmissionKey();
  }, [fullName, mobileNumber, customerEmail, service, preferredDate, preferredTime, message]);

  const knownServiceTitles = useMemo(
    () => new Set([...services.map((s) => s.titleEn), TRIAL_PACK_OPTION]),
    [services],
  );
  const hasCustomPreselectedService = Boolean(service && !knownServiceTitles.has(service));

  const formattedWhatsAppMessage = useMemo(
    () =>
      formatAppointmentWhatsAppMessage({
        name: fullName || '(Not entered yet)',
        mobileNumber: mobileNumber || '(Not entered yet)',
        service,
        preferredDate,
        preferredTime,
        message,
      }),
    [fullName, mobileNumber, service, preferredDate, preferredTime, message],
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(formattedWhatsAppMessage, settings.whatsappNumber),
    [formattedWhatsAppMessage, settings.whatsappNumber],
  );

  const validateForm = (): boolean => {
    setErrorMsg('');
    if (
      fullName.trim().length < 2 ||
      !service.trim() ||
      !preferredDate ||
      !preferredTime ||
      !consent
    ) {
      setErrorMsg(
        fullName.trim().length > 0 && fullName.trim().length < 2
          ? lang === 'hi'
            ? 'कृपया कम से कम 2 अक्षरों का पूरा नाम लिखें।'
            : 'Please enter a full name with at least 2 characters.'
          : t.booking.errorRequired,
      );
      return false;
    }
    if (!normalizeIndianMobile(mobileNumber)) {
      setErrorMsg(t.booking.errorInvalidPhone);
      return false;
    }
    if (customerEmail.trim() && !normalizeEmailAddress(customerEmail)) {
      setErrorMsg(t.booking.errorInvalidEmail);
      return false;
    }
    if (!isValidIsoCalendarDate(preferredDate) || preferredDate < todayIso) {
      setErrorMsg(t.booking.errorDate);
      return false;
    }
    return true;
  };

  const localizeServerError = (status: number, serverMessage?: string): string => {
    if (status === 409) {
      return lang === 'hi'
        ? 'इन्हीं विवरणों के साथ आपका अनुरोध अभी प्राप्त हुआ है। कृपया 1 मिनट प्रतीक्षा करें।'
        : serverMessage || 'A consultation request with these exact details was just submitted.';
    }
    if (status === 429) {
      return lang === 'hi'
        ? 'बहुत अधिक अनुरोध भेजे गए हैं। कृपया कुछ मिनट बाद पुनः प्रयास करें।'
        : 'Too many requests. Please wait a few minutes and try again.';
    }
    if (status >= 500) {
      return lang === 'hi'
        ? 'डेटाबेस में अनुरोध सेव नहीं हो सका। कृपया थोड़ी देर बाद पुनः प्रयास करें या नीचे व्हाट्सएप के माध्यम से भेजें।'
        : 'Unable to save consultation request in the database right now. Please try again shortly or use WhatsApp below.';
    }
    if (lang === 'hi') {
      if (serverMessage?.toLowerCase().includes('mobile')) return t.booking.errorInvalidPhone;
      if (serverMessage?.toLowerCase().includes('date')) return t.booking.errorDate;
      if (serverMessage?.toLowerCase().includes('required')) return t.booking.errorRequired;
      return 'अनुरोध सेव नहीं हो सका। कृपया विवरण जांचें या नीचे व्हाट्सएप के माध्यम से भेजें।';
    }
    return serverMessage || 'Unable to save consultation request.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || submitLockRef.current) return;
    setSubmittedRecord(null);
    if (!validateForm()) return;

    submitLockRef.current = true;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          ...(customerEmail.trim() ? { customerEmail: customerEmail.trim() } : {}),
          preferredLang: lang,
          service: service.trim(),
          preferredDate,
          preferredTime,
          message: message.trim(),
          consent,
        }),
      });
      let data: {
        error?: string;
        appointment?: { id?: string; bookingRef?: string; status?: string };
      } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data?.appointment?.id) {
        setErrorMsg(localizeServerError(res.status, data?.error));
        setSubmittedRecord(null);
        return;
      }

      setSubmittedRecord({
        id: data.appointment.id,
        bookingRef: data.appointment.bookingRef,
        status: data.appointment.status || 'Pending',
        stored: true,
      });
      trackAnalyticsEvent(
        'booking_completed',
        {
          service_name: service.trim(),
          preferred_time_slot: preferredTime,
          language: lang,
        },
        { dedupeKey: `booking_completed:${data.appointment.id}` },
      );
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'सर्वर से कनेक्ट नहीं हो सका। आपका अनुरोध डेटाबेस में सेव नहीं हुआ है—कृपया नीचे दिए व्हाट्सएप बटन से सीधे भेजें।'
          : 'Could not reach the booking server. Your request was NOT saved—please send your pre-filled enquiry directly via WhatsApp.',
      );
      setSubmittedRecord(null);
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  const handleResetForNewBooking = () => {
    setSubmittedRecord(null);
    setErrorMsg('');
    setFullName('');
    setMobileNumber('');
    setCustomerEmail('');
    setMessage('');
    setConsent(false);
    setPreferredDate(todayIso);
    idempotencyKeyRef.current = createSubmissionKey();
  };

  const copyText = async (text: string, which: 'msg' | 'num') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'msg') {
        setCopiedMsg(true);
        setTimeout(() => setCopiedMsg(false), 2000);
      } else {
        setCopiedNum(true);
        setTimeout(() => setCopiedNum(false), 2000);
      }
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="lg:col-span-7 bg-white rounded-3xl border border-[#103D32]/10 p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#103D32]">
            {t.booking.title}
          </h2>
          <p className="text-sm text-[#52665D] mt-1">{t.booking.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.fullName} *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={fullName}
              onFocus={trackBookingStartedOnce}
              onChange={(e) => {
                trackBookingStartedOnce();
                setFullName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={lang === 'hi' ? 'अपना पूरा नाम लिखें' : 'Enter your full name'}
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
            />
          </div>

          <div>
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.mobileNumber} *
            </label>
            <input
              type="tel"
              required
              maxLength={16}
              inputMode="numeric"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="e.g. 9876543210"
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm tabular-nums focus:outline-2 focus:outline-[#008C76]"
            />
          </div>

          <div>
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.preferredService} *
            </label>
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
            >
              {hasCustomPreselectedService && (
                <option value={service}>{service}</option>
              )}
              {services.map((s) => (
                <option key={s.id} value={s.titleEn}>
                  {lang === 'hi' ? s.titleHi : s.titleEn}
                </option>
              ))}
              <option value={TRIAL_PACK_OPTION}>
                {lang === 'hi' ? '₹899 वेलनेस ट्रायल पैक' : TRIAL_PACK_OPTION}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.preferredDate} *
            </label>
            <input
              type="date"
              required
              min={todayIso}
              value={preferredDate}
              onChange={(e) => {
                setPreferredDate(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm tabular-nums focus:outline-2 focus:outline-[#008C76]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.preferredTime} *
            </label>
            <select
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
            >
              <option value="Morning Session (6:30 AM – 7:45 AM)">
                Morning Session (6:30 AM – 7:45 AM)
              </option>
              <option value="Morning Session (7:45 AM – 9:00 AM)">
                Morning Session (7:45 AM – 9:00 AM)
              </option>
              <option value="Evening Session (4:00 PM – 5:30 PM)">
                Evening Session (4:00 PM – 5:30 PM)
              </option>
              <option value="Evening Session (5:30 PM – 7:00 PM)">
                Evening Session (5:30 PM – 7:00 PM)
              </option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.customerEmail}
            </label>
            <input
              type="email"
              maxLength={254}
              value={customerEmail}
              onChange={(e) => {
                setCustomerEmail(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={lang === 'hi' ? 'name@example.com (वैकल्पिक)' : 'name@example.com (optional)'}
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
            />
            <p className="text-[11px] text-[#52665D] mt-1">{t.booking.emailHint}</p>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
              {t.booking.message}
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'अपना लक्ष्य या कोई प्रश्न लिखें (जैसे वजन प्रबंधन, हेल्दी ब्रेकफास्ट आदि)...'
                  : 'Share your wellness goal or preferred session questions...'
              }
              className="w-full px-4 py-3 rounded-xl bg-[#F9FCFA] border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#52665D] cursor-pointer">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (errorMsg) setErrorMsg('');
            }}
            className="mt-0.5 rounded border-[#103D32]/30 text-[#008C76]"
          />
          <span>{t.booking.consent}</span>
        </label>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submittedRecord?.stored && (
          <div
            role="status"
            className="flex items-start justify-between gap-3 p-4 rounded-xl bg-[#F0F8F3] border border-[#008C76]/30 text-sm text-[#103D32]"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#008C76] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{t.booking.storedSuccessTitle}</p>
                <p className="text-xs text-[#52665D] mt-0.5">
                  {t.booking.storedSuccessDesc} (Ref:{' '}
                  {submittedRecord.bookingRef || submittedRecord.id} · Status:{' '}
                  {submittedRecord.status})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetForNewBooking}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-xs font-ui font-medium text-[#103D32] hover:bg-[#F9FCFA] shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'नया अनुरोध' : 'New Request'}</span>
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] disabled:opacity-60 text-white btn-type text-sm transition-colors cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Calendar className="w-4 h-4" />
          )}
          <span>{submitting ? t.booking.submitting : t.booking.submitBtn}</span>
        </button>
      </form>

      {/* Reviewable WhatsApp Message & Fallbacks */}
      <div className="lg:col-span-5 rounded-3xl bg-[#103D32] text-white p-6 sm:p-8 space-y-5">
        <div>
          <p className="text-xs font-ui text-[#B4DB65] mb-1">WhatsApp Click-to-Chat</p>
          <h3 className="font-display font-bold text-xl">{t.booking.whatsappPreviewTitle}</h3>
          <p className="text-xs text-white/75 mt-1">{t.booking.whatsappPreviewHint}</p>
        </div>

        <pre className="whitespace-pre-wrap font-body text-xs sm:text-sm bg-white/10 border border-white/15 rounded-2xl p-4 text-white/95 leading-relaxed">
          {formattedWhatsAppMessage}
        </pre>

        <div className="space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackAnalyticsEvent('whatsapp_click', {
                location: 'booking_widget',
                service_name: service,
              })
            }
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-white hover:bg-[#F0F8F3] text-[#103D32] btn-type text-sm font-bold transition-colors shadow-sm"
          >
            <WhatsAppIcon colored className="w-5 h-5" />
            <span>{t.actions.openWhatsApp}</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => void copyText(formattedWhatsAppMessage, 'msg')}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-ui font-medium transition-colors cursor-pointer"
            >
              {copiedMsg ? <Check className="w-3.5 h-3.5 text-[#B4DB65]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedMsg ? t.actions.copied : t.actions.copyMessage}</span>
            </button>

            <button
              type="button"
              onClick={() => void copyText(settings.primaryPhone, 'num')}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-ui font-medium transition-colors cursor-pointer"
            >
              {copiedNum ? <Check className="w-3.5 h-3.5 text-[#B4DB65]" /> : <Phone className="w-3.5 h-3.5" />}
              <span>{copiedNum ? t.actions.copied : t.actions.copyNumber}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
