export type Language = 'en' | 'hi';

export type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled';

export interface BusinessSettings {
  businessName: string;
  hindiName: string;
  logoUrl?: string;
  taglineEn: string;
  taglineHi: string;
  secondaryTaglineEn: string;
  secondaryTaglineHi: string;
  address: string;
  addressHi: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string; // digits only with country code e.g. 918084630340
  morningHours: string;
  eveningHours: string;
  allAgeNoteEn: string;
  allAgeNoteHi: string;
  googleMapsUrl: string;
  googleBusinessProfileUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  heroHeadlineEn: string;
  heroHeadlineHi: string;
  heroSubtextEn: string;
  heroSubtextHi: string;
  heroImage: string;
  aboutImage: string;
  breakfastImage: string;
  teaImage: string;
  independentAssociateNoticeEn: string;
  independentAssociateNoticeHi: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  shortDescEn: string;
  shortDescHi: string;
  fullDescEn: string;
  fullDescHi: string;
  objectivesEn: string[];
  objectivesHi: string[];
  suitableForEn: string;
  suitableForHi: string;
  faqs: Array<{ qEn: string; qHi: string; aEn: string; aHi: string }>;
  image: string;
  iconName: string;
  published: boolean;
  featured: boolean;
}

export interface WellnessProgram {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  overviewEn: string;
  overviewHi: string;
  objectivesEn: string[];
  objectivesHi: string[];
  audienceEn: string;
  audienceHi: string;
  processEn: string[];
  processHi: string[];
  durationLabel?: string;
  priceLabel?: string;
  image: string;
  published: boolean;
}

export interface NutritionProduct {
  id: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  category: string;
  descriptionEn: string;
  descriptionHi: string;
  highlightsEn: string[];
  highlightsHi: string[];
  servingNoteEn: string;
  servingNoteHi: string;
  price?: string;
  image: string;
  published: boolean;
}

export interface MediaAsset {
  id: string;
  url: string;
  captionEn: string;
  captionHi: string;
  altText: string;
  category:
    | 'Wellness Center'
    | 'Interior'
    | 'Healthy Breakfast'
    | 'American Tea'
    | 'Nutrition Products'
    | 'Fitness Activities'
    | 'Wellness Events'
    | 'Team'
    | 'Customer Journeys';
  placement: string;
  aspectRatio: '4:3' | '3:4' | '16:9' | '1:1';
  visibility?: 'public' | 'private';
  storageBucket?: string;
  storagePath?: string;
  published: boolean;
  order: number;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  date: string;
  commentEn: string;
  commentHi: string;
  programTag: string;
  photoUrl?: string;
  published: boolean;
}

export interface TransformationItem {
  id: string;
  customerName: string;
  focusArea: string;
  timeframe: string;
  storyEn: string;
  storyHi: string;
  beforeImage: string;
  afterImage: string;
  permissionConfirmed: boolean;
  published: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  excerptEn: string;
  excerptHi: string;
  contentEn: string[];
  contentHi: string[];
  category:
    | 'Healthy Lifestyle'
    | 'Nutrition'
    | 'Fitness'
    | 'Weight Management'
    | 'Healthy Habits'
    | 'General Wellness';
  coverImage: string;
  publishedAt: string;
  readMinutes: number;
  featured: boolean;
  published: boolean;
}

export interface FaqItem {
  id: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
  category: string;
  published: boolean;
}

export interface OfferItem {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  priceLabel: string;
  detailsEn: string[];
  detailsHi: string[];
  validUntil?: string;
  image?: string;
  published: boolean;
}

export interface AppointmentRecord {
  id: string;
  bookingRef?: string;
  fullName: string;
  mobileNumber: string;
  customerEmail?: string;
  service: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  consent: boolean;
  status: AppointmentStatus;
  createdAt: string;
  notes?: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  resolved: boolean;
}

export type NotificationType = 'appointment' | 'enquiry';

export type EmailDeliveryStatus = 'idle' | 'sent' | 'failed' | 'skipped';

export interface AdminNotificationItem {
  id: string;
  eventKey: string;
  type: NotificationType;
  referenceId: string;
  customerName: string;
  summary: string;
  recordStatus: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface NotificationSettings {
  ownerEmail: string;
  emailEnabled: boolean;
  notifyOnBooking: boolean;
  notifyOnEnquiry: boolean;
  customerConfirmationEnabled: boolean;
  lastEmailStatus: EmailDeliveryStatus;
  lastEmailAt?: string;
  lastEmailError: string;
}

export interface NotificationDeliveryLogItem {
  id: string;
  dedupeKey: string;
  channel: 'email';
  notificationType:
    | 'owner_booking'
    | 'owner_enquiry'
    | 'customer_booking_confirmation'
    | 'test_email';
  referenceId: string;
  recipientMasked: string;
  subject: string;
  status: 'sent' | 'failed' | 'skipped';
  providerMessageId?: string;
  errorMessage?: string;
  createdAt: string;
}

export interface NotificationEnvStatus {
  resendConfigured: boolean;
  fromEmailConfigured: boolean;
  fromEmailPreview: string;
  schemaReady: boolean;
}

export interface PageSeoOverride {
  titleEn?: string;
  titleHi?: string;
  descriptionEn?: string;
  descriptionHi?: string;
  noindex?: boolean;
}

export interface SeoSettings {
  defaultTitleEn: string;
  defaultTitleHi: string;
  defaultDescriptionEn: string;
  defaultDescriptionHi: string;
  socialImage: string;
  canonicalDomain: string;
  gaMeasurementId: string;
  gaEnabled: boolean;
  gaConsentRequired: boolean;
  gscVerificationCode: string;
  indexingEnabled: boolean;
  disallowPreviewHosts: boolean;
  pageOverrides: Record<string, PageSeoOverride>;
}

export interface SeoEnvStatus {
  schemaReady: boolean;
}

export interface SiteData {
  settings: BusinessSettings;
  seo?: SeoSettings;
  services: ServiceItem[];
  programs: WellnessProgram[];
  products: NutritionProduct[];
  media: MediaAsset[];
  reviews: ReviewItem[];
  transformations: TransformationItem[];
  blogPosts: BlogPost[];
  faqs: FaqItem[];
  offers: OfferItem[];
}


