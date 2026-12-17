import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildWhatsAppUrl, formatTelHref } from '../utils/whatsapp';
import { normalizeIndianMobile } from '../utils/validation';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

function createEnquiryKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `enq-${crypto.randomUUID()}`;
  }
  return `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function ContactSection() {
  const { lang, t, siteData } = useWellness();
  const { settings } = siteData;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Wellness Consultation Enquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const sendLockRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(createEnquiryKey());
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    idempotencyKeyRef.current = createEnquiryKey();
  }, [name, phone, subject, message]);

  const whatsappDirect = buildWhatsAppUrl(
    `Hello Bhawna Wellness Center,\n\nName: ${name || 'Visitor'}\nMessage: ${message || 'I would like to visit your Shivpuri Dhala center in Saharsa.'}`,
    settings.whatsappNumber,
  );

  const validateEnquiry = (): boolean => {
    if (name.trim().length < 2) {
      setErr(
        lang === 'hi'
          ? 'कृपया कम से कम 2 अक्षरों का पूरा नाम लिखें।'
          : 'Please enter your full name (at least 2 characters).',
      );
      return false;
    }
    if (!normalizeIndianMobile(phone)) {
      setErr(t.booking.errorInvalidPhone);
      return false;
    }
    if (message.trim().length < 3) {
      setErr(
        lang === 'hi'
          ? 'कृपया अपना संदेश या प्रश्न लिखें।'
          : 'Please enter your message or enquiry.',
      );
      return false;
    }
    return true;
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || sendLockRef.current) return;
    setErr('');
    setSent(false);

    if (!validateEnquiry()) return;

    sendLockRef.current = true;
    setSending(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          subject: subject.trim() || 'General Enquiry',
          message: message.trim(),
        }),
      });
      let data: { error?: string; received?: boolean } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data?.received) {
        if (res.status === 409) {
          setErr(
            lang === 'hi'
              ? 'यह संदेश अभी प्राप्त हुआ है। कृपया कुछ क्षण प्रतीक्षा करें।'
              : data?.error || 'This exact enquiry was just received.',
          );
        } else if (res.status === 429) {
          setErr(
            lang === 'hi'
              ? 'बहुत अधिक अनुरोध भेजे गए हैं। कृपया कुछ मिनट बाद पुनः प्रयास करें।'
              : 'Too many requests. Please try again shortly.',
          );
        } else {
          setErr(
            lang === 'hi'
              ? 'संदेश भेजा नहीं जा सका। कृपया विवरण जांचें या सीधे व्हाट्सएप करें।'
              : data?.error || 'Could not submit enquiry.',
          );
        }
        return;
      }
      trackAnalyticsEvent(
        'enquiry_completed',
        {
          subject_category: subject.trim().slice(0, 40) || 'General Enquiry',
          language: lang,
        },
        { dedupeKey: `enquiry_completed:${idempotencyKeyRef.current}` },
      );
      setSent(true);
      setName('');
      setPhone('');
      setSubject('Wellness Consultation Enquiry');
      setMessage('');
      idempotencyKeyRef.current = createEnquiryKey();
    } catch {
      setErr(
        lang === 'hi'
          ? 'संपर्क सर्वर उपलब्ध नहीं है। कृपया सीधे व्हाट्सएप या फोन कॉल का उपयोग करें।'
          : 'Server unavailable right now. Please contact us directly via WhatsApp or phone call.',
      );
    } finally {
      sendLockRef.current = false;
      setSending(false);
    }
  };

  return (
    <section className="py-16 lg:py-20 bg-white border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
            {lang === 'hi' ? 'सहरसा केंद्र पता और संपर्क' : 'Visit & Connect'}
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight mb-2.5">
            {t.sections.contactHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52665D]">{t.sections.contactSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact Details + Map Location Card */}
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-between">
            <div className="rounded-3xl bg-[#F0F8F3] border border-[#103D32]/10 p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-white text-[#008C76] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-ui text-[#52665D]">
                    {lang === 'hi' ? 'केंद्र का पता' : 'Center Address'}
                  </p>
                  <p className="font-display font-bold text-lg text-[#103D32]">
                    {lang === 'hi' ? settings.addressHi : settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-white text-[#075B60] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-ui text-[#52665D]">
                    {lang === 'hi' ? 'फ़ोन और व्हाट्सएप' : 'Phone & WhatsApp'}
                  </p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 font-display font-bold text-base text-[#103D32] tabular-nums">
                    <a
                      href={formatTelHref(settings.primaryPhone)}
                      onClick={() => trackAnalyticsEvent('phone_click', { location: 'contact_primary' })}
                      className="hover:text-[#008C76]"
                    >
                      {settings.primaryPhone}
                    </a>
                    <a
                      href={formatTelHref(settings.secondaryPhone)}
                      onClick={() => trackAnalyticsEvent('phone_click', { location: 'contact_secondary' })}
                      className="hover:text-[#008C76]"
                    >
                      {settings.secondaryPhone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-white text-[#65B946] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-ui text-[#52665D]">
                    {lang === 'hi' ? 'खुलने का समय' : 'Confirmed Opening Hours'}
                  </p>
                  <p className="text-sm font-semibold text-[#103D32] tabular-nums">
                    {lang === 'hi'
                      ? `सुबह: ${settings.morningHours} · शाम: ${settings.eveningHours}`
                      : `Morning: ${settings.morningHours} · Evening: ${settings.eveningHours}`}
                  </p>
                  <p className="text-xs text-[#52665D] mt-0.5">
                    {lang === 'hi' ? settings.allAgeNoteHi : settings.allAgeNoteEn}
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAnalyticsEvent('directions_click', { location: 'contact_card' })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#103D32] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
                >
                  <span>{t.actions.getDirections}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'contact_card' })}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white" />
                  <span>{t.hero.chatWhatsApp}</span>
                </a>
              </div>
            </div>

            {/* Center Interior Preview Photo */}
            <div className="rounded-3xl overflow-hidden border border-[#103D32]/10 aspect-[4/3]">
              <SafeImage
                src={settings.heroImage}
                alt={
                  lang === 'hi'
                    ? 'शिवपुरी ढाला, सहरसा स्थित भावना वेलनेस सेंटर का आंतरिक दृश्य'
                    : 'Inside Bhawna Wellness Center at Shivpuri Dhala, Saharsa'
                }
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Contact Enquiry Form */}
          <form
            onSubmit={handleContactSubmit}
            noValidate
            className="lg:col-span-6 rounded-3xl bg-[#F9FCFA] border border-[#103D32]/10 p-6 sm:p-8 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <h3 className="font-display font-bold text-2xl text-[#103D32]">
                {lang === 'hi' ? 'संदेश भेजें' : 'Send Us a Message'}
              </h3>

              <div>
                <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                  {t.booking.fullName} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (err) setErr('');
                    if (sent) setSent(false);
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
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
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (err) setErr('');
                    if (sent) setSent(false);
                  }}
                  placeholder={lang === 'hi' ? '10 अंकों का मोबाइल नंबर' : '10-digit mobile number'}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#103D32]/15 text-sm tabular-nums focus:outline-2 focus:outline-[#008C76]"
                />
              </div>

              <div>
                <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                  {lang === 'hi' ? 'विषय' : 'Subject'}
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
                />
              </div>

              <div>
                <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                  {lang === 'hi' ? 'आपका संदेश *' : 'Message *'}
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={800}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (err) setErr('');
                    if (sent) setSent(false);
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
                />
              </div>

              {err && (
                <div
                  role="alert"
                  className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{err}</span>
                </div>
              )}

              {sent && (
                <div
                  role="status"
                  className="flex items-center gap-2 text-sm text-[#103D32] bg-[#F0F8F3] border border-[#008C76]/30 rounded-xl px-4 py-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#008C76] shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? 'आपका संदेश सफलतापूर्वक प्राप्त हो गया है।'
                      : 'Thank you! Your message has been received by our team.'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] disabled:opacity-60 text-white btn-type text-sm transition-colors cursor-pointer"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {sending
                    ? lang === 'hi'
                      ? 'भेजा जा रहा है...'
                      : 'Sending...'
                    : t.actions.submit}
                </span>
              </button>

              <a
                href={whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAnalyticsEvent('whatsapp_click', { location: 'contact_form' })}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#103D32]/20 hover:bg-white text-[#103D32] btn-type text-sm transition-colors"
              >
                <WhatsAppIcon colored className="w-4 h-4" />
                <span>{t.actions.openWhatsApp}</span>
              </a>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
