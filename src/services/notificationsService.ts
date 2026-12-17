import crypto from 'crypto';
import { Resend } from 'resend';
import {
  escapeHtml,
  formatIstDateTime,
  maskEmailAddress,
  maskPhoneNumber,
  normalizeEmailAddress,
} from '../utils/validation';
import type {
  AppointmentRecord,
  BusinessSettings,
  ContactEnquiry,
  Language,
  NotificationDeliveryLogItem,
  NotificationEnvStatus,
  NotificationSettings,
} from '../types/wellness';

const DEFAULT_TEST_FROM = 'Bhawna Wellness Center <onboarding@resend.dev>';

export interface EmailSendPayload {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  id?: string;
  error?: string;
}

export type EmailTransportFn = (payload: EmailSendPayload) => Promise<EmailSendResult>;

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  ownerEmail: '',
  emailEnabled: false,
  notifyOnBooking: true,
  notifyOnEnquiry: true,
  customerConfirmationEnabled: true,
  lastEmailStatus: 'idle',
  lastEmailError: '',
};

function sanitizeEmailHeaderText(input: unknown, maxLen = 160): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\r\n\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function getResendConfig(): {
  configured: boolean;
  apiKey: string;
  fromEmail: string;
  fromEmailConfigured: boolean;
  fromEmailPreview: string;
} {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const configured = apiKey.length >= 10 && apiKey !== 'MY_RESEND_API_KEY';
  const rawFrom = sanitizeEmailHeaderText(process.env.RESEND_FROM_EMAIL || '', 200);
  const fromEmailConfigured = Boolean(rawFrom && rawFrom.includes('@'));
  const fromEmail = fromEmailConfigured ? rawFrom : DEFAULT_TEST_FROM;
  return {
    configured,
    apiKey,
    fromEmail,
    fromEmailConfigured,
    fromEmailPreview: fromEmail,
  };
}

export function getNotificationEnvStatus(schemaReady: boolean): NotificationEnvStatus {
  const cfg = getResendConfig();
  return {
    resendConfigured: cfg.configured,
    fromEmailConfigured: cfg.fromEmailConfigured,
    fromEmailPreview: cfg.fromEmailPreview,
    schemaReady,
  };
}

export function createResendTransport(): EmailTransportFn | null {
  const cfg = getResendConfig();
  if (!cfg.configured) return null;
  const client = new Resend(cfg.apiKey);
  return async (payload) => {
    try {
      const result = await client.emails.send({
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });
      if (result.error) {
        return { error: result.error.message || 'Resend rejected email delivery.' };
      }
      return { id: result.data?.id };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Network error communicating with Resend.',
      };
    }
  };
}

export function buildOwnerBookingEmail(
  appointment: AppointmentRecord,
  settings: BusinessSettings,
): { subject: string; html: string; text: string } {
  const ref = sanitizeEmailHeaderText(appointment.bookingRef || appointment.id, 40);
  const service = sanitizeEmailHeaderText(appointment.service, 100);
  const name = sanitizeEmailHeaderText(appointment.fullName, 100);
  const maskedMobile = maskPhoneNumber(appointment.mobileNumber);
  const subject = sanitizeEmailHeaderText(
    `[New Booking ${ref}] ${service} – ${name}`,
    160,
  );

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#172B25;border:1px solid #d9ebe0;border-radius:12px;overflow:hidden;">
      <div style="background:#103D32;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">New Consultation Request — ${escapeHtml(settings.businessName)}</h2>
        <p style="margin:4px 0 0;font-size:12px;color:#B4DB65;">Reference: ${escapeHtml(ref)}</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;font-size:14px;line-height:1.6;">
        <p style="margin-top:0;">A new consultation request has been saved in your Supabase Admin Dashboard:</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tr><td style="padding:6px 0;color:#52665D;width:140px;">Booking Ref</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(ref)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Client Name</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Mobile (Masked)</td><td style="padding:6px 0;">${escapeHtml(maskedMobile)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Service</td><td style="padding:6px 0;">${escapeHtml(service)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Preferred Date</td><td style="padding:6px 0;">${escapeHtml(appointment.preferredDate)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Preferred Slot</td><td style="padding:6px 0;">${escapeHtml(appointment.preferredTime)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Current Status</td><td style="padding:6px 0;">${escapeHtml(appointment.status)}</td></tr>
        </table>
        <p style="margin:16px 0 0;padding:12px;background:#F0F8F3;border-radius:8px;font-size:12px;color:#52665D;">
          For privacy, full contact details and optional notes are stored securely inside your Admin Dashboard, where you can confirm via WhatsApp or Phone.
        </p>
      </div>
    </div>
  `.trim();

  const text = [
    `New Consultation Request — ${settings.businessName}`,
    `Booking Ref: ${ref}`,
    `Client Name: ${name}`,
    `Mobile (Masked): ${maskedMobile}`,
    `Service: ${service}`,
    `Preferred Date: ${appointment.preferredDate}`,
    `Preferred Slot: ${appointment.preferredTime}`,
    `Status: ${appointment.status}`,
    '',
    'Open the protected Admin Dashboard to view full contact details and send WhatsApp confirmation.',
  ].join('\n');

  return { subject, html, text };
}

export function buildOwnerEnquiryEmail(
  enquiry: ContactEnquiry,
  settings: BusinessSettings,
): { subject: string; html: string; text: string } {
  const name = sanitizeEmailHeaderText(enquiry.name, 100);
  const subj = sanitizeEmailHeaderText(enquiry.subject || 'General Enquiry', 100);
  const maskedPhone = maskPhoneNumber(enquiry.phone);
  const preview =
    enquiry.message.length > 140
      ? `${enquiry.message.slice(0, 140).trim()}...`
      : enquiry.message;
  const subject = sanitizeEmailHeaderText(`[New Enquiry] ${subj} – ${name}`, 160);

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#172B25;border:1px solid #d9ebe0;border-radius:12px;overflow:hidden;">
      <div style="background:#103D32;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">New Customer Enquiry — ${escapeHtml(settings.businessName)}</h2>
        <p style="margin:4px 0 0;font-size:12px;color:#B4DB65;">Received ${escapeHtml(formatIstDateTime(enquiry.createdAt))}</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;font-size:14px;line-height:1.6;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <tr><td style="padding:6px 0;color:#52665D;width:140px;">Name</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Phone (Masked)</td><td style="padding:6px 0;">${escapeHtml(maskedPhone)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Subject</td><td style="padding:6px 0;">${escapeHtml(subj)}</td></tr>
          <tr><td style="padding:6px 0;color:#52665D;">Message Preview</td><td style="padding:6px 0;">${escapeHtml(preview)}</td></tr>
        </table>
        <p style="margin:16px 0 0;padding:12px;background:#F0F8F3;border-radius:8px;font-size:12px;color:#52665D;">
          Open the Admin Dashboard to view the complete phone number, full message, and reply via one-click WhatsApp.
        </p>
      </div>
    </div>
  `.trim();

  const text = [
    `New Customer Enquiry — ${settings.businessName}`,
    `Name: ${name}`,
    `Phone (Masked): ${maskedPhone}`,
    `Subject: ${subj}`,
    `Preview: ${preview}`,
    '',
    'Open the Admin Dashboard to view full contact details and respond via WhatsApp or Phone.',
  ].join('\n');

  return { subject, html, text };
}

export function buildCustomerBookingConfirmationEmail(
  appointment: AppointmentRecord,
  settings: BusinessSettings,
  preferredLang: Language = 'en',
): { subject: string; html: string; text: string } {
  const ref = sanitizeEmailHeaderText(appointment.bookingRef || appointment.id, 40);
  const name = sanitizeEmailHeaderText(appointment.fullName, 100);
  const service = sanitizeEmailHeaderText(appointment.service, 100);

  const subject =
    preferredLang === 'hi'
      ? sanitizeEmailHeaderText(
          `परामर्श अनुरोध प्राप्त (${ref}) – ${settings.hindiName} | Consultation Received`,
          160,
        )
      : sanitizeEmailHeaderText(
          `Consultation Request Received (${ref}) – ${settings.businessName}`,
          160,
        );

  const enBlock = `
    <div style="margin-bottom:18px;">
      <h3 style="margin:0 0 8px;color:#103D32;font-size:15px;">English Summary</h3>
      <p style="margin:0 0 10px;">Dear <strong>${escapeHtml(name)}</strong>,</p>
      <p style="margin:0 0 10px;">Thank you for submitting your wellness consultation request at <strong>${escapeHtml(settings.businessName)}</strong>. Your request has been recorded with status <strong>Pending</strong>, and our coach will confirm your slot via call or WhatsApp.</p>
      <ul style="padding-left:18px;margin:0;color:#172B25;font-size:13px;">
        <li><strong>Booking Reference:</strong> ${escapeHtml(ref)}</li>
        <li><strong>Selected Service:</strong> ${escapeHtml(service)}</li>
        <li><strong>Preferred Date:</strong> ${escapeHtml(appointment.preferredDate)}</li>
        <li><strong>Preferred Time:</strong> ${escapeHtml(appointment.preferredTime)}</li>
        <li><strong>Center Address:</strong> ${escapeHtml(settings.address)}</li>
        <li><strong>Timings:</strong> Morning ${escapeHtml(settings.morningHours)} | Evening ${escapeHtml(settings.eveningHours)}</li>
        <li><strong>Phone / WhatsApp:</strong> ${escapeHtml(settings.primaryPhone)}</li>
      </ul>
    </div>
  `;

  const hiBlock = `
    <div style="padding-top:14px;border-top:1px solid #e4efe8;">
      <h3 style="margin:0 0 8px;color:#103D32;font-size:15px;">हिंदी सारांश (Hindi Summary)</h3>
      <p style="margin:0 0 10px;">नमस्ते <strong>${escapeHtml(name)}</strong>,</p>
      <p style="margin:0 0 10px;"><strong>${escapeHtml(settings.hindiName)}</strong> में परामर्श अनुरोध भेजने के लिए धन्यवाद। आपका अनुरोध <strong>Pending</strong> स्थिति के साथ दर्ज हो गया है। हमारे कोच जल्द ही फोन या व्हाट्सएप द्वारा आपका समय कन्फर्म करेंगे।</p>
      <ul style="padding-left:18px;margin:0;color:#172B25;font-size:13px;">
        <li><strong>बुकिंग संदर्भ (Ref):</strong> ${escapeHtml(ref)}</li>
        <li><strong>सेवा:</strong> ${escapeHtml(service)}</li>
        <li><strong>पसंदीदा तारीख:</strong> ${escapeHtml(appointment.preferredDate)}</li>
        <li><strong>पसंदीदा समय:</strong> ${escapeHtml(appointment.preferredTime)}</li>
        <li><strong>केंद्र का पता:</strong> ${escapeHtml(settings.addressHi)}</li>
        <li><strong>समय:</strong> सुबह ${escapeHtml(settings.morningHours)} | शाम ${escapeHtml(settings.eveningHours)}</li>
        <li><strong>फ़ोन / व्हाट्सएप:</strong> ${escapeHtml(settings.primaryPhone)}</li>
      </ul>
    </div>
  `;

  const orderedBlocks = preferredLang === 'hi' ? `${hiBlock}${enBlock}` : `${enBlock}${hiBlock}`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#172B25;border:1px solid #d9ebe0;border-radius:12px;overflow:hidden;">
      <div style="background:#103D32;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">${escapeHtml(settings.businessName)}</h2>
        <p style="margin:4px 0 0;font-size:12px;color:#B4DB65;">${escapeHtml(settings.hindiName)} · Saharsa, Bihar</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;font-size:14px;line-height:1.6;">
        ${orderedBlocks}
        <p style="margin:16px 0 0;font-size:11px;color:#52665D;">
          ${escapeHtml(settings.independentAssociateNoticeEn)}
        </p>
      </div>
    </div>
  `.trim();

  const text = [
    `${settings.businessName} (${settings.hindiName})`,
    `Booking Ref: ${ref}`,
    `Dear ${name},`,
    `Your consultation request for ${service} on ${appointment.preferredDate} (${appointment.preferredTime}) has been received with status Pending.`,
    `Center: ${settings.address} | Phone: ${settings.primaryPhone}`,
    '',
    `नमस्ते ${name}, आपका परामर्श अनुरोध (${service}, ${appointment.preferredDate}) दर्ज हो गया है। हमारे कोच जल्द ही फोन या व्हाट्सएप द्वारा समय कन्फर्म करेंगे।`,
  ].join('\n');

  return { subject, html, text };
}

export function buildTestNotificationEmail(
  ownerEmail: string,
  settings: BusinessSettings,
  fromEmail: string,
): { subject: string; html: string; text: string } {
  const nowIst = formatIstDateTime(new Date().toISOString());
  const subject = sanitizeEmailHeaderText(
    `[Test Email] ${settings.businessName} Notification System Active`,
    160,
  );
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#172B25;border:1px solid #d9ebe0;border-radius:12px;overflow:hidden;">
      <div style="background:#103D32;color:#ffffff;padding:18px 22px;">
        <h2 style="margin:0;font-size:17px;">Notification Email Test Successful</h2>
        <p style="margin:4px 0 0;font-size:12px;color:#B4DB65;">${escapeHtml(settings.businessName)}</p>
      </div>
      <div style="padding:18px 22px;background:#ffffff;font-size:13px;line-height:1.6;">
        <p>This test confirms that server-side Resend delivery from your Bhawna Wellness Admin Dashboard is working.</p>
        <p><strong>Recipient:</strong> ${escapeHtml(ownerEmail)}<br/>
        <strong>Sender:</strong> ${escapeHtml(fromEmail)}<br/>
        <strong>Sent At (IST):</strong> ${escapeHtml(nowIst)}</p>
      </div>
    </div>
  `.trim();
  const text = `Test email from ${settings.businessName} Admin Dashboard succeeded at ${nowIst} IST (recipient: ${ownerEmail}).`;
  return { subject, html, text };
}

export interface NotificationPersistenceAdapter {
  getNotificationSettings(): Promise<NotificationSettings>;
  updateNotificationSettings(patch: Partial<NotificationSettings>): Promise<NotificationSettings>;
  hasDeliveryLog(dedupeKey: string): Promise<boolean>;
  recordDeliveryLog(entry: Omit<NotificationDeliveryLogItem, 'id' | 'createdAt'>): Promise<void>;
}

export async function sendEmailSafely(params: {
  adapter: NotificationPersistenceAdapter;
  transport: EmailTransportFn | null;
  dedupeKey: string;
  notificationType: NotificationDeliveryLogItem['notificationType'];
  referenceId: string;
  recipientEmail: string;
  subject: string;
  html: string;
  text: string;
  updateGlobalStatus?: boolean;
}): Promise<{ status: 'sent' | 'failed' | 'skipped'; messageId?: string; error?: string }> {
  const validRecipient = normalizeEmailAddress(params.recipientEmail);
  if (!validRecipient) {
    return { status: 'skipped', error: 'Invalid or empty recipient email address.' };
  }

  try {
    const alreadySent = await params.adapter.hasDeliveryLog(params.dedupeKey);
    if (alreadySent) {
      return { status: 'skipped', error: 'Duplicate notification prevented.' };
    }
  } catch {
    // Proceed cleanly if log check is unavailable
  }

  const cfg = getResendConfig();
  if (!params.transport) {
    const errMsg = 'RESEND_API_KEY is not configured on the server.';
    await recordAttempt(params, validRecipient, 'failed', '', errMsg);
    return { status: 'failed', error: errMsg };
  }

  try {
    const result = await params.transport({
      from: cfg.fromEmail,
      to: [validRecipient],
      subject: params.subject,
      html: params.html,
      text: params.text,
    });

    if (result.error) {
      await recordAttempt(params, validRecipient, 'failed', '', result.error);
      return { status: 'failed', error: result.error };
    }

    await recordAttempt(params, validRecipient, 'sent', result.id || '', '');
    return { status: 'sent', messageId: result.id };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Unexpected error sending email.';
    await recordAttempt(params, validRecipient, 'failed', '', errMsg);
    return { status: 'failed', error: errMsg };
  }
}

async function recordAttempt(
  params: {
    adapter: NotificationPersistenceAdapter;
    dedupeKey: string;
    notificationType: NotificationDeliveryLogItem['notificationType'];
    referenceId: string;
    subject: string;
    updateGlobalStatus?: boolean;
  },
  recipientEmail: string,
  status: 'sent' | 'failed' | 'skipped',
  providerMessageId: string,
  errorMessage: string,
) {
  const masked = maskEmailAddress(recipientEmail);
  try {
    await params.adapter.recordDeliveryLog({
      dedupeKey: params.dedupeKey,
      channel: 'email',
      notificationType: params.notificationType,
      referenceId: params.referenceId,
      recipientMasked: masked,
      subject: params.subject.slice(0, 160),
      status,
      providerMessageId,
      errorMessage: errorMessage.slice(0, 300),
    });
  } catch {
    // Logging failure must never break booking/enquiry
  }

  if (params.updateGlobalStatus !== false) {
    try {
      await params.adapter.updateNotificationSettings({
        lastEmailStatus: status,
        lastEmailAt: new Date().toISOString(),
        lastEmailError: status === 'sent' ? '' : errorMessage.slice(0, 300),
      });
    } catch {
      // Ignore settings update failure
    }
  }
}

export function createDeliveryLogId(dedupeKey: string): string {
  const hash = crypto.createHash('sha256').update(dedupeKey).digest('hex').slice(0, 12);
  return `nlog-${Date.now()}-${hash}`;
}
