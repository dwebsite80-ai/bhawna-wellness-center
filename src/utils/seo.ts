import { isSafeHttpOrRelativeUrl } from './validation';
import type {
  BusinessSettings,
  Language,
  PageSeoOverride,
  SeoSettings,
  SiteData,
} from '../types/wellness';

export interface StaticRouteSeoDefinition {
  path: string;
  labelEn: string;
  labelHi: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export const STATIC_PUBLIC_ROUTES: StaticRouteSeoDefinition[] = [
  {
    path: '/',
    labelEn: 'Home',
    labelHi: 'मुख्य पृष्ठ',
    titleEn: 'Bhawna Wellness Center Saharsa – Nutrition & Fitness',
    titleHi: 'भावना वेलनेस सेंटर सहरसा – पोषण एवं फिटनेस केंद्र',
    descriptionEn:
      'Wellness center in Saharsa at Shivpuri Dhala offering weight management, nutrition guidance, healthy breakfast, American Tea, and fitness coaching.',
    descriptionHi:
      'शिवपुरी ढाला, सहरसा स्थित भावना वेलनेस सेंटर में वजन प्रबंधन, व्यक्तिगत पोषण मार्गदर्शन, हेल्दी ब्रेकफास्ट, अमेरिकन टी और फिटनेस सहयोग।',
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    path: '/about',
    labelEn: 'About Us',
    labelHi: 'हमारे बारे में',
    titleEn: 'About Bhawna Wellness Center – Saharsa Nutrition Coaches',
    titleHi: 'भावना वेलनेस सेंटर के बारे में – सहरसा, बिहार',
    descriptionEn:
      'Meet our nutrition coaches at Bhawna Wellness Center Saharsa and discover our 80% Nutrition and 20% Exercise lifestyle philosophy for families.',
    descriptionHi:
      'भावना वेलनेस सेंटर सहरसा के वेलनेस कोच से मिलें और 80% पोषण एवं 20% व्यायाम पर आधारित हमारी संतुलित जीवनशैली को जानें।',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/services',
    labelEn: 'Services',
    labelHi: 'सेवाएं',
    titleEn: 'Wellness, Weight Loss & Nutrition Services in Saharsa',
    titleHi: 'सहरसा में वेलनेस, वजन प्रबंधन और पोषण सेवाएं',
    descriptionEn:
      'Explore weight loss, weight gain, weight management, fitness guidance, BMI & BP wellness checkups, healthy breakfast, and American Tea in Saharsa.',
    descriptionHi:
      'सहरसा में वेट लॉस, वेट गेन, वजन प्रबंधन, फिटनेस गाइडेंस, BMI व BP वेलनेस जांच, हेल्दी ब्रेकफास्ट और अमेरिकन टी सेवाओं की जानकारी।',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    path: '/programs',
    labelEn: 'Wellness Programs',
    labelHi: 'वेलनेस प्रोग्राम',
    titleEn: 'Weight Loss & Weight Gain Programs in Saharsa',
    titleHi: 'सहरसा में वेट लॉस और वेट गेन प्रोग्राम',
    descriptionEn:
      'Goal-based weight loss, weight gain, active fitness, and daily nutrition programs guided by wellness coaches at Bhawna Wellness Center Saharsa.',
    descriptionHi:
      'भावना वेलनेस सेंटर सहरसा में कोच के मार्गदर्शन में वेट लॉस, वेट गेन, फिटनेस और दैनिक पोषण प्रोग्राम देखें।',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    path: '/breakfast-tea',
    labelEn: 'Healthy Breakfast & Tea',
    labelHi: 'हेल्दी ब्रेकफास्ट और टी',
    titleEn: 'Healthy Breakfast & American Tea in Saharsa',
    titleHi: 'सहरसा में हेल्दी ब्रेकफास्ट और अमेरिकन टी',
    descriptionEn:
      'Visit Bhawna Wellness Center at Shivpuri Dhala, Saharsa for freshly prepared Healthy Breakfast shakes and refreshing American Tea during morning and evening hours.',
    descriptionHi:
      'शिवपुरी ढाला, सहरसा में सुबह और शाम के सत्रों में ताज़ा हेल्दी ब्रेकफास्ट शेक और अमेरिकन टी का आनंद लें।',
    changefreq: 'weekly',
    priority: '0.8',
  },
  {
    path: '/products',
    labelEn: 'Nutrition Products',
    labelHi: 'पोषण उत्पाद',
    titleEn: 'Nutrition Products & Trial Packs – Saharsa Center',
    titleHi: 'पोषण उत्पाद एवं ट्रायल पैक – भावना वेलनेस सहरसा',
    descriptionEn:
      'Discover authentic daily nutrition shakes, American Tea, hydration support, and trial packs at Bhawna Wellness Center, Shivpuri Dhala, Saharsa.',
    descriptionHi:
      'भावना वेलनेस सेंटर सहरसा में प्रामाणिक न्यूट्रिशन शेक, अमेरिकन टी और ट्रायल पैक के विकल्प देखें।',
    changefreq: 'weekly',
    priority: '0.8',
  },
  {
    path: '/tools',
    labelEn: 'Health Calculators',
    labelHi: 'हेल्थ कैलकुलेटर',
    titleEn: 'BMI, BMR & Calorie Calculators – Bhawna Wellness',
    titleHi: 'BMI, BMR और कैलोरी कैलकुलेटर – भावना वेलनेस',
    descriptionEn:
      'Free browser-based BMI, BMR, daily calories, healthy weight range, protein, water intake, and body fat awareness calculators from Bhawna Wellness Center.',
    descriptionHi:
      'निःशुल्क BMI, BMR, दैनिक कैलोरी, आदर्श वजन, प्रोटीन और पानी की आवश्यकता जानने के लिए आसान वेलनेस कैलकुलेटर।',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/assessment',
    labelEn: 'Wellness Assessment',
    labelHi: 'वेलनेस मूल्यांकन',
    titleEn: 'Lifestyle Wellness Assessment – Bhawna Wellness Saharsa',
    titleHi: 'व्यक्तिगत वेलनेस मूल्यांकन – भावना वेलनेस सहरसा',
    descriptionEn:
      'Take a quick 6-step lifestyle and nutrition habit checkup for instant general wellness feedback and personalized coaching options in Saharsa.',
    descriptionHi:
      'दैनिक पोषण और जीवनशैली आदतों के आधार पर सामान्य वेलनेस सुझाव पाने के लिए 6-चरणीय मूल्यांकन पूरा करें।',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/gallery',
    labelEn: 'Gallery',
    labelHi: 'गैलरी',
    titleEn: 'Center Photos & Community Gallery – Saharsa Wellness',
    titleHi: 'फोटो गैलरी – भावना वेलनेस सेंटर सहरसा',
    descriptionEn:
      'Browse real photographs from Bhawna Wellness Center in Shivpuri Dhala, Saharsa showing morning community sessions, coaches, and beverage preparation.',
    descriptionHi:
      'शिवपुरी ढाला, सहरसा स्थित भावना वेलनेस सेंटर के समुदाय सत्रों, वेलनेस कोच और केंद्र की वास्तविक तस्वीरें देखें।',
    changefreq: 'weekly',
    priority: '0.7',
  },
  {
    path: '/blog',
    labelEn: 'Wellness Blog',
    labelHi: 'वेलनेस ब्लॉग',
    titleEn: 'Nutrition & Healthy Habits Blog – Bhawna Wellness',
    titleHi: 'पोषण एवं स्वस्थ जीवन ब्लॉग – भावना वेलनेस सेंटर',
    descriptionEn:
      'Read practical bilingual articles on balanced nutrition, healthy breakfast routines, hydration, BMI awareness, and active living in Saharsa.',
    descriptionHi:
      'संतुलित पोषण, हेल्दी ब्रेकफास्ट, पर्याप्त जल सेवन, BMI जागरूकता और सक्रिय दिनचर्या पर हिंदी व अंग्रेजी में उपयोगी लेख पढ़ें।',
    changefreq: 'weekly',
    priority: '0.8',
  },
  {
    path: '/book',
    labelEn: 'Book Consultation',
    labelHi: 'परामर्श बुक करें',
    titleEn: 'Book Wellness Consultation in Saharsa – Bhawna Center',
    titleHi: 'सहरसा में वेलनेस परामर्श बुक करें – भावना वेलनेस',
    descriptionEn:
      'Schedule a wellness consultation in Saharsa at Shivpuri Dhala for nutrition guidance, weight management support, and morning or evening slots.',
    descriptionHi:
      'शिवपुरी ढाला, सहरसा में सुबह या शाम के सत्र के लिए अपना वेलनेस परामर्श और पोषण मार्गदर्शन स्लॉट बुक करें।',
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    path: '/contact',
    labelEn: 'Contact Us',
    labelHi: 'संपर्क करें',
    titleEn: 'Contact Bhawna Wellness Center – Shivpuri Dhala, Saharsa',
    titleHi: 'संपर्क करें – भावना वेलनेस सेंटर, शिवपुरी ढाला, सहरसा',
    descriptionEn:
      'Visit Shivpuri Dhala, Saharsa, Bihar 852201. Call +91 8084630340 or message on WhatsApp for morning (6:30–9:00 AM) and evening (4:00–7:00 PM) sessions.',
    descriptionHi:
      'पता: शिवपुरी ढाला, सहरसा, बिहार 852201। सुबह और शाम के वेलनेस सत्रों के लिए फ़ोन या व्हाट्सएप द्वारा संपर्क करें।',
    changefreq: 'monthly',
    priority: '0.9',
  },
  {
    path: '/faq',
    labelEn: 'FAQs',
    labelHi: 'सामान्य प्रश्न',
    titleEn: 'Frequently Asked Questions – Bhawna Wellness Saharsa',
    titleHi: 'अक्सर पूछे जाने वाले प्रश्न – भावना वेलनेस सहरसा',
    descriptionEn:
      'Find answers about center timings, nutrition guidance, wellness checkups, Healthy Breakfast, American Tea, and booking in Saharsa.',
    descriptionHi:
      'भावना वेलनेस सेंटर सहरसा के समय, पोषण मार्गदर्शन, हेल्दी ब्रेकफास्ट, अमेरिकन टी और परामर्श से जुड़े सामान्य प्रश्नों के उत्तर।',
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    path: '/privacy-policy',
    labelEn: 'Privacy Policy',
    labelHi: 'गोपनीयता नीति',
    titleEn: 'Privacy Policy – Bhawna Wellness Center Saharsa',
    titleHi: 'गोपनीयता नीति – भावना वेलनेस सेंटर सहरसा',
    descriptionEn:
      'Learn how Bhawna Wellness Center handles consultation requests, browser-based health calculators, and analytics preferences privately.',
    descriptionHi:
      'जानें कि भावना वेलनेस सेंटर आपके परामर्श अनुरोधों, हेल्थ कैलकुलेटर और गोपनीयता की सुरक्षा कैसे करता है।',
    changefreq: 'monthly',
    priority: '0.3',
  },
  {
    path: '/terms',
    labelEn: 'Terms & Conditions',
    labelHi: 'नियम एवं शर्तें',
    titleEn: 'Terms & Conditions – Bhawna Wellness Center Saharsa',
    titleHi: 'नियम एवं शर्तें – भावना वेलनेस सेंटर सहरसा',
    descriptionEn:
      'Terms and conditions covering consultation scheduling, independent nutrition coaching, and responsible website usage.',
    descriptionHi:
      'भावना वेलनेस सेंटर वेबसाइट और परामर्श बुकिंग के उपयोग से संबंधित नियम एवं शर्तें।',
    changefreq: 'monthly',
    priority: '0.3',
  },
  {
    path: '/health-disclaimer',
    labelEn: 'Health Disclaimer',
    labelHi: 'स्वास्थ्य अस्वीकरण',
    titleEn: 'Health Disclaimer – Bhawna Wellness Center Saharsa',
    titleHi: 'स्वास्थ्य अस्वीकरण – भावना वेलनेस सेंटर सहरसा',
    descriptionEn:
      'Important wellness disclaimer stating that nutrition coaching, screenings, and calculators support general lifestyle wellness, not medical care.',
    descriptionHi:
      'महत्वपूर्ण स्वास्थ्य अस्वीकरण: हमारा पोषण मार्गदर्शन और वेलनेस जांच केवल सामान्य स्वस्थ जीवनशैली सहयोग के लिए हैं।',
    changefreq: 'monthly',
    priority: '0.3',
  },
];

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  defaultTitleEn: 'Bhawna Wellness Center Saharsa – Nutrition & Fitness',
  defaultTitleHi: 'भावना वेलनेस सेंटर सहरसा – पोषण एवं फिटनेस केंद्र',
  defaultDescriptionEn:
    'Wellness center in Saharsa at Shivpuri Dhala offering personalized nutrition guidance, weight management, healthy breakfast, American Tea, and fitness coaching.',
  defaultDescriptionHi:
    'शिवपुरी ढाला, सहरसा स्थित भावना वेलनेस सेंटर में व्यक्तिगत पोषण मार्गदर्शन, वजन प्रबंधन, हेल्दी ब्रेकफास्ट, अमेरिकन टी और फिटनेस सहयोग।',
  socialImage: '/assets/aistudio/265_c54d3a65.jpeg',
  canonicalDomain: '',
  gaMeasurementId: '',
  gaEnabled: false,
  gaConsentRequired: true,
  gscVerificationCode: '',
  indexingEnabled: false,
  disallowPreviewHosts: true,
  pageOverrides: {},
};

export function normalizeCanonicalDomain(raw: unknown): string | null {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.protocol === 'http:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return null;
    }
    if (parsed.username || parsed.password || parsed.search || parsed.hash) return null;
    if (parsed.pathname && parsed.pathname !== '/') return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function normalizeGaMeasurementId(raw: unknown): string | null {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return '';
  return /^G-[A-Z0-9]{6,16}$/.test(trimmed) ? trimmed : null;
}

export function extractAndValidateGscCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Allow pasting either raw verification code or full Google <meta ... content="..."> tag
  let token = trimmed;
  if (trimmed.toLowerCase().includes('<meta')) {
    const match = /content\s*=\s*["']([^"']+)["']/i.exec(trimmed);
    token = match?.[1]?.trim() || '';
  }
  return /^[A-Za-z0-9_-]{8,128}$/.test(token) ? token : null;
}

export function isTemporaryPreviewHost(hostnameOrUrl: string): boolean {
  if (!hostnameOrUrl) return true;
  let host = hostnameOrUrl.trim().toLowerCase();
  try {
    if (host.includes('://')) {
      host = new URL(host).hostname.toLowerCase();
    } else if (host.includes(':')) {
      host = host.split(':')[0];
    }
  } catch {
    return true;
  }
  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.run.app') ||
    host.endsWith('.vercel.app') ||
    host === 'vercel.app' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local')
  ) {
    return true;
  }
  return false;
}

export function resolveEffectiveSeoSettings(siteData: SiteData): SeoSettings {
  const incoming = siteData.seo;
  if (!incoming) {
    return {
      ...DEFAULT_SEO_SETTINGS,
      socialImage: siteData.settings.heroImage || DEFAULT_SEO_SETTINGS.socialImage,
    };
  }
  return {
    defaultTitleEn: incoming.defaultTitleEn || DEFAULT_SEO_SETTINGS.defaultTitleEn,
    defaultTitleHi: incoming.defaultTitleHi || DEFAULT_SEO_SETTINGS.defaultTitleHi,
    defaultDescriptionEn:
      incoming.defaultDescriptionEn || DEFAULT_SEO_SETTINGS.defaultDescriptionEn,
    defaultDescriptionHi:
      incoming.defaultDescriptionHi || DEFAULT_SEO_SETTINGS.defaultDescriptionHi,
    socialImage:
      incoming.socialImage && isSafeHttpOrRelativeUrl(incoming.socialImage)
        ? incoming.socialImage
        : siteData.settings.heroImage || DEFAULT_SEO_SETTINGS.socialImage,
    canonicalDomain: normalizeCanonicalDomain(incoming.canonicalDomain) || '',
    gaMeasurementId: normalizeGaMeasurementId(incoming.gaMeasurementId) || '',
    gaEnabled: Boolean(incoming.gaEnabled),
    gaConsentRequired: incoming.gaConsentRequired !== false,
    gscVerificationCode: extractAndValidateGscCode(incoming.gscVerificationCode) || '',
    indexingEnabled: Boolean(incoming.indexingEnabled),
    disallowPreviewHosts: incoming.disallowPreviewHosts !== false,
    pageOverrides: incoming.pageOverrides || {},
  };
}

export function normalizeRoutePath(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return clean.replace(/\/+$/, '') || '/';
}

export function resolveCanonicalBase(seo: SeoSettings, requestOrigin: string): string {
  if (seo.canonicalDomain) return seo.canonicalDomain;
  const normalized = normalizeCanonicalDomain(requestOrigin);
  return normalized || 'http://localhost:3000';
}

export function resolveAbsoluteAssetUrl(urlOrPath: string, baseUrl: string): string {
  const clean = (urlOrPath || '').trim();
  if (!clean || !isSafeHttpOrRelativeUrl(clean)) {
    return `${baseUrl}${DEFAULT_SEO_SETTINGS.socialImage}`;
  }
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${baseUrl}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

export function isEnvironmentIndexable(seo: SeoSettings, requestOrigin: string): boolean {
  if (!seo.indexingEnabled) return false;
  if (seo.disallowPreviewHosts && isTemporaryPreviewHost(requestOrigin)) {
    return false;
  }
  return true;
}

function buildOpeningHoursSpec(settings: BusinessSettings) {
  const parseHoursRange = (raw: string, fallbackOpen: string, fallbackClose: string) => {
    const m = /(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–—-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(raw);
    if (!m) return { opens: fallbackOpen, closes: fallbackClose };
    const to24 = (hhStr: string, mmStr: string, meridiem: string) => {
      let hh = Number(hhStr) % 12;
      if (meridiem.toUpperCase() === 'PM') hh += 12;
      return `${String(hh).padStart(2, '0')}:${mmStr}`;
    };
    return {
      opens: to24(m[1], m[2], m[3]),
      closes: to24(m[4], m[5], m[6]),
    };
  };

  const morning = parseHoursRange(settings.morningHours, '06:30', '09:00');
  const evening = parseHoursRange(settings.eveningHours, '16:00', '19:00');
  const allDays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  return [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: allDays,
      opens: morning.opens,
      closes: morning.closes,
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: allDays,
      opens: evening.opens,
      closes: evening.closes,
    },
  ];
}

function buildCoreBusinessEntities(
  siteData: SiteData,
  baseUrl: string,
  socialImageAbs: string,
): Record<string, unknown>[] {
  const { settings } = siteData;
  const sameAs = [
    settings.googleBusinessProfileUrl,
    settings.instagramUrl,
    settings.facebookUrl,
    settings.youtubeUrl,
  ].filter((u) => Boolean(u && /^https?:\/\//i.test(u.trim())));

  const logoAbs = resolveAbsoluteAssetUrl(
    settings.logoUrl || '/assets/aistudio/Symmetrical_Leaf_Wellness_Emblem_819f7e1b.png',
    baseUrl,
  );
  const phoneDigits = settings.primaryPhone.replace(/[^\d+]/g, '') || '+918084630340';
  const secDigits = settings.secondaryPhone.replace(/[^\d+]/g, '');

  const localBusiness: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    '@id': `${baseUrl}/#localbusiness`,
    name: settings.businessName,
    alternateName: settings.hindiName,
    url: `${baseUrl}/`,
    image: socialImageAbs,
    logo: logoAbs,
    description:
      'Wellness center in Shivpuri Dhala, Saharsa offering personalized nutrition guidance, weight management, healthy breakfast, American Tea, and fitness coaching.',
    slogan: settings.taglineEn,
    telephone: secDigits ? [phoneDigits, secDigits] : phoneDigits,
    hasMap: settings.googleMapsUrl || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Shivpuri Dhala',
      addressLocality: 'Saharsa',
      addressRegion: 'Bihar',
      postalCode: '852201',
      addressCountry: 'IN',
    },
    openingHoursSpecification: buildOpeningHoursSpec(settings),
    areaServed: [
      { '@type': 'City', name: 'Saharsa' },
      { '@type': 'State', name: 'Bihar' },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const organization: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: settings.businessName,
    alternateName: settings.hindiName,
    url: `${baseUrl}/`,
    logo: logoAbs,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: phoneDigits,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const website: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: `${baseUrl}/`,
    name: settings.businessName,
    alternateName: settings.hindiName,
    inLanguage: ['en-IN', 'hi-IN'],
    publisher: { '@id': `${baseUrl}/#organization` },
  };

  return [localBusiness, organization, website];
}

function buildBreadcrumbList(
  baseUrl: string,
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

export interface ResolvedPageSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogUrl: string;
  ogSiteName: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  articlePublishedTime?: string;
  gscVerificationCode: string;
  isKnownRoute: boolean;
  isAdmin: boolean;
  jsonLd: Record<string, unknown>[];
}

export function resolvePageSeo(params: {
  pathname: string;
  lang: Language;
  siteData: SiteData;
  requestOrigin: string;
  overrideTitle?: string;
  overrideDescription?: string;
  forceNoindex?: boolean;
}): ResolvedPageSeo {
  const path = normalizeRoutePath(params.pathname);
  const lang = params.lang;
  const seo = resolveEffectiveSeoSettings(params.siteData);
  const baseUrl = resolveCanonicalBase(seo, params.requestOrigin);
  const envIndexable = isEnvironmentIndexable(seo, params.requestOrigin);
  const defaultSocialImage = resolveAbsoluteAssetUrl(seo.socialImage, baseUrl);
  const ogSiteName = lang === 'hi' ? params.siteData.settings.hindiName : params.siteData.settings.businessName;
  const ogLocale = lang === 'hi' ? 'hi_IN' : 'en_IN';
  const ogLocaleAlternate = lang === 'hi' ? 'en_IN' : 'hi_IN';

  // Admin Console (always noindex, nofollow, noarchive)
  if (path === '/admin' || path.startsWith('/admin/')) {
    return {
      title: `Admin Dashboard – ${params.siteData.settings.businessName}`,
      description: 'Protected administration console for Bhawna Wellness Center.',
      canonicalUrl: `${baseUrl}/admin`,
      robots: 'noindex, nofollow, noarchive',
      ogType: 'website',
      ogImage: defaultSocialImage,
      ogUrl: `${baseUrl}/admin`,
      ogSiteName: params.siteData.settings.businessName,
      ogLocale: 'en_IN',
      ogLocaleAlternate: 'hi_IN',
      gscVerificationCode: '',
      isKnownRoute: true,
      isAdmin: true,
      jsonLd: [],
    };
  }

  // Dynamic Service Detail: /services/:slug
  if (path.startsWith('/services/')) {
    const slug = path.slice('/services/'.length);
    const service = params.siteData.services.find((s) => s.slug === slug && s.published !== false);
    if (!service) {
      return {
        title: `Service Not Found – ${params.siteData.settings.businessName}`,
        description: seo.defaultDescriptionEn,
        canonicalUrl: `${baseUrl}${path}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: defaultSocialImage,
        ogUrl: `${baseUrl}${path}`,
        ogSiteName,
        ogLocale,
        ogLocaleAlternate,
        gscVerificationCode: seo.gscVerificationCode,
        isKnownRoute: false,
        isAdmin: false,
        jsonLd: [],
      };
    }

    const title =
      params.overrideTitle ||
      (lang === 'hi'
        ? `${service.titleHi} (सहरसा) – ${params.siteData.settings.hindiName}`
        : `${service.titleEn} in Saharsa – ${params.siteData.settings.businessName}`);
    const description =
      params.overrideDescription || (lang === 'hi' ? service.shortDescHi : service.shortDescEn);
    const ogImage = resolveAbsoluteAssetUrl(service.image || seo.socialImage, baseUrl);
    const canonicalUrl = `${baseUrl}/services/${service.slug}`;

    const serviceSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: lang === 'hi' ? service.titleHi : service.titleEn,
      alternateName: lang === 'hi' ? service.titleEn : service.titleHi,
      description,
      serviceType: 'Wellness and Nutrition Consultation',
      provider: { '@id': `${baseUrl}/#localbusiness` },
      areaServed: { '@type': 'City', name: 'Saharsa' },
      image: ogImage,
      url: canonicalUrl,
    };

    const jsonLd: Record<string, unknown>[] = [
      ...buildCoreBusinessEntities(params.siteData, baseUrl, defaultSocialImage),
      serviceSchema,
      buildBreadcrumbList(baseUrl, [
        { name: lang === 'hi' ? 'मुख्य पृष्ठ' : 'Home', path: '/' },
        { name: lang === 'hi' ? 'सेवाएं' : 'Services', path: '/services' },
        { name: lang === 'hi' ? service.titleHi : service.titleEn, path: `/services/${service.slug}` },
      ]),
    ];

    if (service.faqs.length > 0) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: service.faqs.map((f) => ({
          '@type': 'Question',
          name: lang === 'hi' ? f.qHi : f.qEn,
          acceptedAnswer: {
            '@type': 'Answer',
            text: lang === 'hi' ? f.aHi : f.aEn,
          },
        })),
      });
    }

    return {
      title,
      description,
      canonicalUrl,
      robots: envIndexable && !params.forceNoindex ? 'index, follow' : 'noindex, nofollow',
      ogType: 'website',
      ogImage,
      ogUrl: canonicalUrl,
      ogSiteName,
      ogLocale,
      ogLocaleAlternate,
      gscVerificationCode: seo.gscVerificationCode,
      isKnownRoute: true,
      isAdmin: false,
      jsonLd,
    };
  }

  // Dynamic Product Detail: /products/:slug
  if (path.startsWith('/products/')) {
    const slug = path.slice('/products/'.length);
    const product = params.siteData.products.find((p) => p.slug === slug && p.published !== false);
    if (!product) {
      return {
        title: `Product Not Found – ${params.siteData.settings.businessName}`,
        description: seo.defaultDescriptionEn,
        canonicalUrl: `${baseUrl}${path}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: defaultSocialImage,
        ogUrl: `${baseUrl}${path}`,
        ogSiteName,
        ogLocale,
        ogLocaleAlternate,
        gscVerificationCode: seo.gscVerificationCode,
        isKnownRoute: false,
        isAdmin: false,
        jsonLd: [],
      };
    }

    const title =
      params.overrideTitle ||
      (lang === 'hi'
        ? `${product.nameHi} – ${params.siteData.settings.hindiName}`
        : `${product.nameEn} – ${params.siteData.settings.businessName} Saharsa`);
    const description =
      params.overrideDescription || (lang === 'hi' ? product.descriptionHi : product.descriptionEn);
    const ogImage = resolveAbsoluteAssetUrl(product.image || seo.socialImage, baseUrl);
    const canonicalUrl = `${baseUrl}/products/${product.slug}`;

    const numericPriceMatch = product.price ? /\d+/.exec(product.price.replace(/,/g, '')) : null;
    const productSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: lang === 'hi' ? product.nameHi : product.nameEn,
      alternateName: lang === 'hi' ? product.nameEn : product.nameHi,
      category: product.category,
      description,
      image: ogImage,
      url: canonicalUrl,
      brand: {
        '@type': 'Brand',
        name: params.siteData.settings.businessName,
      },
      ...(numericPriceMatch
        ? {
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: numericPriceMatch[0],
              availability: 'https://schema.org/InStoreOnly',
              url: canonicalUrl,
            },
          }
        : {}),
    };

    return {
      title,
      description,
      canonicalUrl,
      robots: envIndexable && !params.forceNoindex ? 'index, follow' : 'noindex, nofollow',
      ogType: 'website',
      ogImage,
      ogUrl: canonicalUrl,
      ogSiteName,
      ogLocale,
      ogLocaleAlternate,
      gscVerificationCode: seo.gscVerificationCode,
      isKnownRoute: true,
      isAdmin: false,
      jsonLd: [
        ...buildCoreBusinessEntities(params.siteData, baseUrl, defaultSocialImage),
        productSchema,
        buildBreadcrumbList(baseUrl, [
          { name: lang === 'hi' ? 'मुख्य पृष्ठ' : 'Home', path: '/' },
          { name: lang === 'hi' ? 'पोषण उत्पाद' : 'Products', path: '/products' },
          { name: lang === 'hi' ? product.nameHi : product.nameEn, path: `/products/${product.slug}` },
        ]),
      ],
    };
  }

  // Dynamic Blog Post Detail: /blog/:slug
  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length);
    const post = params.siteData.blogPosts.find((b) => b.slug === slug && b.published !== false);
    if (!post) {
      return {
        title: `Article Not Found – ${params.siteData.settings.businessName}`,
        description: seo.defaultDescriptionEn,
        canonicalUrl: `${baseUrl}${path}`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: defaultSocialImage,
        ogUrl: `${baseUrl}${path}`,
        ogSiteName,
        ogLocale,
        ogLocaleAlternate,
        gscVerificationCode: seo.gscVerificationCode,
        isKnownRoute: false,
        isAdmin: false,
        jsonLd: [],
      };
    }

    const title =
      params.overrideTitle ||
      (lang === 'hi'
        ? `${post.titleHi} – ${params.siteData.settings.hindiName}`
        : `${post.titleEn} – ${params.siteData.settings.businessName}`);
    const description =
      params.overrideDescription || (lang === 'hi' ? post.excerptHi : post.excerptEn);
    const ogImage = resolveAbsoluteAssetUrl(post.coverImage || seo.socialImage, baseUrl);
    const canonicalUrl = `${baseUrl}/blog/${post.slug}`;

    const blogPosting: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: lang === 'hi' ? post.titleHi : post.titleEn,
      alternativeHeadline: lang === 'hi' ? post.titleEn : post.titleHi,
      description,
      image: ogImage,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      articleSection: post.category,
      inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
      mainEntityOfPage: canonicalUrl,
      author: {
        '@type': 'Organization',
        name: params.siteData.settings.businessName,
        url: `${baseUrl}/`,
      },
      publisher: { '@id': `${baseUrl}/#organization` },
    };

    return {
      title,
      description,
      canonicalUrl,
      robots: envIndexable && !params.forceNoindex ? 'index, follow' : 'noindex, nofollow',
      ogType: 'article',
      ogImage,
      ogUrl: canonicalUrl,
      ogSiteName,
      ogLocale,
      ogLocaleAlternate,
      articlePublishedTime: post.publishedAt,
      gscVerificationCode: seo.gscVerificationCode,
      isKnownRoute: true,
      isAdmin: false,
      jsonLd: [
        ...buildCoreBusinessEntities(params.siteData, baseUrl, defaultSocialImage),
        blogPosting,
        buildBreadcrumbList(baseUrl, [
          { name: lang === 'hi' ? 'मुख्य पृष्ठ' : 'Home', path: '/' },
          { name: lang === 'hi' ? 'ब्लॉग' : 'Blog', path: '/blog' },
          { name: lang === 'hi' ? post.titleHi : post.titleEn, path: `/blog/${post.slug}` },
        ]),
      ],
    };
  }

  // Static known routes
  const staticDef = STATIC_PUBLIC_ROUTES.find((r) => r.path === path);
  if (!staticDef) {
    return {
      title: `Page Not Found – ${params.siteData.settings.businessName}`,
      description: 'The requested page could not be found on Bhawna Wellness Center Saharsa.',
      canonicalUrl: `${baseUrl}${path}`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: defaultSocialImage,
      ogUrl: `${baseUrl}${path}`,
      ogSiteName,
      ogLocale,
      ogLocaleAlternate,
      gscVerificationCode: seo.gscVerificationCode,
      isKnownRoute: false,
      isAdmin: false,
      jsonLd: [],
    };
  }

  const override: PageSeoOverride | undefined = seo.pageOverrides[path];
  const isHome = path === '/';
  const rawTitle =
    params.overrideTitle ||
    (lang === 'hi'
      ? override?.titleHi || (isHome ? seo.defaultTitleHi : staticDef.titleHi)
      : override?.titleEn || (isHome ? seo.defaultTitleEn : staticDef.titleEn));

  const rawDesc =
    params.overrideDescription ||
    (lang === 'hi'
      ? override?.descriptionHi || (isHome ? seo.defaultDescriptionHi : staticDef.descriptionHi)
      : override?.descriptionEn || (isHome ? seo.defaultDescriptionEn : staticDef.descriptionEn));

  const pageNoindex = Boolean(override?.noindex || params.forceNoindex);
  const canonicalUrl = `${baseUrl}${path === '/' ? '/' : path}`;
  const jsonLd: Record<string, unknown>[] = buildCoreBusinessEntities(
    params.siteData,
    baseUrl,
    defaultSocialImage,
  );

  if (!isHome) {
    jsonLd.push(
      buildBreadcrumbList(baseUrl, [
        { name: lang === 'hi' ? 'मुख्य पृष्ठ' : 'Home', path: '/' },
        { name: lang === 'hi' ? staticDef.labelHi : staticDef.labelEn, path: staticDef.path },
      ]),
    );
  }

  if (path === '/services' && params.siteData.services.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Wellness Consultation & Nutrition Services in Saharsa',
      provider: { '@id': `${baseUrl}/#localbusiness` },
      areaServed: { '@type': 'City', name: 'Saharsa' },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Wellness & Nutrition Services',
        itemListElement: params.siteData.services
          .filter((s) => s.published !== false)
          .map((s) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: lang === 'hi' ? s.titleHi : s.titleEn,
              url: `${baseUrl}/services/${s.slug}`,
            },
          })),
      },
    });
  }

  if (path === '/faq' && params.siteData.faqs.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: params.siteData.faqs
        .filter((f) => f.published !== false)
        .map((f) => ({
          '@type': 'Question',
          name: lang === 'hi' ? f.questionHi : f.questionEn,
          acceptedAnswer: {
            '@type': 'Answer',
            text: lang === 'hi' ? f.answerHi : f.answerEn,
          },
        })),
    });
  }

  return {
    title: rawTitle,
    description: rawDesc,
    canonicalUrl,
    robots: envIndexable && !pageNoindex ? 'index, follow' : 'noindex, nofollow',
    ogType: 'website',
    ogImage: defaultSocialImage,
    ogUrl: canonicalUrl,
    ogSiteName,
    ogLocale,
    ogLocaleAlternate,
    gscVerificationCode: seo.gscVerificationCode,
    isKnownRoute: true,
    isAdmin: false,
    jsonLd,
  };
}

export function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildXmlSitemap(siteData: SiteData, requestOrigin: string): string {
  const seo = resolveEffectiveSeoSettings(siteData);
  const baseUrl = resolveCanonicalBase(seo, requestOrigin);
  const todayIso = new Date().toISOString().slice(0, 10);

  const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [];

  for (const route of STATIC_PUBLIC_ROUTES) {
    const override = seo.pageOverrides[route.path];
    if (override?.noindex) continue;
    entries.push({
      loc: `${baseUrl}${route.path === '/' ? '/' : route.path}`,
      lastmod: todayIso,
      changefreq: route.changefreq,
      priority: route.priority,
    });
  }

  for (const srv of siteData.services) {
    if (!srv.published || !srv.slug) continue;
    entries.push({
      loc: `${baseUrl}/services/${encodeURIComponent(srv.slug)}`,
      lastmod: todayIso,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  for (const prod of siteData.products) {
    if (!prod.published || !prod.slug) continue;
    entries.push({
      loc: `${baseUrl}/products/${encodeURIComponent(prod.slug)}`,
      lastmod: todayIso,
      changefreq: 'weekly',
      priority: '0.7',
    });
  }

  for (const post of siteData.blogPosts) {
    if (!post.published || !post.slug) continue;
    entries.push({
      loc: `${baseUrl}/blog/${encodeURIComponent(post.slug)}`,
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt) ? post.publishedAt : todayIso,
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  const urlNodes = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n    <changefreq>${escapeXml(entry.changefreq)}</changefreq>\n    <priority>${escapeXml(entry.priority)}</priority>\n  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;
}

export function buildRobotsTxt(siteData: SiteData, requestOrigin: string): string {
  const seo = resolveEffectiveSeoSettings(siteData);
  const indexable = isEnvironmentIndexable(seo, requestOrigin);
  if (!indexable) {
    return [
      '# Search engine indexing is disabled for this preview/staging environment.',
      'User-agent: *',
      'Disallow: /',
      '',
    ].join('\n');
  }

  const baseUrl = resolveCanonicalBase(seo, requestOrigin);
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');
}
