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

export type AppointmentWhatsAppTemplateKey = 'confirmation' | 'reschedule' | 'followup';
export type EnquiryWhatsAppTemplateKey = 'reply' | 'consultation_invite';

export function generateAppointmentWhatsAppTemplate(
  apt: {
    fullName: string;
    bookingRef?: string;
    service: string;
    preferredDate: string;
    preferredTime: string;
  },
  template: AppointmentWhatsAppTemplateKey,
  lang: 'en' | 'hi',
  center: {
    businessName: string;
    hindiName: string;
    address: string;
    addressHi: string;
    morningHours: string;
    eveningHours: string;
  },
): string {
  const refPart = apt.bookingRef ? ` (${apt.bookingRef})` : '';
  if (lang === 'hi') {
    if (template === 'confirmation') {
      return [
        `नमस्ते ${apt.fullName} जी,`,
        '',
        `${center.hindiName} की ओर से आपका वेलनेस परामर्श अनुरोध${refPart} कन्फर्म किया जाता है।`,
        `सेवा: ${apt.service}`,
        `तारीख: ${apt.preferredDate}`,
        `समय: ${apt.preferredTime}`,
        `पता: ${center.addressHi}`,
        '',
        'यदि समय में कोई बदलाव चाहिए तो कृपया यहाँ बताएं। धन्यवाद!',
      ].join('\n');
    }
    if (template === 'reschedule') {
      return [
        `नमस्ते ${apt.fullName} जी,`,
        '',
        `${center.hindiName} में आपके "${apt.service}" परामर्श${refPart} का समय अपडेट किया गया है:`,
        `नया स्लॉट: ${apt.preferredDate} · ${apt.preferredTime}`,
        `पता: ${center.addressHi}`,
        '',
        'कृपया बताएं कि क्या यह समय आपके लिए सुविधाजनक है। धन्यवाद!',
      ].join('\n');
    }
    return [
      `नमस्ते ${apt.fullName} जी,`,
      '',
      `${center.hindiName} से आपका हालचाल जानने के लिए संदेश कर रहे हैं। आशा है आपकी दैनिक पोषण और स्वास्थ्य दिनचर्या अच्छी चल रही होगी।`,
      `यदि आप "${apt.service}" पर अगला फॉलो-अप या चेकअप चाहते हैं, तो कृपया अपना पसंदीदा समय बताएं (सुबह ${center.morningHours} / शाम ${center.eveningHours})।`,
      '',
      'स्वस्थ रहें!',
    ].join('\n');
  }

  if (template === 'confirmation') {
    return [
      `Hello ${apt.fullName},`,
      '',
      `Your wellness consultation request${refPart} at ${center.businessName} is confirmed.`,
      `Service: ${apt.service}`,
      `Date: ${apt.preferredDate}`,
      `Time Slot: ${apt.preferredTime}`,
      `Address: ${center.address}`,
      '',
      'Please reply here if you need any assistance reaching our center. Thank you!',
    ].join('\n');
  }
  if (template === 'reschedule') {
    return [
      `Hello ${apt.fullName},`,
      '',
      `We have updated your "${apt.service}" consultation${refPart} at ${center.businessName}:`,
      `Updated Slot: ${apt.preferredDate} · ${apt.preferredTime}`,
      `Address: ${center.address}`,
      '',
      'Please confirm if this updated timing works well for you. Thank you!',
    ].join('\n');
  }
  return [
    `Hello ${apt.fullName},`,
    '',
    `Warm greetings from ${center.businessName}! We are checking in on your wellness routine and "${apt.service}" goals.`,
    `Would you like to schedule a follow-up check-in during our Morning (${center.morningHours}) or Evening (${center.eveningHours}) sessions?`,
    '',
    'We are happy to support you!',
  ].join('\n');
}

export function generateEnquiryWhatsAppTemplate(
  enq: {
    name: string;
    subject: string;
  },
  template: EnquiryWhatsAppTemplateKey,
  lang: 'en' | 'hi',
  center: {
    businessName: string;
    hindiName: string;
    address: string;
    addressHi: string;
    morningHours: string;
    eveningHours: string;
  },
): string {
  if (lang === 'hi') {
    if (template === 'consultation_invite') {
      return [
        `नमस्ते ${enq.name} जी,`,
        '',
        `${center.hindiName} से संपर्क करने के लिए धन्यवाद। आप हमारे केंद्र पर आकर सामान्य वेलनेस जांच (BMI, बॉडी फैट%, BP) और व्यक्तिगत पोषण मार्गदर्शन प्राप्त कर सकते हैं।`,
        `सत्र समय: सुबह ${center.morningHours} | शाम ${center.eveningHours}`,
        `पता: ${center.addressHi}`,
        '',
        'आप किस दिन आना पसंद करेंगे?',
      ].join('\n');
    }
    return [
      `नमस्ते ${enq.name} जी,`,
      '',
      `"${enq.subject}" के संबंध में ${center.hindiName} से संपर्क करने के लिए धन्यवाद।`,
      `हमारे वेलनेस कोच आपकी सहायता के लिए उपलब्ध हैं (सुबह ${center.morningHours} / शाम ${center.eveningHours})। कृपया अपनी सुविधा के अनुसार सवाल पूछें या कॉल करें।`,
    ].join('\n');
  }

  if (template === 'consultation_invite') {
    return [
      `Hello ${enq.name},`,
      '',
      `Thank you for reaching out to ${center.businessName}. We would love to welcome you for a wellness checkup (BMI, body composition, BP awareness) and personalized nutrition guidance.`,
      `Center Hours: Morning ${center.morningHours} | Evening ${center.eveningHours}`,
      `Address: ${center.address}`,
      '',
      'Which day would you like to visit?',
    ].join('\n');
  }
  return [
    `Hello ${enq.name},`,
    '',
    `Thank you for contacting ${center.businessName} regarding "${enq.subject}".`,
    `Our wellness coach team is available during Morning (${center.morningHours}) and Evening (${center.eveningHours}) sessions to assist you. Please let us know how we can help!`,
  ].join('\n');
}

