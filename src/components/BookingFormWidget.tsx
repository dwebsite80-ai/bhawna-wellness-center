import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Phone,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import {
  buildWhatsAppUrl,
  formatAppointmentWhatsAppMessage,
} from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

interface BookingFormWidgetProps {
  defaultService?: string;
}

export function BookingFormWidget({ defaultService }: BookingFormWidgetProps) {
  const { lang, t, siteData } = useWellness();
  const { services, settings } = siteData;

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [service, setService] = useState(
    defaultService || services[0]?.titleEn || 'Weight Management',
  );
  const [preferredDate, setPreferredDate] = useState(todayIso);
  const [preferredTime, setPreferredTime] = useState('Morning Session (6:30 AM – 7:45 AM)');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    id: string;
    status: string;
    stored: boolean;
  } | null>(null);

  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedNum, setCopiedNum] = useState(false);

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
    if (!fullName.trim() || !service.trim() || !preferredDate || !preferredTime || !consent) {
      setErrorMsg(t.booking.errorRequired);
      return false;
    }
    const digits = mobileNumber.replace(/\D/g, '');
    const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    if (!/^[6-9]\d{9}$/.test(normalized)) {
      setErrorMsg(t.booking.errorInvalidPhone);
      return false;
    }
    if (preferredDate < todayIso) {
      setErrorMsg(t.booking.errorDate);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          service,
          preferredDate,
          preferredTime,
          message: message.trim(),
          consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || 'Unable to save consultation request.');
        setSubmittedRecord({ id: '', status: 'WhatsApp Only', stored: false });
        return;
      }
      setSubmittedRecord({
        id: data.appointment.id,
        status: data.appointment.status,
        stored: true,
      });
    } catch {
      setErrorMsg(
        lang === 'hi'
          ? 'ऑनलाइन सर्वर से कनेक्ट नहीं हो सका। आप नीचे दिए व्हाट्सएप संदेश से सीधे अनुरोध भेज सकते हैं।'
          : 'Could not reach the booking server. Your request was NOT stored in the database—please send your pre-filled enquiry directly via WhatsApp below.',
      );
      setSubmittedRecord({ id: '', status: 'WhatsApp Only', stored: false });
    } finally {
      setSubmitting(false);
    }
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
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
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
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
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
              {services.map((s) => (
                <option key={s.id} value={s.titleEn}>
                  {lang === 'hi' ? s.titleHi : s.titleEn}
                </option>
              ))}
              <option value="₹899 Wellness Trial Pack">
                {lang === 'hi' ? '₹899 वेलनेस ट्रायल पैक' : '₹899 Wellness Trial Pack'}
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
              onChange={(e) => setPreferredDate(e.target.value)}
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
              {t.booking.message}
            </label>
            <textarea
              rows={3}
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
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 rounded border-[#103D32]/30 text-[#008C76]"
          />
          <span>{t.booking.consent}</span>
        </label>

        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {submittedRecord?.stored && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F0F8F3] border border-[#008C76]/30 text-sm text-[#103D32]">
            <CheckCircle2 className="w-5 h-5 text-[#008C76] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{t.booking.storedSuccessTitle}</p>
              <p className="text-xs text-[#52665D] mt-0.5">
                {t.booking.storedSuccessDesc} (Ref: {submittedRecord.id} · Status:{' '}
                {submittedRecord.status})
              </p>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] disabled:opacity-60 text-white btn-type text-sm transition-colors cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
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
