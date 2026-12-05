const DEFAULT_WHATSAPP_NUMBER = '918084630340';

export function sanitizeWhatsAppDigits(input?: string): string {
  const digits = (input || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits.replace(/^0+/, '') || DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppUrl(message?: string, phoneNumber?: string): string {
  const digits = sanitizeWhatsAppDigits(phoneNumber);
  const base = `https://wa.me/${digits}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}

export interface AppointmentMessagePayload {
  name: string;
  mobileNumber: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
}

export function formatAppointmentWhatsAppMessage(payload: AppointmentMessagePayload): string {
  return [
    'Hello Bhawna Wellness Center,',
    '',
    'I would like to request a wellness consultation.',
    '',
    `Name: ${payload.name.trim()}`,
    `Mobile Number: ${payload.mobileNumber.trim()}`,
    `Selected Service: ${payload.service.trim()}`,
    `Preferred Date: ${payload.preferredDate.trim()}`,
    `Preferred Time: ${payload.preferredTime.trim()}`,
    `Message: ${(payload.message || 'Please guide me with available consultation slots.').trim()}`,
    '',
    'Thank you.',
  ].join('\n');
}

export function buildServiceEnquiryUrl(serviceName: string, phoneNumber?: string): string {
  const msg = `Hello Bhawna Wellness Center,\n\nI would like to know more about "${serviceName}". Please share consultation timings and guidance details.\n\nThank you.`;
  return buildWhatsAppUrl(msg, phoneNumber);
}

export function buildProductEnquiryUrl(productName: string, phoneNumber?: string): string {
  const msg = `Hello Bhawna Wellness Center,\n\nI am interested in "${productName}" at your Shivpuri Dhala, Saharsa center. Please share usage guidance and availability.\n\nThank you.`;
  return buildWhatsAppUrl(msg, phoneNumber);
}

export function formatTelHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}
