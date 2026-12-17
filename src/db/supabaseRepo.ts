import crypto from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  PRIVATE_MEDIA_BUCKET,
  PUBLIC_MEDIA_BUCKET,
} from './supabaseClient';
import { INITIAL_SITE_DATA } from '../data/seedContent';
import type {
  AdminNotificationItem,
  AppointmentRecord,
  AppointmentStatus,
  BlogPost,
  BusinessSettings,
  ContactEnquiry,
  EmailDeliveryStatus,
  FaqItem,
  MediaAsset,
  NotificationDeliveryLogItem,
  NotificationSettings,
  NotificationType,
  NutritionProduct,
  OfferItem,
  PageSeoOverride,
  ReviewItem,
  SeoSettings,
  ServiceItem,
  SiteData,
  TransformationItem,
  WellnessProgram,
} from '../types/wellness';
import {
  createDeliveryLogId,
  DEFAULT_NOTIFICATION_SETTINGS,
} from '../services/notificationsService';
import { DEFAULT_SEO_SETTINGS } from '../utils/seo';

const CATEGORY_HI_MAP: Record<string, string> = {
  'Healthy Breakfast': 'हेल्दी ब्रेकफास्ट',
  'American Tea & Beverages': 'अमेरिकन टी और पेय',
  'Trial & Starter Packs': 'ट्रायल और स्टार्टर पैक',
  'Nutrition Support': 'न्यूट्रिशन सहायता',
};

export function slugifyCategory(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'general';
}

export function generateBookingRef(preferredDate?: string): string {
  const datePart = (preferredDate || new Date().toISOString().slice(0, 10)).replace(/-/g, '');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `BWC-${datePart}-${rand}`;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map((v) => String(v)) : [];
}

function mapSettingsFromRow(row: Record<string, unknown> | null): BusinessSettings {
  if (!row) return structuredClone(INITIAL_SITE_DATA.settings);
  return {
    businessName: String(row.business_name || INITIAL_SITE_DATA.settings.businessName),
    hindiName: String(row.hindi_name || INITIAL_SITE_DATA.settings.hindiName),
    logoUrl: String(row.logo_url || ''),
    taglineEn: String(row.tagline_en || INITIAL_SITE_DATA.settings.taglineEn),
    taglineHi: String(row.tagline_hi || INITIAL_SITE_DATA.settings.taglineHi),
    secondaryTaglineEn: String(row.secondary_tagline_en || INITIAL_SITE_DATA.settings.secondaryTaglineEn),
    secondaryTaglineHi: String(row.secondary_tagline_hi || INITIAL_SITE_DATA.settings.secondaryTaglineHi),
    address: String(row.address || INITIAL_SITE_DATA.settings.address),
    addressHi: String(row.address_hi || INITIAL_SITE_DATA.settings.addressHi),
    primaryPhone: String(row.primary_phone || INITIAL_SITE_DATA.settings.primaryPhone),
    secondaryPhone: String(row.secondary_phone || INITIAL_SITE_DATA.settings.secondaryPhone),
    whatsappNumber: String(row.whatsapp_number || INITIAL_SITE_DATA.settings.whatsappNumber),
    morningHours: String(row.morning_hours || INITIAL_SITE_DATA.settings.morningHours),
    eveningHours: String(row.evening_hours || INITIAL_SITE_DATA.settings.eveningHours),
    allAgeNoteEn: String(row.all_age_note_en || INITIAL_SITE_DATA.settings.allAgeNoteEn),
    allAgeNoteHi: String(row.all_age_note_hi || INITIAL_SITE_DATA.settings.allAgeNoteHi),
    googleMapsUrl: String(row.google_maps_url || INITIAL_SITE_DATA.settings.googleMapsUrl),
    googleBusinessProfileUrl: String(row.google_business_profile_url || ''),
    instagramUrl: String(row.instagram_url || ''),
    facebookUrl: String(row.facebook_url || ''),
    youtubeUrl: String(row.youtube_url || ''),
    heroHeadlineEn: String(row.hero_headline_en || INITIAL_SITE_DATA.settings.heroHeadlineEn),
    heroHeadlineHi: String(row.hero_headline_hi || INITIAL_SITE_DATA.settings.heroHeadlineHi),
    heroSubtextEn: String(row.hero_subtext_en || INITIAL_SITE_DATA.settings.heroSubtextEn),
    heroSubtextHi: String(row.hero_subtext_hi || INITIAL_SITE_DATA.settings.heroSubtextHi),
    heroImage: String(row.hero_image || INITIAL_SITE_DATA.settings.heroImage),
    aboutImage: String(row.about_image || INITIAL_SITE_DATA.settings.aboutImage),
    breakfastImage: String(row.breakfast_image || INITIAL_SITE_DATA.settings.breakfastImage),
    teaImage: String(row.tea_image || INITIAL_SITE_DATA.settings.teaImage),
    independentAssociateNoticeEn: String(
      row.independent_associate_notice_en || INITIAL_SITE_DATA.settings.independentAssociateNoticeEn,
    ),
    independentAssociateNoticeHi: String(
      row.independent_associate_notice_hi || INITIAL_SITE_DATA.settings.independentAssociateNoticeHi,
    ),
  };
}

export function mapSettingsToRow(s: BusinessSettings) {
  return {
    id: 'default',
    business_name: s.businessName,
    hindi_name: s.hindiName,
    logo_url: s.logoUrl || '',
    tagline_en: s.taglineEn,
    tagline_hi: s.taglineHi,
    secondary_tagline_en: s.secondaryTaglineEn,
    secondary_tagline_hi: s.secondaryTaglineHi,
    address: s.address,
    address_hi: s.addressHi,
    primary_phone: s.primaryPhone,
    secondary_phone: s.secondaryPhone,
    whatsapp_number: s.whatsappNumber,
    morning_hours: s.morningHours,
    evening_hours: s.eveningHours,
    all_age_note_en: s.allAgeNoteEn,
    all_age_note_hi: s.allAgeNoteHi,
    google_maps_url: s.googleMapsUrl,
    google_business_profile_url: s.googleBusinessProfileUrl || '',
    instagram_url: s.instagramUrl || '',
    facebook_url: s.facebookUrl || '',
    youtube_url: s.youtubeUrl || '',
    hero_headline_en: s.heroHeadlineEn,
    hero_headline_hi: s.heroHeadlineHi,
    hero_subtext_en: s.heroSubtextEn,
    hero_subtext_hi: s.heroSubtextHi,
    hero_image: s.heroImage,
    about_image: s.aboutImage,
    breakfast_image: s.breakfastImage,
    tea_image: s.teaImage,
    independent_associate_notice_en: s.independentAssociateNoticeEn,
    independent_associate_notice_hi: s.independentAssociateNoticeHi,
  };
}

function mapServiceFromRow(r: Record<string, unknown>): ServiceItem {
  return {
    id: String(r.id),
    slug: String(r.slug),
    titleEn: String(r.title_en),
    titleHi: String(r.title_hi),
    shortDescEn: String(r.short_desc_en),
    shortDescHi: String(r.short_desc_hi),
    fullDescEn: String(r.full_desc_en),
    fullDescHi: String(r.full_desc_hi),
    objectivesEn: asStringArray(r.objectives_en),
    objectivesHi: asStringArray(r.objectives_hi),
    suitableForEn: String(r.suitable_for_en),
    suitableForHi: String(r.suitable_for_hi),
    faqs: Array.isArray(r.faqs) ? (r.faqs as ServiceItem['faqs']) : [],
    image: String(r.image || ''),
    iconName: String(r.icon_name || 'Activity'),
    published: Boolean(r.published),
    featured: Boolean(r.featured),
  };
}

function mapProgramFromRow(r: Record<string, unknown>): WellnessProgram {
  return {
    id: String(r.id),
    slug: String(r.slug),
    titleEn: String(r.title_en),
    titleHi: String(r.title_hi),
    overviewEn: String(r.overview_en),
    overviewHi: String(r.overview_hi),
    objectivesEn: asStringArray(r.objectives_en),
    objectivesHi: asStringArray(r.objectives_hi),
    audienceEn: String(r.audience_en),
    audienceHi: String(r.audience_hi),
    processEn: asStringArray(r.process_en),
    processHi: asStringArray(r.process_hi),
    durationLabel: String(r.duration_label || ''),
    priceLabel: String(r.price_label || ''),
    image: String(r.image || ''),
    published: Boolean(r.published),
  };
}

function mapProductFromRow(r: Record<string, unknown>): NutritionProduct {
  return {
    id: String(r.id),
    slug: String(r.slug),
    nameEn: String(r.name_en),
    nameHi: String(r.name_hi),
    category: String(r.category),
    descriptionEn: String(r.description_en),
    descriptionHi: String(r.description_hi),
    highlightsEn: asStringArray(r.highlights_en),
    highlightsHi: asStringArray(r.highlights_hi),
    servingNoteEn: String(r.serving_note_en),
    servingNoteHi: String(r.serving_note_hi),
    price: r.price ? String(r.price) : undefined,
    image: String(r.image || ''),
    published: Boolean(r.published),
  };
}

function mapMediaFromRow(r: Record<string, unknown>): MediaAsset {
  const aspect = String(r.aspect_ratio || '4:3');
  return {
    id: String(r.id),
    url: String(r.url),
    storageBucket: r.storage_bucket ? String(r.storage_bucket) : undefined,
    storagePath: r.storage_path ? String(r.storage_path) : undefined,
    visibility: r.visibility === 'private' ? 'private' : 'public',
    captionEn: String(r.caption_en),
    captionHi: String(r.caption_hi),
    altText: String(r.alt_text),
    category: String(r.category) as MediaAsset['category'],
    placement: String(r.placement),
    aspectRatio:
      aspect === '3:4' || aspect === '16:9' || aspect === '1:1' ? aspect : '4:3',
    published: Boolean(r.published),
    order: Number(r.sort_order ?? 0),
  };
}

function mapReviewFromRow(r: Record<string, unknown>): ReviewItem {
  return {
    id: String(r.id),
    authorName: String(r.author_name),
    rating: Number(r.rating ?? 5),
    date: String(r.review_date),
    commentEn: String(r.comment_en),
    commentHi: String(r.comment_hi),
    programTag: String(r.program_tag),
    photoUrl: r.photo_url ? String(r.photo_url) : undefined,
    published: Boolean(r.published),
  };
}

function mapTransformationFromRow(r: Record<string, unknown>): TransformationItem {
  return {
    id: String(r.id),
    customerName: String(r.customer_name),
    focusArea: String(r.focus_area),
    timeframe: String(r.timeframe),
    storyEn: String(r.story_en),
    storyHi: String(r.story_hi),
    beforeImage: String(r.before_image || ''),
    afterImage: String(r.after_image || ''),
    permissionConfirmed: Boolean(r.permission_confirmed),
    published: Boolean(r.published),
  };
}

function mapBlogFromRow(r: Record<string, unknown>): BlogPost {
  return {
    id: String(r.id),
    slug: String(r.slug),
    titleEn: String(r.title_en),
    titleHi: String(r.title_hi),
    excerptEn: String(r.excerpt_en),
    excerptHi: String(r.excerpt_hi),
    contentEn: asStringArray(r.content_en),
    contentHi: asStringArray(r.content_hi),
    category: String(r.category) as BlogPost['category'],
    coverImage: String(r.cover_image || ''),
    publishedAt: String(r.published_at),
    readMinutes: Number(r.read_minutes ?? 3),
    featured: Boolean(r.featured),
    published: Boolean(r.published),
  };
}

function mapFaqFromRow(r: Record<string, unknown>): FaqItem {
  return {
    id: String(r.id),
    questionEn: String(r.question_en),
    questionHi: String(r.question_hi),
    answerEn: String(r.answer_en),
    answerHi: String(r.answer_hi),
    category: String(r.category || 'General'),
    published: Boolean(r.published),
  };
}

function mapOfferFromRow(r: Record<string, unknown>): OfferItem {
  return {
    id: String(r.id),
    titleEn: String(r.title_en),
    titleHi: String(r.title_hi),
    subtitleEn: String(r.subtitle_en),
    subtitleHi: String(r.subtitle_hi),
    priceLabel: String(r.price_label),
    detailsEn: asStringArray(r.details_en),
    detailsHi: asStringArray(r.details_hi),
    validUntil: r.valid_until ? String(r.valid_until) : undefined,
    image: r.image ? String(r.image) : undefined,
    published: Boolean(r.published),
  };
}

export function mapAppointmentFromRow(r: Record<string, unknown>): AppointmentRecord {
  return {
    id: String(r.id),
    bookingRef: r.booking_ref ? String(r.booking_ref) : undefined,
    fullName: String(r.full_name),
    mobileNumber: String(r.mobile_number),
    customerEmail: r.customer_email ? String(r.customer_email) : undefined,
    service: String(r.service),
    preferredDate: String(r.preferred_date),
    preferredTime: String(r.preferred_time),
    message: String(r.message || ''),
    consent: Boolean(r.consent),
    status: String(r.status) as AppointmentStatus,
    createdAt: String(r.created_at),
    notes: r.notes ? String(r.notes) : undefined,
  };
}

export function mapEnquiryFromRow(r: Record<string, unknown>): ContactEnquiry {
  return {
    id: String(r.id),
    name: String(r.name),
    phone: String(r.phone),
    subject: String(r.subject),
    message: String(r.message),
    createdAt: String(r.created_at),
    resolved: Boolean(r.resolved),
  };
}

function assertOk<T>(result: { data: T; error: { message: string } | null }, context: string): T {
  if (result.error) {
    throw new Error(`Supabase ${context}: ${result.error.message}`);
  }
  return result.data;
}

function isMissingRelationOrColumnError(err: { message?: string; code?: string } | null | undefined): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  const code = (err.code || '').toUpperCase();
  return (
    code === '42P01' ||
    code === '42703' ||
    code === 'PGRST204' ||
    code === 'PGRST205' ||
    msg.includes('does not exist') ||
    msg.includes('could not find the') ||
    msg.includes('schema cache')
  );
}

function mapNotificationFromRow(r: Record<string, unknown>): AdminNotificationItem {
  return {
    id: String(r.id),
    eventKey: String(r.event_key),
    type: r.type === 'enquiry' ? 'enquiry' : 'appointment',
    referenceId: String(r.reference_id),
    customerName: String(r.customer_name),
    summary: String(r.summary),
    recordStatus: String(r.record_status || 'Pending'),
    isRead: Boolean(r.is_read),
    readAt: r.read_at ? String(r.read_at) : undefined,
    createdAt: String(r.created_at),
  };
}

function mapNotificationSettingsFromRow(r: Record<string, unknown> | null): NotificationSettings {
  if (!r) return { ...DEFAULT_NOTIFICATION_SETTINGS };
  const rawStatus = String(r.last_email_status || 'idle');
  const lastEmailStatus: EmailDeliveryStatus =
    rawStatus === 'sent' || rawStatus === 'failed' || rawStatus === 'skipped' ? rawStatus : 'idle';
  return {
    ownerEmail: String(r.owner_email || ''),
    emailEnabled: Boolean(r.email_enabled),
    notifyOnBooking: r.notify_on_booking !== false,
    notifyOnEnquiry: r.notify_on_enquiry !== false,
    customerConfirmationEnabled: r.customer_confirmation_enabled !== false,
    lastEmailStatus,
    lastEmailAt: r.last_email_at ? String(r.last_email_at) : undefined,
    lastEmailError: String(r.last_email_error || ''),
  };
}

function mapDeliveryLogFromRow(r: Record<string, unknown>): NotificationDeliveryLogItem {
  const statusRaw = String(r.status || 'skipped');
  const status: NotificationDeliveryLogItem['status'] =
    statusRaw === 'sent' || statusRaw === 'failed' ? statusRaw : 'skipped';
  const typeRaw = String(r.notification_type || 'owner_booking');
  const notificationType: NotificationDeliveryLogItem['notificationType'] =
    typeRaw === 'owner_enquiry' ||
    typeRaw === 'customer_booking_confirmation' ||
    typeRaw === 'test_email'
      ? typeRaw
      : 'owner_booking';

  return {
    id: String(r.id),
    dedupeKey: String(r.dedupe_key),
    channel: 'email',
    notificationType,
    referenceId: String(r.reference_id || ''),
    recipientMasked: String(r.recipient_masked || ''),
    subject: String(r.subject || ''),
    status,
    providerMessageId: r.provider_message_id ? String(r.provider_message_id) : undefined,
    errorMessage: r.error_message ? String(r.error_message) : undefined,
    createdAt: String(r.created_at),
  };
}

export function createSupabaseRepository(supabase: SupabaseClient) {
  async function syncTableByIds(
    table: string,
    rows: Array<Record<string, unknown>>,
    conflictCol = 'id',
  ) {
    if (rows.length > 0) {
      assertOk(
        await supabase.from(table).upsert(rows, { onConflict: conflictCol }),
        `upsert ${table}`,
      );
    }

    const existing = assertOk(
      await supabase.from(table).select('id'),
      `select ids ${table}`,
    ) as Array<{ id: string }>;

    const keepIds = new Set(rows.map((r) => String(r.id)));
    const deleteIds = existing.map((e) => e.id).filter((id) => !keepIds.has(id));
    if (deleteIds.length > 0) {
      assertOk(await supabase.from(table).delete().in('id', deleteIds), `prune ${table}`);
    }
  }

  async function ensureStorageBuckets(): Promise<{ created: string[]; existing: string[] }> {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    if (error) {
      throw new Error(`Supabase listBuckets: ${error.message}`);
    }
    const existingSet = new Set((buckets || []).map((b) => b.name));
    const created: string[] = [];
    const existing: string[] = [];

    const specs = [
      {
        name: PUBLIC_MEDIA_BUCKET,
        public: true,
        fileSizeLimit: 4 * 1024 * 1024,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
      },
      {
        name: PRIVATE_MEDIA_BUCKET,
        public: false,
        fileSizeLimit: 4 * 1024 * 1024,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
      },
    ];

    for (const spec of specs) {
      if (existingSet.has(spec.name)) {
        existing.push(spec.name);
      } else {
        const { error: createErr } = await supabase.storage.createBucket(spec.name, {
          public: spec.public,
          fileSizeLimit: spec.fileSizeLimit,
          allowedMimeTypes: spec.allowedMimeTypes,
        });
        if (createErr && !createErr.message.toLowerCase().includes('already exists')) {
          throw new Error(`Supabase createBucket(${spec.name}): ${createErr.message}`);
        }
        created.push(spec.name);
      }
    }

    return { created, existing };
  }

  async function getPublicSiteData(): Promise<SiteData> {
    const [
      settingsRes,
      servicesRes,
      programsRes,
      productsRes,
      mediaRes,
      reviewsRes,
      transformationsRes,
      blogRes,
      faqsRes,
      offersRes,
      seo,
    ] = await Promise.all([
      supabase
        .from('business_settings')
        .select(
          'business_name, hindi_name, logo_url, tagline_en, tagline_hi, secondary_tagline_en, secondary_tagline_hi, address, address_hi, primary_phone, secondary_phone, whatsapp_number, morning_hours, evening_hours, all_age_note_en, all_age_note_hi, google_maps_url, google_business_profile_url, instagram_url, facebook_url, youtube_url, hero_headline_en, hero_headline_hi, hero_subtext_en, hero_subtext_hi, hero_image, about_image, breakfast_image, tea_image, independent_associate_notice_en, independent_associate_notice_hi',
        )
        .eq('id', 'default')
        .maybeSingle(),
      supabase
        .from('services')
        .select(
          'id, slug, title_en, title_hi, short_desc_en, short_desc_hi, full_desc_en, full_desc_hi, objectives_en, objectives_hi, suitable_for_en, suitable_for_hi, faqs, image, icon_name, published, featured',
        )
        .eq('published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('wellness_programs')
        .select(
          'id, slug, title_en, title_hi, overview_en, overview_hi, objectives_en, objectives_hi, audience_en, audience_hi, process_en, process_hi, duration_label, price_label, image, published',
        )
        .eq('published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('products')
        .select(
          'id, slug, category, name_en, name_hi, description_en, description_hi, highlights_en, highlights_hi, serving_note_en, serving_note_hi, price, image, published',
        )
        .eq('published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('media_library')
        .select(
          'id, url, storage_bucket, storage_path, visibility, caption_en, caption_hi, alt_text, category, placement, aspect_ratio, published, sort_order',
        )
        .eq('published', true)
        .eq('visibility', 'public')
        .order('sort_order', { ascending: true }),
      supabase
        .from('testimonials')
        .select(
          'id, author_name, rating, review_date, comment_en, comment_hi, program_tag, photo_url, published',
        )
        .eq('published', true)
        .order('review_date', { ascending: false }),
      supabase
        .from('customer_transformations')
        .select(
          'id, customer_name, focus_area, timeframe, story_en, story_hi, before_image, after_image, permission_confirmed, published',
        )
        .eq('published', true)
        .eq('permission_confirmed', true)
        .order('created_at', { ascending: false }),
      supabase
        .from('blog_posts')
        .select(
          'id, slug, title_en, title_hi, excerpt_en, excerpt_hi, content_en, content_hi, category, cover_image, published_at, read_minutes, featured, published',
        )
        .eq('published', true)
        .order('published_at', { ascending: false }),
      supabase
        .from('faqs')
        .select('id, question_en, question_hi, answer_en, answer_hi, category, published')
        .eq('published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('offers')
        .select(
          'id, title_en, title_hi, subtitle_en, subtitle_hi, price_label, details_en, details_hi, valid_until, image, published',
        )
        .eq('published', true)
        .order('sort_order', { ascending: true }),
      getSeoSettings(),
    ]);

    const settingsRow = assertOk(settingsRes, 'get business_settings');
    const services = (assertOk(servicesRes, 'get services') || []).map(mapServiceFromRow);
    const programs = (assertOk(programsRes, 'get programs') || []).map(mapProgramFromRow);
    const products = (assertOk(productsRes, 'get products') || []).map(mapProductFromRow);
    const media = (assertOk(mediaRes, 'get media_library') || []).map(mapMediaFromRow);
    const reviews = (assertOk(reviewsRes, 'get testimonials') || []).map(mapReviewFromRow);
    const transformations = (
      assertOk(transformationsRes, 'get customer_transformations') || []
    ).map(mapTransformationFromRow);
    const blogPosts = (assertOk(blogRes, 'get blog_posts') || []).map(mapBlogFromRow);
    const faqs = (assertOk(faqsRes, 'get faqs') || []).map(mapFaqFromRow);
    const offers = (assertOk(offersRes, 'get offers') || []).map(mapOfferFromRow);

    return {
      settings: mapSettingsFromRow(settingsRow),
      seo,
      services,
      programs,
      products,
      media,
      reviews,
      transformations,
      blogPosts,
      faqs,
      offers,
    };
  }

  async function resolveSignedUrl(bucket: string, storagePath: string): Promise<string | null> {
    if (!bucket || !storagePath) return null;
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(storagePath, 60 * 30);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  }

  async function getAdminOverview(): Promise<{
    siteData: SiteData;
    appointments: AppointmentRecord[];
    enquiries: ContactEnquiry[];
  }> {
    const [
      settingsRes,
      servicesRes,
      programsRes,
      productsRes,
      mediaRes,
      reviewsRes,
      transformationsRes,
      blogRes,
      faqsRes,
      offersRes,
      appointmentsRes,
      enquiriesRes,
      seo,
    ] = await Promise.all([
      supabase.from('business_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('services').select('*').order('sort_order', { ascending: true }),
      supabase.from('wellness_programs').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('sort_order', { ascending: true }),
      supabase.from('media_library').select('*').order('sort_order', { ascending: true }),
      supabase.from('testimonials').select('*').order('review_date', { ascending: false }),
      supabase.from('customer_transformations').select('*').order('created_at', { ascending: false }),
      supabase.from('blog_posts').select('*').order('published_at', { ascending: false }),
      supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
      supabase.from('offers').select('*').order('sort_order', { ascending: true }),
      supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
      getSeoSettings(),
    ]);

    const settingsRow = assertOk(settingsRes, 'admin business_settings');
    const rawMedia = (assertOk(mediaRes, 'admin media_library') || []).map(mapMediaFromRow);

    // Hydrate short-lived signed URLs for private media items in Admin view
    const media = await Promise.all(
      rawMedia.map(async (item) => {
        if (item.visibility === 'private' && item.storageBucket === PRIVATE_MEDIA_BUCKET && item.storagePath) {
          const signed = await resolveSignedUrl(item.storageBucket, item.storagePath);
          return signed ? { ...item, url: signed } : item;
        }
        return item;
      }),
    );

    const appointments = (assertOk(appointmentsRes, 'admin appointments') || []).map(
      mapAppointmentFromRow,
    );
    const enquiries = (assertOk(enquiriesRes, 'admin enquiries') || []).map(mapEnquiryFromRow);

    return {
      siteData: {
        settings: mapSettingsFromRow(settingsRow),
        seo,
        services: (assertOk(servicesRes, 'admin services') || []).map(mapServiceFromRow),
        programs: (assertOk(programsRes, 'admin programs') || []).map(mapProgramFromRow),
        products: (assertOk(productsRes, 'admin products') || []).map(mapProductFromRow),
        media,
        reviews: (assertOk(reviewsRes, 'admin testimonials') || []).map(mapReviewFromRow),
        transformations: (
          assertOk(transformationsRes, 'admin transformations') || []
        ).map(mapTransformationFromRow),
        blogPosts: (assertOk(blogRes, 'admin blog_posts') || []).map(mapBlogFromRow),
        faqs: (assertOk(faqsRes, 'admin faqs') || []).map(mapFaqFromRow),
        offers: (assertOk(offersRes, 'admin offers') || []).map(mapOfferFromRow),
      },
      appointments,
      enquiries,
    };
  }

  async function saveSiteDataAtomic(siteData: SiteData): Promise<SiteData> {
    assertOk(
      await supabase
        .from('business_settings')
        .upsert(mapSettingsToRow(siteData.settings), { onConflict: 'id' }),
      'upsert business_settings',
    );

    // Derive unique product categories from products list
    const uniqueCats = Array.from(
      new Set(siteData.products.map((p) => p.category.trim()).filter(Boolean)),
    );
    const categoryRows = uniqueCats.map((catName, idx) => ({
      id: `cat-${slugifyCategory(catName)}`,
      slug: slugifyCategory(catName),
      name_en: catName,
      name_hi: CATEGORY_HI_MAP[catName] || catName,
      sort_order: idx + 1,
    }));
    await syncTableByIds('product_categories', categoryRows);

    const serviceRows = siteData.services.map((s, idx) => ({
      id: s.id,
      slug: s.slug || `service-${s.id}`,
      title_en: s.titleEn,
      title_hi: s.titleHi,
      short_desc_en: s.shortDescEn,
      short_desc_hi: s.shortDescHi,
      full_desc_en: s.fullDescEn,
      full_desc_hi: s.fullDescHi,
      objectives_en: s.objectivesEn || [],
      objectives_hi: s.objectivesHi || [],
      suitable_for_en: s.suitableForEn,
      suitable_for_hi: s.suitableForHi,
      faqs: s.faqs || [],
      image: s.image || '',
      icon_name: s.iconName || 'Activity',
      published: Boolean(s.published),
      featured: Boolean(s.featured),
      sort_order: idx + 1,
    }));

    const programRows = siteData.programs.map((p, idx) => ({
      id: p.id,
      slug: p.slug || `program-${p.id}`,
      title_en: p.titleEn,
      title_hi: p.titleHi,
      overview_en: p.overviewEn,
      overview_hi: p.overviewHi,
      objectives_en: p.objectivesEn || [],
      objectives_hi: p.objectivesHi || [],
      audience_en: p.audienceEn,
      audience_hi: p.audienceHi,
      process_en: p.processEn || [],
      process_hi: p.processHi || [],
      duration_label: p.durationLabel || '',
      price_label: p.priceLabel || '',
      image: p.image || '',
      published: Boolean(p.published),
      sort_order: idx + 1,
    }));

    const productRows = siteData.products.map((p, idx) => ({
      id: p.id,
      slug: p.slug || `product-${p.id}`,
      category_id: p.category.trim() ? `cat-${slugifyCategory(p.category)}` : null,
      category: p.category,
      name_en: p.nameEn,
      name_hi: p.nameHi,
      description_en: p.descriptionEn,
      description_hi: p.descriptionHi,
      highlights_en: p.highlightsEn || [],
      highlights_hi: p.highlightsHi || [],
      serving_note_en: p.servingNoteEn,
      serving_note_hi: p.servingNoteHi,
      price: p.price || '',
      image: p.image || '',
      published: Boolean(p.published),
      sort_order: idx + 1,
    }));

    const mediaRows = siteData.media.map((m, idx) => ({
      id: m.id,
      url:
        m.visibility === 'private' && m.storageBucket === PRIVATE_MEDIA_BUCKET && m.storagePath
          ? `private://${PRIVATE_MEDIA_BUCKET}/${m.storagePath}`
          : m.url,
      storage_bucket: m.storageBucket || '',
      storage_path: m.storagePath || '',
      visibility: m.visibility === 'private' ? 'private' : 'public',
      caption_en: m.captionEn,
      caption_hi: m.captionHi,
      alt_text: m.altText,
      category: m.category,
      placement: m.placement,
      aspect_ratio: m.aspectRatio || '4:3',
      published: Boolean(m.published),
      sort_order: Number.isFinite(m.order) && m.order > 0 ? m.order : idx + 1,
    }));

    const galleryRows = siteData.media
      .filter((m) => m.visibility !== 'private')
      .map((m, idx) => ({
        id: `gal-${m.id}`,
        media_id: m.id,
        title_en: m.captionEn,
        title_hi: m.captionHi,
        category: m.category,
        placement: m.placement || 'Gallery',
        published: Boolean(m.published),
        sort_order: Number.isFinite(m.order) && m.order > 0 ? m.order : idx + 1,
      }));

    const reviewRows = siteData.reviews.map((r) => ({
      id: r.id,
      author_name: r.authorName,
      rating: r.rating,
      review_date: r.date,
      comment_en: r.commentEn,
      comment_hi: r.commentHi,
      program_tag: r.programTag,
      photo_url: r.photoUrl || '',
      published: Boolean(r.published),
    }));

    const transformationRows = siteData.transformations.map((t) => ({
      id: t.id,
      customer_name: t.customerName,
      focus_area: t.focusArea,
      timeframe: t.timeframe,
      story_en: t.storyEn,
      story_hi: t.storyHi,
      before_image: t.beforeImage || '',
      after_image: t.afterImage || '',
      permission_confirmed: Boolean(t.permissionConfirmed),
      published: Boolean(t.published) && Boolean(t.permissionConfirmed),
    }));

    const blogRows = siteData.blogPosts.map((b) => ({
      id: b.id,
      slug: b.slug || `post-${b.id}`,
      title_en: b.titleEn,
      title_hi: b.titleHi,
      excerpt_en: b.excerptEn,
      excerpt_hi: b.excerptHi,
      content_en: b.contentEn || [],
      content_hi: b.contentHi || [],
      category: b.category,
      cover_image: b.coverImage || '',
      published_at: b.publishedAt,
      read_minutes: b.readMinutes || 3,
      featured: Boolean(b.featured),
      published: Boolean(b.published),
    }));

    const faqRows = siteData.faqs.map((f, idx) => ({
      id: f.id,
      question_en: f.questionEn,
      question_hi: f.questionHi,
      answer_en: f.answerEn,
      answer_hi: f.answerHi,
      category: f.category || 'General',
      published: Boolean(f.published),
      sort_order: idx + 1,
    }));

    const offerRows = siteData.offers.map((o, idx) => ({
      id: o.id,
      title_en: o.titleEn,
      title_hi: o.titleHi,
      subtitle_en: o.subtitleEn,
      subtitle_hi: o.subtitleHi,
      price_label: o.priceLabel,
      details_en: o.detailsEn || [],
      details_hi: o.detailsHi || [],
      valid_until: o.validUntil || '',
      image: o.image || '',
      published: Boolean(o.published),
      sort_order: idx + 1,
    }));

    // Identify removed uploaded storage objects before pruning media_library
    const existingMediaRes = await supabase
      .from('media_library')
      .select('id, storage_bucket, storage_path');
    const survivingMediaIds = new Set(mediaRows.map((m) => String(m.id)));
    const survivingStorageKeys = new Set(
      mediaRows
        .filter((m) => m.storage_bucket && m.storage_path)
        .map((m) => `${m.storage_bucket}:${m.storage_path}`),
    );
    const orphanedStorageByBucket = new Map<string, string[]>();
    if (!existingMediaRes.error && Array.isArray(existingMediaRes.data)) {
      for (const row of existingMediaRes.data) {
        const rowId = String(row.id);
        const bucket = row.storage_bucket ? String(row.storage_bucket) : '';
        const storagePath = row.storage_path ? String(row.storage_path) : '';
        if (
          !survivingMediaIds.has(rowId) &&
          bucket &&
          storagePath &&
          !survivingStorageKeys.has(`${bucket}:${storagePath}`)
        ) {
          const list = orphanedStorageByBucket.get(bucket) || [];
          list.push(storagePath);
          orphanedStorageByBucket.set(bucket, list);
        }
      }
    }

    await syncTableByIds('services', serviceRows);
    await syncTableByIds('wellness_programs', programRows);
    await syncTableByIds('products', productRows);
    await syncTableByIds('media_library', mediaRows);
    await syncTableByIds('gallery_items', galleryRows);
    await syncTableByIds('testimonials', reviewRows);
    await syncTableByIds('customer_transformations', transformationRows);
    await syncTableByIds('blog_posts', blogRows);
    await syncTableByIds('faqs', faqRows);
    await syncTableByIds('offers', offerRows);

    // Best-effort cleanup of orphaned Supabase Storage files for removed media rows
    for (const [bucket, paths] of orphanedStorageByBucket.entries()) {
      if (paths.length > 0) {
        await supabase.storage.from(bucket).remove(paths).catch(() => undefined);
      }
    }

    const [seo, hydratedMedia] = await Promise.all([
      getSeoSettings(),
      Promise.all(
        siteData.media.map(async (item) => {
          if (
            item.visibility === 'private' &&
            item.storageBucket === PRIVATE_MEDIA_BUCKET &&
            item.storagePath
          ) {
            const signed = await resolveSignedUrl(item.storageBucket, item.storagePath);
            return signed ? { ...item, url: signed } : item;
          }
          return item;
        }),
      ),
    ]);

    return {
      ...siteData,
      media: hydratedMedia,
      seo,
    };
  }

  async function createAppointment(input: {
    fullName: string;
    mobileNumber: string;
    customerEmail?: string;
    service: string;
    preferredDate: string;
    preferredTime: string;
    message: string;
    consent: true;
  }): Promise<AppointmentRecord> {
    const id = `apt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const bookingRef = generateBookingRef(input.preferredDate);

    // Optional foreign-key resolution to services using parameterized equality queries
    let matchedServiceId: string | null = null;
    const { data: srvEn } = await supabase
      .from('services')
      .select('id')
      .eq('title_en', input.service)
      .limit(1)
      .maybeSingle();
    if (srvEn?.id) {
      matchedServiceId = String(srvEn.id);
    } else {
      const { data: srvHi } = await supabase
        .from('services')
        .select('id')
        .eq('title_hi', input.service)
        .limit(1)
        .maybeSingle();
      if (srvHi?.id) matchedServiceId = String(srvHi.id);
    }

    const basePayload = {
      id,
      booking_ref: bookingRef,
      full_name: input.fullName,
      mobile_number: input.mobileNumber,
      service_id: matchedServiceId,
      service: input.service,
      preferred_date: input.preferredDate,
      preferred_time: input.preferredTime,
      message: input.message,
      consent: true,
      status: 'Pending',
      notes: '',
    };

    const withEmailRes = await supabase
      .from('appointments')
      .insert({
        ...basePayload,
        customer_email: input.customerEmail || '',
      })
      .select('*')
      .single();

    if (!withEmailRes.error && withEmailRes.data) {
      const mapped = mapAppointmentFromRow(withEmailRes.data);
      if (input.customerEmail && !mapped.customerEmail) {
        mapped.customerEmail = input.customerEmail;
      }
      return mapped;
    }

    if (withEmailRes.error && isMissingRelationOrColumnError(withEmailRes.error)) {
      const fallbackInserted = assertOk(
        await supabase.from('appointments').insert(basePayload).select('*').single(),
        'insert appointment',
      );
      const mapped = mapAppointmentFromRow(fallbackInserted);
      if (input.customerEmail) mapped.customerEmail = input.customerEmail;
      return mapped;
    }

    throw new Error(`Supabase insert appointment: ${withEmailRes.error?.message || 'Insert failed'}`);
  }

  async function updateAppointment(
    id: string,
    patch: {
      status?: AppointmentStatus;
      preferredDate?: string;
      preferredTime?: string;
      notes?: string;
    },
  ): Promise<AppointmentRecord | null> {
    const updatePayload: Record<string, unknown> = {};
    if (patch.status !== undefined) updatePayload.status = patch.status;
    if (patch.preferredDate !== undefined) updatePayload.preferred_date = patch.preferredDate;
    if (patch.preferredTime !== undefined) updatePayload.preferred_time = patch.preferredTime;
    if (patch.notes !== undefined) updatePayload.notes = patch.notes;

    if (Object.keys(updatePayload).length === 0) {
      const { data: existing, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (error) throw new Error(`Supabase fetch appointment: ${error.message}`);
      return existing ? mapAppointmentFromRow(existing) : null;
    }

    const { data, error } = await supabase
      .from('appointments')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) throw new Error(`Supabase update appointment: ${error.message}`);
    return data ? mapAppointmentFromRow(data) : null;
  }

  async function deleteAppointment(id: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw new Error(`Supabase delete appointment: ${error.message}`);
    return Array.isArray(data) && data.length > 0;
  }

  async function listAppointments(): Promise<AppointmentRecord[]> {
    const rows = assertOk(
      await supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      'list appointments',
    );
    return (rows || []).map(mapAppointmentFromRow);
  }

  async function createEnquiry(input: {
    name: string;
    phone: string;
    subject: string;
    message: string;
  }): Promise<ContactEnquiry> {
    const id = `enq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const inserted = assertOk(
      await supabase
        .from('enquiries')
        .insert({
          id,
          name: input.name,
          phone: input.phone,
          subject: input.subject,
          message: input.message,
          resolved: false,
        })
        .select('*')
        .single(),
      'insert enquiry',
    );
    return mapEnquiryFromRow(inserted);
  }

  async function updateEnquiry(id: string, resolved: boolean): Promise<ContactEnquiry | null> {
    const { data, error } = await supabase
      .from('enquiries')
      .update({ resolved })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new Error(`Supabase update enquiry: ${error.message}`);
    return data ? mapEnquiryFromRow(data) : null;
  }

  async function deleteEnquiry(id: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('enquiries')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw new Error(`Supabase delete enquiry: ${error.message}`);
    return Array.isArray(data) && data.length > 0;
  }

  async function listEnquiries(): Promise<ContactEnquiry[]> {
    const rows = assertOk(
      await supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
      'list enquiries',
    );
    return (rows || []).map(mapEnquiryFromRow);
  }

  async function uploadMediaObject(params: {
    buffer: Buffer;
    mime: string;
    fileName: string;
    visibility: 'public' | 'private';
    folder?: string;
  }): Promise<{
    url: string;
    storageBucket: string;
    storagePath: string;
    visibility: 'public' | 'private';
  }> {
    await ensureStorageBuckets();
    const bucket = params.visibility === 'private' ? PRIVATE_MEDIA_BUCKET : PUBLIC_MEDIA_BUCKET;
    const prefix = params.folder ? `${params.folder}/` : '';
    const storagePath = `${prefix}${params.fileName}`;

    const { error: upErr } = await supabase.storage.from(bucket).upload(storagePath, params.buffer, {
      contentType: params.mime,
      upsert: false,
      cacheControl: params.visibility === 'private' ? 'private, max-age=0' : 'public, max-age=31536000',
    });
    if (upErr) {
      throw new Error(`Supabase storage upload: ${upErr.message}`);
    }

    if (params.visibility === 'private') {
      const signed = await resolveSignedUrl(bucket, storagePath);
      if (!signed) {
        throw new Error('Failed to create authorized signed URL for private media.');
      }
      return {
        url: signed,
        storageBucket: bucket,
        storagePath,
        visibility: 'private',
      };
    }

    const { data: pubData } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return {
      url: pubData.publicUrl,
      storageBucket: bucket,
      storagePath,
      visibility: 'public',
    };
  }

  async function deleteMediaAsset(id: string): Promise<boolean> {
    const { data: row, error: fetchErr } = await supabase
      .from('media_library')
      .select('id, storage_bucket, storage_path')
      .eq('id', id)
      .maybeSingle();

    if (fetchErr) throw new Error(`Supabase fetch media: ${fetchErr.message}`);
    if (!row) return false;

    if (row.storage_bucket && row.storage_path) {
      const { error: rmErr } = await supabase.storage
        .from(String(row.storage_bucket))
        .remove([String(row.storage_path)]);
      if (rmErr) {
        throw new Error(`Supabase storage delete: ${rmErr.message}`);
      }
    }

    const { error: delErr } = await supabase.from('media_library').delete().eq('id', id);
    if (delErr) throw new Error(`Supabase delete media row: ${delErr.message}`);
    return true;
  }

  async function verifyConnection(): Promise<{ ok: boolean; tableCounts?: Record<string, number>; error?: string }> {
    try {
      const [apts, enqs, srvs, prods, media] = await Promise.all([
        supabase.from('appointments').select('id', { count: 'exact', head: true }),
        supabase.from('enquiries').select('id', { count: 'exact', head: true }),
        supabase.from('services').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('media_library').select('id', { count: 'exact', head: true }),
      ]);
      for (const r of [apts, enqs, srvs, prods, media]) {
        if (r.error) return { ok: false, error: r.error.message };
      }
      return {
        ok: true,
        tableCounts: {
          appointments: apts.count ?? 0,
          enquiries: enqs.count ?? 0,
          services: srvs.count ?? 0,
          products: prods.count ?? 0,
          media: media.count ?? 0,
        },
      };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Unknown connection error' };
    }
  }

  async function isNotificationsSchemaReady(): Promise<boolean> {
    try {
      const [notifRes, settingsRes, logRes] = await Promise.all([
        supabase.from('admin_notifications').select('id', { count: 'exact', head: true }),
        supabase.from('notification_settings').select('id', { count: 'exact', head: true }),
        supabase.from('notification_delivery_logs').select('id', { count: 'exact', head: true }),
      ]);
      return !notifRes.error && !settingsRes.error && !logRes.error;
    } catch {
      return false;
    }
  }

  async function getNotificationSettings(): Promise<NotificationSettings> {
    const { data, error } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();
    if (error) {
      if (isMissingRelationOrColumnError(error)) {
        return { ...DEFAULT_NOTIFICATION_SETTINGS };
      }
      throw new Error(`Supabase get notification_settings: ${error.message}`);
    }
    return mapNotificationSettingsFromRow(data);
  }

  async function updateNotificationSettings(
    patch: Partial<NotificationSettings>,
  ): Promise<NotificationSettings> {
    const current = await getNotificationSettings();
    const merged: NotificationSettings = {
      ...current,
      ...patch,
    };
    const row = {
      id: 'default',
      owner_email: merged.ownerEmail,
      email_enabled: Boolean(merged.emailEnabled),
      notify_on_booking: Boolean(merged.notifyOnBooking),
      notify_on_enquiry: Boolean(merged.notifyOnEnquiry),
      customer_confirmation_enabled: Boolean(merged.customerConfirmationEnabled),
      last_email_status: merged.lastEmailStatus,
      last_email_at: merged.lastEmailAt || null,
      last_email_error: merged.lastEmailError || '',
    };
    const { data, error } = await supabase
      .from('notification_settings')
      .upsert(row, { onConflict: 'id' })
      .select('*')
      .single();
    if (error) {
      throw new Error(`Supabase update notification_settings: ${error.message}`);
    }
    return mapNotificationSettingsFromRow(data);
  }

  async function listAdminNotifications(limit = 60): Promise<AdminNotificationItem[]> {
    const { data, error } = await supabase
      .from('admin_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) {
      if (isMissingRelationOrColumnError(error)) return [];
      throw new Error(`Supabase list admin_notifications: ${error.message}`);
    }
    return (data || []).map(mapNotificationFromRow);
  }

  async function createAdminNotification(input: {
    eventKey: string;
    type: NotificationType;
    referenceId: string;
    customerName: string;
    summary: string;
    recordStatus: string;
  }): Promise<AdminNotificationItem | null> {
    const id = `ntf-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const { data, error } = await supabase
      .from('admin_notifications')
      .upsert(
        {
          id,
          event_key: input.eventKey,
          type: input.type,
          reference_id: input.referenceId,
          customer_name: input.customerName,
          summary: input.summary,
          record_status: input.recordStatus,
          is_read: false,
        },
        { onConflict: 'event_key', ignoreDuplicates: true },
      )
      .select('*')
      .maybeSingle();

    if (error) {
      if (isMissingRelationOrColumnError(error)) return null;
      throw new Error(`Supabase create admin_notification: ${error.message}`);
    }
    return data ? mapNotificationFromRow(data) : null;
  }

  async function setAdminNotificationRead(
    id: string,
    isRead: boolean,
  ): Promise<AdminNotificationItem | null> {
    const { data, error } = await supabase
      .from('admin_notifications')
      .update({
        is_read: isRead,
        read_at: isRead ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) {
      throw new Error(`Supabase update admin_notification: ${error.message}`);
    }
    return data ? mapNotificationFromRow(data) : null;
  }

  async function markAllAdminNotificationsRead(): Promise<void> {
    const { error } = await supabase
      .from('admin_notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString(),
      })
      .eq('is_read', false);
    if (error && !isMissingRelationOrColumnError(error)) {
      throw new Error(`Supabase mark all notifications read: ${error.message}`);
    }
  }

  async function syncNotificationStatusByReference(
    type: NotificationType,
    referenceId: string,
    recordStatus: string,
  ): Promise<void> {
    const { error } = await supabase
      .from('admin_notifications')
      .update({ record_status: recordStatus })
      .eq('type', type)
      .eq('reference_id', referenceId);
    if (error && !isMissingRelationOrColumnError(error)) {
      throw new Error(`Supabase sync notification status: ${error.message}`);
    }
  }

  async function deleteNotificationsByReference(
    type: NotificationType,
    referenceId: string,
  ): Promise<void> {
    const { error } = await supabase
      .from('admin_notifications')
      .delete()
      .eq('type', type)
      .eq('reference_id', referenceId);
    if (error && !isMissingRelationOrColumnError(error)) {
      throw new Error(`Supabase delete notifications by reference: ${error.message}`);
    }
  }

  async function listNotificationDeliveryLogs(limit = 25): Promise<NotificationDeliveryLogItem[]> {
    const { data, error } = await supabase
      .from('notification_delivery_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) {
      if (isMissingRelationOrColumnError(error)) return [];
      throw new Error(`Supabase list notification_delivery_logs: ${error.message}`);
    }
    return (data || []).map(mapDeliveryLogFromRow);
  }

  async function hasDeliveryLog(dedupeKey: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('notification_delivery_logs')
      .select('id, status')
      .eq('dedupe_key', dedupeKey)
      .eq('status', 'sent')
      .maybeSingle();
    if (error) {
      if (isMissingRelationOrColumnError(error)) return false;
      throw new Error(`Supabase check delivery log: ${error.message}`);
    }
    return Boolean(data?.id);
  }

  async function recordDeliveryLog(
    entry: Omit<NotificationDeliveryLogItem, 'id' | 'createdAt'>,
  ): Promise<void> {
    const id = createDeliveryLogId(entry.dedupeKey);
    const { error } = await supabase.from('notification_delivery_logs').upsert(
      {
        id,
        dedupe_key: entry.dedupeKey,
        channel: entry.channel,
        notification_type: entry.notificationType,
        reference_id: entry.referenceId,
        recipient_masked: entry.recipientMasked,
        subject: entry.subject,
        status: entry.status,
        provider_message_id: entry.providerMessageId || '',
        error_message: entry.errorMessage || '',
      },
      { onConflict: 'dedupe_key' },
    );
    if (error && !isMissingRelationOrColumnError(error)) {
      throw new Error(`Supabase record delivery log: ${error.message}`);
    }
  }

  function mapSeoSettingsFromRow(r: Record<string, unknown> | null): SeoSettings {
    if (!r) return structuredClone(DEFAULT_SEO_SETTINGS);
    const rawOverrides =
      r.page_overrides && typeof r.page_overrides === 'object' && !Array.isArray(r.page_overrides)
        ? (r.page_overrides as Record<string, PageSeoOverride>)
        : {};
    return {
      defaultTitleEn: String(r.default_title_en || DEFAULT_SEO_SETTINGS.defaultTitleEn),
      defaultTitleHi: String(r.default_title_hi || DEFAULT_SEO_SETTINGS.defaultTitleHi),
      defaultDescriptionEn: String(
        r.default_description_en || DEFAULT_SEO_SETTINGS.defaultDescriptionEn,
      ),
      defaultDescriptionHi: String(
        r.default_description_hi || DEFAULT_SEO_SETTINGS.defaultDescriptionHi,
      ),
      socialImage: String(r.social_image || DEFAULT_SEO_SETTINGS.socialImage),
      canonicalDomain: String(r.canonical_domain || ''),
      gaMeasurementId: String(r.ga_measurement_id || ''),
      gaEnabled: Boolean(r.ga_enabled),
      gaConsentRequired: r.ga_consent_required !== false,
      gscVerificationCode: String(r.gsc_verification_code || ''),
      indexingEnabled: Boolean(r.indexing_enabled),
      disallowPreviewHosts: r.disallow_preview_hosts !== false,
      pageOverrides: rawOverrides,
    };
  }

  async function isSeoSchemaReady(): Promise<boolean> {
    const res = await supabase.from('seo_settings').select('id').eq('id', 'default').maybeSingle();
    return !res.error || !isMissingRelationOrColumnError(res.error);
  }

  async function getSeoSettings(): Promise<SeoSettings> {
    const { data, error } = await supabase
      .from('seo_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();
    if (error) {
      if (isMissingRelationOrColumnError(error)) {
        return structuredClone(DEFAULT_SEO_SETTINGS);
      }
      throw new Error(`Supabase get seo_settings: ${error.message}`);
    }
    return mapSeoSettingsFromRow(data);
  }

  async function updateSeoSettings(next: SeoSettings): Promise<SeoSettings> {
    const payload = {
      id: 'default',
      default_title_en: next.defaultTitleEn,
      default_title_hi: next.defaultTitleHi,
      default_description_en: next.defaultDescriptionEn,
      default_description_hi: next.defaultDescriptionHi,
      social_image: next.socialImage,
      canonical_domain: next.canonicalDomain,
      ga_measurement_id: next.gaMeasurementId,
      ga_enabled: Boolean(next.gaEnabled),
      ga_consent_required: Boolean(next.gaConsentRequired),
      gsc_verification_code: next.gscVerificationCode,
      indexing_enabled: Boolean(next.indexingEnabled),
      disallow_preview_hosts: Boolean(next.disallowPreviewHosts),
      page_overrides: next.pageOverrides || {},
    };
    const { data, error } = await supabase
      .from('seo_settings')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();
    if (error) {
      throw new Error(`Supabase update seo_settings: ${error.message}`);
    }
    return mapSeoSettingsFromRow(data);
  }

  async function exportLiveBackup(): Promise<{
    exportedAt: string;
    source: 'supabase';
    counts: Record<string, number>;
    siteData: SiteData;
    appointments: AppointmentRecord[];
    enquiries: ContactEnquiry[];
    notifications?: AdminNotificationItem[];
    notificationSettings?: NotificationSettings;
    seoSettings?: SeoSettings;
  }> {
    const [
      settingsRes,
      servicesRes,
      programsRes,
      productsRes,
      mediaRes,
      reviewsRes,
      transformationsRes,
      blogRes,
      faqsRes,
      offersRes,
      appointmentsRes,
      enquiriesRes,
    ] = await Promise.all([
      supabase.from('business_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('services').select('*').order('sort_order', { ascending: true }),
      supabase.from('wellness_programs').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('sort_order', { ascending: true }),
      supabase.from('media_library').select('*').order('sort_order', { ascending: true }),
      supabase.from('testimonials').select('*').order('review_date', { ascending: false }),
      supabase.from('customer_transformations').select('*').order('created_at', { ascending: false }),
      supabase.from('blog_posts').select('*').order('published_at', { ascending: false }),
      supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
      supabase.from('offers').select('*').order('sort_order', { ascending: true }),
      supabase.from('appointments').select('*').order('created_at', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
    ]);

    const settingsRow = assertOk(settingsRes, 'backup business_settings');
    const siteData: SiteData = {
      settings: mapSettingsFromRow(settingsRow),
      services: (assertOk(servicesRes, 'backup services') || []).map(mapServiceFromRow),
      programs: (assertOk(programsRes, 'backup programs') || []).map(mapProgramFromRow),
      products: (assertOk(productsRes, 'backup products') || []).map(mapProductFromRow),
      media: (assertOk(mediaRes, 'backup media_library') || []).map(mapMediaFromRow),
      reviews: (assertOk(reviewsRes, 'backup testimonials') || []).map(mapReviewFromRow),
      transformations: (
        assertOk(transformationsRes, 'backup customer_transformations') || []
      ).map(mapTransformationFromRow),
      blogPosts: (assertOk(blogRes, 'backup blog_posts') || []).map(mapBlogFromRow),
      faqs: (assertOk(faqsRes, 'backup faqs') || []).map(mapFaqFromRow),
      offers: (assertOk(offersRes, 'backup offers') || []).map(mapOfferFromRow),
    };
    const appointments = (assertOk(appointmentsRes, 'backup appointments') || []).map(
      mapAppointmentFromRow,
    );
    const enquiries = (assertOk(enquiriesRes, 'backup enquiries') || []).map(mapEnquiryFromRow);

    const notificationsSchema = await isNotificationsSchemaReady();
    const notifications = notificationsSchema ? await listAdminNotifications(200) : [];
    const notificationSettings = notificationsSchema
      ? await getNotificationSettings()
      : undefined;
    const seoSchema = await isSeoSchemaReady();
    const seoSettings = seoSchema ? await getSeoSettings() : undefined;

    return {
      exportedAt: new Date().toISOString(),
      source: 'supabase',
      counts: {
        services: siteData.services.length,
        programs: siteData.programs.length,
        products: siteData.products.length,
        media: siteData.media.length,
        reviews: siteData.reviews.length,
        transformations: siteData.transformations.length,
        blogPosts: siteData.blogPosts.length,
        faqs: siteData.faqs.length,
        offers: siteData.offers.length,
        appointments: appointments.length,
        enquiries: enquiries.length,
        notifications: notifications.length,
      },
      siteData,
      appointments,
      enquiries,
      ...(notificationsSchema ? { notifications, notificationSettings } : {}),
      ...(seoSchema ? { seoSettings } : {}),
    };
  }

  return {
    ensureStorageBuckets,
    getPublicSiteData,
    getAdminOverview,
    saveSiteDataAtomic,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    listAppointments,
    createEnquiry,
    updateEnquiry,
    deleteEnquiry,
    listEnquiries,
    uploadMediaObject,
    deleteMediaAsset,
    verifyConnection,
    exportLiveBackup,
    isNotificationsSchemaReady,
    getNotificationSettings,
    updateNotificationSettings,
    listAdminNotifications,
    createAdminNotification,
    setAdminNotificationRead,
    markAllAdminNotificationsRead,
    syncNotificationStatusByReference,
    deleteNotificationsByReference,
    listNotificationDeliveryLogs,
    hasDeliveryLog,
    recordDeliveryLog,
    isSeoSchemaReady,
    getSeoSettings,
    updateSeoSettings,
  };
}

export type SupabaseRepo = ReturnType<typeof createSupabaseRepository>;

export interface DatabaseSchemaStatus {
  connected: boolean;
  allTablesReady: boolean;
  allBucketsReady: boolean;
  tablesChecked: number;
  tablesReady: number;
  missingTables: string[];
  tableCounts: Record<string, number>;
  isDatabaseEmpty: boolean;
  bucketsPresent: string[];
  missingBuckets: string[];
  diagnosticError?: string;
}

export interface PublicReadStatus {
  configured: boolean;
  ok: boolean;
  error?: string;
}

const ALL_SCHEMA_TABLES: Array<{ name: string; pk: string; dataTable: boolean }> = [
  { name: 'business_settings', pk: 'id', dataTable: true },
  { name: 'services', pk: 'id', dataTable: true },
  { name: 'wellness_programs', pk: 'id', dataTable: true },
  { name: 'product_categories', pk: 'id', dataTable: true },
  { name: 'products', pk: 'id', dataTable: true },
  { name: 'media_library', pk: 'id', dataTable: true },
  { name: 'gallery_items', pk: 'id', dataTable: true },
  { name: 'testimonials', pk: 'id', dataTable: true },
  { name: 'customer_transformations', pk: 'id', dataTable: true },
  { name: 'blog_posts', pk: 'id', dataTable: true },
  { name: 'faqs', pk: 'id', dataTable: true },
  { name: 'offers', pk: 'id', dataTable: true },
  { name: 'appointments', pk: 'id', dataTable: true },
  { name: 'enquiries', pk: 'id', dataTable: true },
  { name: 'migration_history', pk: 'migration_key', dataTable: false },
];

export async function inspectDatabaseDiagnostics(
  adminClient: SupabaseClient,
  publicClient?: SupabaseClient | null,
): Promise<{ schemaStatus: DatabaseSchemaStatus; publicReadStatus: PublicReadStatus }> {
  const tableCounts: Record<string, number> = {};
  const missingTables: string[] = [];
  let connected = false;
  let firstError = '';

  try {
    const results = await Promise.all(
      ALL_SCHEMA_TABLES.map(async (t) => {
        const res = await adminClient
          .from(t.name)
          .select(t.pk, { count: 'exact', head: true });
        return { table: t, res };
      }),
    );

    for (const { table, res } of results) {
      if (res.error) {
        missingTables.push(table.name);
        if (!firstError) firstError = `${table.name}: ${res.error.message}`;
      } else {
        connected = true;
        tableCounts[table.name] = res.count ?? 0;
      }
    }
  } catch (err) {
    firstError = err instanceof Error ? err.message : 'Unable to reach Supabase PostgreSQL.';
  }

  const bucketsPresent: string[] = [];
  const missingBuckets: string[] = [];
  try {
    const { data: buckets, error: bErr } = await adminClient.storage.listBuckets();
    if (bErr) {
      if (!firstError) firstError = `storage.buckets: ${bErr.message}`;
      missingBuckets.push(PUBLIC_MEDIA_BUCKET, PRIVATE_MEDIA_BUCKET);
    } else {
      connected = true;
      const names = new Set((buckets || []).map((b) => b.name));
      for (const expected of [PUBLIC_MEDIA_BUCKET, PRIVATE_MEDIA_BUCKET]) {
        if (names.has(expected)) bucketsPresent.push(expected);
        else missingBuckets.push(expected);
      }
    }
  } catch (err) {
    if (!firstError) {
      firstError = err instanceof Error ? err.message : 'Unable to inspect Supabase Storage buckets.';
    }
    missingBuckets.push(PUBLIC_MEDIA_BUCKET, PRIVATE_MEDIA_BUCKET);
  }

  const tablesReady = ALL_SCHEMA_TABLES.length - missingTables.length;
  const totalDataRows = ALL_SCHEMA_TABLES.filter((t) => t.dataTable).reduce(
    (sum, t) => sum + (tableCounts[t.name] ?? 0),
    0,
  );

  let publicReadStatus: PublicReadStatus = {
    configured: Boolean(publicClient),
    ok: false,
  };
  if (publicClient) {
    try {
      const { error } = await publicClient
        .from('business_settings')
        .select('id', { count: 'exact', head: true });
      if (error) {
        publicReadStatus = { configured: true, ok: false, error: error.message };
      } else {
        publicReadStatus = { configured: true, ok: true };
      }
    } catch (err) {
      publicReadStatus = {
        configured: true,
        ok: false,
        error: err instanceof Error ? err.message : 'Public read check failed.',
      };
    }
  }

  return {
    schemaStatus: {
      connected,
      allTablesReady: missingTables.length === 0,
      allBucketsReady: missingBuckets.length === 0,
      tablesChecked: ALL_SCHEMA_TABLES.length,
      tablesReady,
      missingTables,
      tableCounts,
      isDatabaseEmpty: totalDataRows === 0,
      bucketsPresent,
      missingBuckets,
      ...(firstError ? { diagnosticError: firstError } : {}),
    },
    publicReadStatus,
  };
}

