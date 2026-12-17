import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { INITIAL_SITE_DATA } from './src/data/seedContent';
import {
  escapeCsvCell,
  getTodayIstIso,
  isSafeHttpOrRelativeUrl,
  isSafePrivateStorageRef,
  isValidIsoCalendarDate,
  normalizeEmailAddress,
  normalizeIndianMobile,
} from './src/utils/validation';
import {
  getSupabaseAdminClient,
  getSupabaseEnvStatus,
  getSupabasePublicClient,
} from './src/db/supabaseClient';
import {
  createSupabaseRepository,
  generateBookingRef,
  inspectDatabaseDiagnostics,
  type DatabaseSchemaStatus,
  type PublicReadStatus,
  type SupabaseRepo,
} from './src/db/supabaseRepo';
import { type SupabaseClient } from '@supabase/supabase-js';
import {
  getMigrationLockStatus,
  migrateLocalStoreToSupabase,
  MigrationConflictError,
  MigrationLockedError,
  type MigrationLockStatus,
} from './src/db/migrateToSupabase';
import { buildZipArchive, type ZipFileEntry } from './src/utils/zipArchive';
import {
  buildCustomerBookingConfirmationEmail,
  buildOwnerBookingEmail,
  buildOwnerEnquiryEmail,
  buildTestNotificationEmail,
  createDeliveryLogId,
  createResendTransport,
  DEFAULT_NOTIFICATION_SETTINGS,
  getNotificationEnvStatus,
  getResendConfig,
  sendEmailSafely,
  type EmailTransportFn,
  type NotificationPersistenceAdapter,
} from './src/services/notificationsService';
import {
  buildRobotsTxt,
  buildXmlSitemap,
  DEFAULT_SEO_SETTINGS,
  escapeHtmlAttr,
  extractAndValidateGscCode,
  normalizeCanonicalDomain,
  normalizeGaMeasurementId,
  resolvePageSeo,
  safeJsonLdStringify,
  STATIC_PUBLIC_ROUTES,
} from './src/utils/seo';
import { createCompressionMiddleware } from './src/utils/compressionMiddleware';
import {
  computeWeakOrStrongEtag,
  createPublicSiteDataCache,
  type CachedPublicSiteData,
} from './src/utils/publicCache';
import { getOptimizedAssetEntry } from './src/utils/imageOptimization';
import type {
  AdminNotificationItem,
  AppointmentRecord,
  AppointmentStatus,
  BlogPost,
  BusinessSettings,
  ContactEnquiry,
  Language,
  MediaAsset,
  NotificationDeliveryLogItem,
  NotificationSettings,
  NotificationType,
  PageSeoOverride,
  SeoSettings,
  SiteData,
} from './src/types/wellness';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DATA_DIR = path.resolve(__dirname, 'data');
const DEFAULT_STORE_PATH = path.resolve(DEFAULT_DATA_DIR, 'store.json');
const DEFAULT_UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');
const DEFAULT_PUBLIC_DIR = path.resolve(__dirname, 'public');

interface PersistedStore {
  siteData: SiteData;
  appointments: AppointmentRecord[];
  enquiries: ContactEnquiry[];
  notifications?: AdminNotificationItem[];
  notificationSettings?: NotificationSettings;
  deliveryLogs?: NotificationDeliveryLogItem[];
  seoSettings?: SeoSettings;
}

export function getRequestOriginSafe(req: Request): string {
  const configuredAppUrl = process.env.APP_URL?.trim();
  const forwardedHostRaw = req.get('x-forwarded-host') || req.get('host') || '';
  const forwardedHost = forwardedHostRaw.split(',')[0].trim();
  const forwardedProtoRaw =
    req.get('x-forwarded-proto') ||
    req.protocol ||
    (forwardedHost.endsWith('.vercel.app') ? 'https' : 'http');
  const forwardedProto = forwardedProtoRaw.split(',')[0].trim() === 'https' ? 'https' : 'http';

  if (forwardedHost && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(forwardedHost)) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  if (configuredAppUrl) {
    try {
      return new URL(configuredAppUrl).origin;
    } catch {
      // ignore invalid APP_URL
    }
  }
  return 'http://localhost:3000';
}

export function applyRouteSeoToHtml(
  templateHtml: string,
  params: {
    pathname: string;
    lang: Language;
    siteData: SiteData;
    requestOrigin: string;
  },
): { html: string; statusCode: number; headers: Record<string, string> } {
  const resolved = resolvePageSeo({
    pathname: params.pathname,
    lang: params.lang,
    siteData: params.siteData,
    requestOrigin: params.requestOrigin,
  });

  const metaLines: string[] = [
    `<title>${escapeHtmlAttr(resolved.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(resolved.description)}" />`,
    `<meta name="keywords" content="Bhawna Wellness Center Saharsa, Wellness Center in Saharsa, Weight Loss Center in Saharsa, Weight Gain Program in Saharsa, Fitness and Nutrition Center in Saharsa, Wellness Consultation in Saharsa, Healthy Breakfast in Saharsa, Nutrition Guidance in Saharsa" />`,
    `<meta name="robots" content="${escapeHtmlAttr(resolved.robots)}" />`,
  ];

  if (!resolved.isAdmin && resolved.isKnownRoute) {
    metaLines.push(`<link rel="canonical" href="${escapeHtmlAttr(resolved.canonicalUrl)}" />`);
  }
  if (resolved.gscVerificationCode && !resolved.isAdmin) {
    metaLines.push(
      `<meta name="google-site-verification" content="${escapeHtmlAttr(resolved.gscVerificationCode)}" />`,
    );
  }

  metaLines.push(
    `<meta property="og:type" content="${escapeHtmlAttr(resolved.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(resolved.ogSiteName)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(resolved.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(resolved.description)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(resolved.ogUrl)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(resolved.ogImage)}" />`,
    `<meta property="og:locale" content="${escapeHtmlAttr(resolved.ogLocale)}" />`,
    `<meta property="og:locale:alternate" content="${escapeHtmlAttr(resolved.ogLocaleAlternate)}" />`,
  );

  if (resolved.articlePublishedTime) {
    metaLines.push(
      `<meta property="article:published_time" content="${escapeHtmlAttr(resolved.articlePublishedTime)}" />`,
    );
  }

  metaLines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(resolved.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(resolved.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(resolved.ogImage)}" />`,
  );

  const metaBlock = `<!--BWC_META_START-->\n    ${metaLines.join('\n    ')}\n    <!--BWC_META_END-->`;

  const jsonLdPayload =
    resolved.jsonLd.length === 1
      ? resolved.jsonLd[0]
      : resolved.jsonLd.length > 1
        ? {
            '@context': 'https://schema.org',
            '@graph': resolved.jsonLd.map((item) => {
              const copy = { ...item };
              delete copy['@context'];
              return copy;
            }),
          }
        : null;

  const jsonLdBlock = jsonLdPayload
    ? `<!--BWC_JSONLD_START-->\n    <script type="application/ld+json" id="bwc-dynamic-jsonld">${safeJsonLdStringify(jsonLdPayload)}</script>\n    <!--BWC_JSONLD_END-->`
    : `<!--BWC_JSONLD_START-->\n    <!--BWC_JSONLD_END-->`;

  let preloadBlock = '<!--BWC_PRELOAD_START--><!--BWC_PRELOAD_END-->';
  if (params.pathname === '/' && !resolved.isAdmin) {
    const heroSrc = params.siteData.settings?.heroImage;
    if (heroSrc && isSafeHttpOrRelativeUrl(heroSrc)) {
      const optimizedHero = getOptimizedAssetEntry(heroSrc);
      if (optimizedHero) {
        preloadBlock = `<!--BWC_PRELOAD_START-->\n    <link rel="preload" as="image" type="image/webp" href="${escapeHtmlAttr(optimizedHero.webpLarge)}" imagesrcset="${escapeHtmlAttr(optimizedHero.webpSrcSet)}" imagesizes="(max-width: 1024px) 100vw, 50vw" fetchpriority="high" />\n    <!--BWC_PRELOAD_END-->`;
      } else {
        preloadBlock = `<!--BWC_PRELOAD_START-->\n    <link rel="preload" as="image" href="${escapeHtmlAttr(heroSrc)}" fetchpriority="high" />\n    <!--BWC_PRELOAD_END-->`;
      }
    }
  }

  const initialDataBlock =
    !resolved.isAdmin && resolved.isKnownRoute
      ? `<!--BWC_INITIAL_DATA_START-->\n    <script>window.__BWC_INITIAL_DATA__=${safeJsonLdStringify(params.siteData)};</script>\n    <!--BWC_INITIAL_DATA_END-->`
      : '<!--BWC_INITIAL_DATA_START--><!--BWC_INITIAL_DATA_END-->';

  let html = templateHtml.replace(
    /<html\s+lang="[^"]*">/i,
    `<html lang="${params.lang === 'hi' ? 'hi' : 'en'}">`,
  );
  html = html.replace(/<!--BWC_META_START-->[\s\S]*?<!--BWC_META_END-->/, metaBlock);
  html = html.replace(/<!--BWC_PRELOAD_START-->[\s\S]*?<!--BWC_PRELOAD_END-->/, preloadBlock);
  html = html.replace(/<!--BWC_JSONLD_START-->[\s\S]*?<!--BWC_JSONLD_END-->/, jsonLdBlock);
  html = html.replace(
    /<!--BWC_INITIAL_DATA_START-->[\s\S]*?<!--BWC_INITIAL_DATA_END-->/,
    initialDataBlock,
  );

  const headers: Record<string, string> = {};
  if (resolved.isAdmin) {
    headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive';
    headers['Cache-Control'] = 'no-store';
  } else if (!resolved.isKnownRoute || resolved.robots.includes('noindex')) {
    headers['X-Robots-Tag'] = 'noindex, nofollow';
    headers['Cache-Control'] = 'no-cache';
  } else {
    headers['Cache-Control'] = 'public, max-age=0, must-revalidate';
  }

  return {
    html,
    statusCode: resolved.isKnownRoute ? 200 : 404,
    headers,
  };
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getAdminSecrets(): {
  configured: boolean;
  passcode: string;
  sessionSecret: string;
} {
  const passcode = process.env.ADMIN_PASSCODE?.trim() || '';
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim() || '';
  const configured = passcode.length >= 8 && sessionSecret.length >= 32;
  return { configured, passcode, sessionSecret };
}

function safeEqualStrings(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function getMaxBookingDateIstIso(): string {
  const future = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  return getTodayIstIso(future);
}

function matchesImageMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 16) return false;
  if (mime === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mime === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function sanitizeSlugToken(raw: unknown, fallback: string): string {
  const cleaned = sanitizeText(raw, 100)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

function sanitizeStringArray(val: unknown, maxItems = 20, maxItemLen = 280): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => sanitizeText(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function buildAppointmentsCsv(rows: AppointmentRecord[]): string {
  const headers = [
    'ID',
    'Booking Ref',
    'Full Name',
    'Mobile Number',
    'Service',
    'Preferred Date',
    'Preferred Time',
    'Status',
    'Message',
    'Notes',
    'Consent',
    'Created At',
  ];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.bookingRef || '',
        r.fullName,
        r.mobileNumber,
        r.service,
        r.preferredDate,
        r.preferredTime,
        r.status,
        r.message,
        r.notes || '',
        r.consent ? 'Yes' : 'No',
        r.createdAt,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }
  return lines.join('\r\n');
}

function buildEnquiriesCsv(rows: ContactEnquiry[]): string {
  const headers = ['ID', 'Name', 'Phone', 'Subject', 'Message', 'Resolved', 'Created At'];
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.name,
        r.phone,
        r.subject,
        r.message,
        r.resolved ? 'Resolved' : 'Open',
        r.createdAt,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }
  return lines.join('\r\n');
}

export interface CreateAppOptions {
  storePath?: string;
  uploadsDir?: string;
  publicDir?: string;
  supabaseRepo?: SupabaseRepo | null;
  publicSupabaseRepo?: SupabaseRepo | null;
  supabaseAdminClient?: SupabaseClient | null;
  emailTransport?: EmailTransportFn | null;
}

export function createApiApp(options: CreateAppOptions = {}) {
  const storePath = options.storePath || DEFAULT_STORE_PATH;
  const dataDir = path.dirname(storePath);
  const uploadsDir = options.uploadsDir || DEFAULT_UPLOADS_DIR;
  const publicDir = options.publicDir || DEFAULT_PUBLIC_DIR;

  function resolveEmailTransport(): EmailTransportFn | null {
    if (options.emailTransport !== undefined) return options.emailTransport;
    return createResendTransport();
  }

  function resolveSupabaseAdminClient(): SupabaseClient | null {
    if (options.supabaseAdminClient !== undefined) return options.supabaseAdminClient;
    return getSupabaseAdminClient();
  }

  function resolveAdminRepo(): SupabaseRepo | null {
    if (options.supabaseRepo !== undefined) return options.supabaseRepo;
    const client = resolveSupabaseAdminClient();
    return client ? createSupabaseRepository(client) : null;
  }

  function resolvePublicRepo(): SupabaseRepo | null {
    if (options.publicSupabaseRepo !== undefined) return options.publicSupabaseRepo;
    const publicClient = getSupabasePublicClient();
    if (publicClient) return createSupabaseRepository(publicClient);
    if (options.supabaseRepo !== undefined) return options.supabaseRepo;
    const adminClient = resolveSupabaseAdminClient();
    return adminClient ? createSupabaseRepository(adminClient) : null;
  }

  const isVercelEnv = Boolean(process.env.VERCEL);
  const isServerlessReadOnly =
    Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) && !options.storePath;

  function createDefaultPersistedStore(): PersistedStore {
    return {
      siteData: structuredClone(INITIAL_SITE_DATA),
      appointments: [],
      enquiries: [],
      notifications: [],
      notificationSettings: { ...DEFAULT_NOTIFICATION_SETTINGS },
      deliveryLogs: [],
      seoSettings: structuredClone(DEFAULT_SEO_SETTINGS),
    };
  }

  function ensureDirs(): boolean {
    try {
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      return true;
    } catch {
      return false;
    }
  }

  function loadStore(): PersistedStore {
    if (!fs.existsSync(storePath)) {
      const initial = createDefaultPersistedStore();
      if (!isServerlessReadOnly && ensureDirs()) {
        try {
          fs.writeFileSync(storePath, JSON.stringify(initial, null, 2), 'utf8');
        } catch {
          // Read-only filesystem (e.g. serverless): return clean in-memory snapshot
        }
      }
      return initial;
    }
    try {
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedStore>;
      if (!parsed || !parsed.siteData) {
        throw new Error('Invalid store structure');
      }
      return {
        siteData: parsed.siteData,
        appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        notificationSettings: parsed.notificationSettings
          ? { ...DEFAULT_NOTIFICATION_SETTINGS, ...parsed.notificationSettings }
          : { ...DEFAULT_NOTIFICATION_SETTINGS },
        deliveryLogs: Array.isArray(parsed.deliveryLogs) ? parsed.deliveryLogs : [],
        seoSettings: parsed.seoSettings
          ? { ...DEFAULT_SEO_SETTINGS, ...parsed.seoSettings }
          : structuredClone(DEFAULT_SEO_SETTINGS),
      };
    } catch {
      const fallback = createDefaultPersistedStore();
      if (!isServerlessReadOnly && ensureDirs()) {
        try {
          fs.writeFileSync(storePath, JSON.stringify(fallback, null, 2), 'utf8');
        } catch {
          // Read-only filesystem fallback
        }
      }
      return fallback;
    }
  }

  function saveStore(store: PersistedStore) {
    if (isServerlessReadOnly || !ensureDirs()) {
      throw new Error(
        'Local file storage is unavailable in read-only serverless mode. Configure Supabase environment variables.',
      );
    }
    const tmpPath = `${storePath}.tmp`;
    const sanitizedStore: PersistedStore = {
      siteData: store.siteData,
      appointments: store.appointments,
      enquiries: store.enquiries,
      notifications: store.notifications || [],
      notificationSettings: store.notificationSettings || { ...DEFAULT_NOTIFICATION_SETTINGS },
      deliveryLogs: store.deliveryLogs || [],
      seoSettings: store.seoSettings || structuredClone(DEFAULT_SEO_SETTINGS),
    };
    fs.writeFileSync(tmpPath, JSON.stringify(sanitizedStore, null, 2), 'utf8');
    fs.renameSync(tmpPath, storePath);
  }

  function buildNotificationAdapter(repo: SupabaseRepo | null): NotificationPersistenceAdapter {
    if (repo) {
      return {
        getNotificationSettings: () => repo.getNotificationSettings(),
        updateNotificationSettings: (patch) => repo.updateNotificationSettings(patch),
        hasDeliveryLog: (dedupeKey) => repo.hasDeliveryLog(dedupeKey),
        recordDeliveryLog: (entry) => repo.recordDeliveryLog(entry),
      };
    }
    return {
      async getNotificationSettings() {
        return loadStore().notificationSettings || { ...DEFAULT_NOTIFICATION_SETTINGS };
      },
      async updateNotificationSettings(patch) {
        const store = loadStore();
        const next: NotificationSettings = {
          ...(store.notificationSettings || DEFAULT_NOTIFICATION_SETTINGS),
          ...patch,
        };
        store.notificationSettings = next;
        saveStore(store);
        return next;
      },
      async hasDeliveryLog(dedupeKey) {
        const logs = loadStore().deliveryLogs || [];
        return logs.some((l) => l.dedupeKey === dedupeKey && l.status === 'sent');
      },
      async recordDeliveryLog(entry) {
        const store = loadStore();
        const logs = store.deliveryLogs || [];
        const existingIdx = logs.findIndex((l) => l.dedupeKey === entry.dedupeKey);
        const item: NotificationDeliveryLogItem = {
          ...entry,
          id: createDeliveryLogId(entry.dedupeKey),
          createdAt: new Date().toISOString(),
        };
        if (existingIdx >= 0) logs[existingIdx] = item;
        else logs.unshift(item);
        store.deliveryLogs = logs.slice(0, 100);
        saveStore(store);
      },
    };
  }

  async function createNotificationAndDispatch(params: {
    repo: SupabaseRepo | null;
    type: NotificationType;
    eventKey: string;
    referenceId: string;
    customerName: string;
    summary: string;
    recordStatus: string;
    appointment?: AppointmentRecord;
    enquiry?: ContactEnquiry;
    preferredLang?: Language;
  }) {
    const adapter = buildNotificationAdapter(params.repo);
    const transport = resolveEmailTransport();

    // 1. Persist admin notification (idempotent by eventKey)
    try {
      if (params.repo) {
        await params.repo.createAdminNotification({
          eventKey: params.eventKey,
          type: params.type,
          referenceId: params.referenceId,
          customerName: params.customerName,
          summary: params.summary,
          recordStatus: params.recordStatus,
        });
      } else {
        const store = loadStore();
        const list = store.notifications || [];
        if (!list.some((n) => n.eventKey === params.eventKey)) {
          list.unshift({
            id: `ntf-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
            eventKey: params.eventKey,
            type: params.type,
            referenceId: params.referenceId,
            customerName: params.customerName,
            summary: params.summary,
            recordStatus: params.recordStatus,
            isRead: false,
            createdAt: new Date().toISOString(),
          });
          store.notifications = list.slice(0, 200);
          saveStore(store);
        }
      }
    } catch {
      // Notification storage error must never break customer booking/enquiry submission
    }

    // 2. Dispatch optional Resend emails (never fails booking/enquiry)
    try {
      const notifSettings = await adapter.getNotificationSettings();
      if (!notifSettings.emailEnabled) return;

      let businessSettings: BusinessSettings = INITIAL_SITE_DATA.settings;
      if (params.repo) {
        try {
          businessSettings = (await params.repo.getPublicSiteData()).settings;
        } catch {
          businessSettings = INITIAL_SITE_DATA.settings;
        }
      } else {
        businessSettings = loadStore().siteData.settings;
      }

      if (params.type === 'appointment' && params.appointment) {
        if (notifSettings.notifyOnBooking && notifSettings.ownerEmail) {
          const ownerEmailContent = buildOwnerBookingEmail(params.appointment, businessSettings);
          await sendEmailSafely({
            adapter,
            transport,
            dedupeKey: `owner_booking:${params.appointment.id}`,
            notificationType: 'owner_booking',
            referenceId: params.appointment.id,
            recipientEmail: notifSettings.ownerEmail,
            subject: ownerEmailContent.subject,
            html: ownerEmailContent.html,
            text: ownerEmailContent.text,
          });
        }

        if (
          notifSettings.customerConfirmationEnabled &&
          params.appointment.customerEmail
        ) {
          const customerEmailContent = buildCustomerBookingConfirmationEmail(
            params.appointment,
            businessSettings,
            params.preferredLang || 'en',
          );
          await sendEmailSafely({
            adapter,
            transport,
            dedupeKey: `customer_booking_confirmation:${params.appointment.id}`,
            notificationType: 'customer_booking_confirmation',
            referenceId: params.appointment.id,
            recipientEmail: params.appointment.customerEmail,
            subject: customerEmailContent.subject,
            html: customerEmailContent.html,
            text: customerEmailContent.text,
            updateGlobalStatus: false,
          });
        }
      }

      if (params.type === 'enquiry' && params.enquiry) {
        if (notifSettings.notifyOnEnquiry && notifSettings.ownerEmail) {
          const ownerEnquiryContent = buildOwnerEnquiryEmail(params.enquiry, businessSettings);
          await sendEmailSafely({
            adapter,
            transport,
            dedupeKey: `owner_enquiry:${params.enquiry.id}`,
            notificationType: 'owner_enquiry',
            referenceId: params.enquiry.id,
            recipientEmail: notifSettings.ownerEmail,
            subject: ownerEnquiryContent.subject,
            html: ownerEnquiryContent.html,
            text: ownerEnquiryContent.text,
          });
        }
      }
    } catch {
      // Email failure must never fail booking or enquiry requests
    }
  }

  // Revoked token registry (jti -> exp unix seconds), rate-limit buckets, and duplicate-submit protection
  const revokedTokens = new Map<string, number>();
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  const recentSubmissions = new Map<
    string,
    { status: number; body: Record<string, unknown>; expiresAt: number }
  >();
  const inFlightSubmissions = new Set<string>();

  function pruneInMemoryRegistries() {
    const nowMs = Date.now();
    const nowSec = Math.floor(nowMs / 1000);
    for (const [key, bucket] of rateBuckets.entries()) {
      if (bucket.resetAt <= nowMs) rateBuckets.delete(key);
    }
    for (const [jti, exp] of revokedTokens.entries()) {
      if (exp <= nowSec) revokedTokens.delete(jti);
    }
    for (const [key, entry] of recentSubmissions.entries()) {
      if (entry.expiresAt <= nowMs) recentSubmissions.delete(key);
    }
  }

  if (!isVercelEnv) {
    const cleanupTimer = setInterval(pruneInMemoryRegistries, 5 * 60 * 1000);
    cleanupTimer.unref();
  }

  function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    if (rateBuckets.size > 1000 || recentSubmissions.size > 500 || revokedTokens.size > 500) {
      pruneInMemoryRegistries();
    }
    if (rateBuckets.size > 10000) {
      for (const [k, b] of rateBuckets.entries()) {
        if (b.resetAt <= now) rateBuckets.delete(k);
      }
      if (rateBuckets.size > 10000) {
        const firstKey = rateBuckets.keys().next().value;
        if (firstKey) rateBuckets.delete(firstKey);
      }
    }
    const entry = rateBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (entry.count >= maxRequests) return false;
    entry.count += 1;
    return true;
  }

  function signAdminToken(ttlSeconds = 60 * 60 * 4): { token: string; expiresAt: number } | null {
    const { configured, sessionSecret } = getAdminSecrets();
    if (!configured) return null;

    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + ttlSeconds;
    const payload = {
      role: 'admin',
      iat,
      exp,
      jti: crypto.randomBytes(16).toString('hex'),
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', sessionSecret).update(encoded).digest('base64url');
    return { token: `${encoded}.${sig}`, expiresAt: exp * 1000 };
  }

  function verifyAdminToken(
    token: string,
  ): { valid: true; jti: string; exp: number } | { valid: false } {
    const { configured, sessionSecret } = getAdminSecrets();
    if (!configured) return { valid: false };

    const parts = token.split('.');
    if (parts.length !== 2) return { valid: false };
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', sessionSecret)
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false };
    }

    try {
      const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
        role?: string;
        exp?: number;
        jti?: string;
      };
      if (
        payload.role !== 'admin' ||
        typeof payload.exp !== 'number' ||
        typeof payload.jti !== 'string' ||
        !payload.jti
      ) {
        return { valid: false };
      }
      const nowSec = Math.floor(Date.now() / 1000);
      if (payload.exp <= nowSec || revokedTokens.has(payload.jti)) {
        return { valid: false };
      }
      return { valid: true, jti: payload.jti, exp: payload.exp };
    } catch {
      return { valid: false };
    }
  }

  interface AdminRequest extends Request {
    adminTokenMeta?: { jti: string; exp: number };
  }

  function requireAdmin(req: AdminRequest, res: Response, next: NextFunction) {
    res.setHeader('Cache-Control', 'no-store');
    const { configured } = getAdminSecrets();
    if (!configured) {
      res.status(503).json({
        error: 'Admin service unavailable until server security secrets are configured.',
      });
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const token = authHeader.slice(7).trim();
    const verified = verifyAdminToken(token);
    if (!verified.valid) {
      res.status(401).json({ error: 'Invalid or expired admin session.' });
      return;
    }
    req.adminTokenMeta = { jti: verified.jti, exp: verified.exp };
    next();
  }

  function validateSiteDataUpdate(
    incoming: Partial<SiteData> | undefined,
    existing: SiteData,
  ): { ok: true; siteData: SiteData } | { ok: false; error: string } {
    if (!incoming || typeof incoming !== 'object' || !incoming.settings) {
      return { ok: false, error: 'Valid siteData payload is required.' };
    }

    const s = incoming.settings;
    const urlChecks: Array<[string, unknown, boolean]> = [
      ['Logo URL', s.logoUrl, true],
      ['Google Maps URL', s.googleMapsUrl, false],
      ['Google Business Profile URL', s.googleBusinessProfileUrl, true],
      ['Instagram URL', s.instagramUrl, true],
      ['Facebook URL', s.facebookUrl, true],
      ['YouTube URL', s.youtubeUrl, true],
      ['Hero Image URL', s.heroImage, false],
      ['About Image URL', s.aboutImage, false],
      ['Breakfast Image URL', s.breakfastImage, false],
      ['Tea Image URL', s.teaImage, false],
    ];

    for (const [label, val, allowEmpty] of urlChecks) {
      if (val === undefined && allowEmpty) continue;
      if (typeof val !== 'string' || !isSafeHttpOrRelativeUrl(val, allowEmpty)) {
        return { ok: false, error: `${label} must be a valid http(s) or relative path URL.` };
      }
    }

    const cleanSettings = {
      businessName: sanitizeText(s.businessName, 120) || existing.settings.businessName,
      hindiName: sanitizeText(s.hindiName, 120) || existing.settings.hindiName,
      logoUrl: s.logoUrl ? sanitizeText(s.logoUrl, 300) : '',
      taglineEn: sanitizeText(s.taglineEn, 200) || existing.settings.taglineEn,
      taglineHi: sanitizeText(s.taglineHi, 200) || existing.settings.taglineHi,
      secondaryTaglineEn:
        sanitizeText(s.secondaryTaglineEn, 220) || existing.settings.secondaryTaglineEn,
      secondaryTaglineHi:
        sanitizeText(s.secondaryTaglineHi, 220) || existing.settings.secondaryTaglineHi,
      address: sanitizeText(s.address, 250) || existing.settings.address,
      addressHi: sanitizeText(s.addressHi, 250) || existing.settings.addressHi,
      primaryPhone: sanitizeText(s.primaryPhone, 30) || existing.settings.primaryPhone,
      secondaryPhone: sanitizeText(s.secondaryPhone, 30) || existing.settings.secondaryPhone,
      whatsappNumber:
        sanitizeText(s.whatsappNumber, 20).replace(/\D/g, '') ||
        existing.settings.whatsappNumber,
      morningHours: sanitizeText(s.morningHours, 60) || existing.settings.morningHours,
      eveningHours: sanitizeText(s.eveningHours, 60) || existing.settings.eveningHours,
      allAgeNoteEn: sanitizeText(s.allAgeNoteEn, 160) || existing.settings.allAgeNoteEn,
      allAgeNoteHi: sanitizeText(s.allAgeNoteHi, 160) || existing.settings.allAgeNoteHi,
      googleMapsUrl: sanitizeText(s.googleMapsUrl, 600),
      googleBusinessProfileUrl: s.googleBusinessProfileUrl
        ? sanitizeText(s.googleBusinessProfileUrl, 600)
        : '',
      instagramUrl: s.instagramUrl ? sanitizeText(s.instagramUrl, 300) : '',
      facebookUrl: s.facebookUrl ? sanitizeText(s.facebookUrl, 300) : '',
      youtubeUrl: s.youtubeUrl ? sanitizeText(s.youtubeUrl, 300) : '',
      heroHeadlineEn: sanitizeText(s.heroHeadlineEn, 220) || existing.settings.heroHeadlineEn,
      heroHeadlineHi: sanitizeText(s.heroHeadlineHi, 220) || existing.settings.heroHeadlineHi,
      heroSubtextEn: sanitizeText(s.heroSubtextEn, 400) || existing.settings.heroSubtextEn,
      heroSubtextHi: sanitizeText(s.heroSubtextHi, 400) || existing.settings.heroSubtextHi,
      heroImage: sanitizeText(s.heroImage, 400),
      aboutImage: sanitizeText(s.aboutImage, 400),
      breakfastImage: sanitizeText(s.breakfastImage, 400),
      teaImage: sanitizeText(s.teaImage, 400),
      independentAssociateNoticeEn:
        sanitizeText(s.independentAssociateNoticeEn, 500) ||
        existing.settings.independentAssociateNoticeEn,
      independentAssociateNoticeHi:
        sanitizeText(s.independentAssociateNoticeHi, 500) ||
        existing.settings.independentAssociateNoticeHi,
    };

    const verifyCollectionImageUrls = (
      items: unknown,
      keys: string[],
      label: string,
      allowPrivateRef = false,
    ): boolean => {
      if (!Array.isArray(items)) return true;
      for (const item of items) {
        if (!item || typeof item !== 'object') return false;
        const rec = item as Record<string, unknown>;
        for (const k of keys) {
          const val = rec[k];
          if (typeof val === 'string' && val) {
            const safePublic = isSafeHttpOrRelativeUrl(val, true);
            const safePrivate = allowPrivateRef && isSafePrivateStorageRef(val);
            if (!safePublic && !safePrivate) {
              throw new Error(`Unsafe URL detected in ${label} (${k}).`);
            }
          }
        }
      }
      return true;
    };

    try {
      verifyCollectionImageUrls(incoming.services, ['image'], 'services');
      verifyCollectionImageUrls(incoming.programs, ['image'], 'programs');
      verifyCollectionImageUrls(incoming.products, ['image'], 'products');
      verifyCollectionImageUrls(incoming.media, ['url'], 'media', true);
      verifyCollectionImageUrls(incoming.reviews, ['photoUrl'], 'reviews');
      verifyCollectionImageUrls(
        incoming.transformations,
        ['beforeImage', 'afterImage'],
        'transformations',
        true,
      );
      verifyCollectionImageUrls(incoming.blogPosts, ['coverImage'], 'blogPosts');
      verifyCollectionImageUrls(incoming.offers, ['image'], 'offers');
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Invalid URL in content payload.',
      };
    }

    const ensureUniqueSlug = (used: Set<string>, candidate: string, fallbackId: string): string => {
      let base = sanitizeSlugToken(candidate, sanitizeSlugToken(fallbackId, 'item'));
      let slug = base;
      let suffix = 2;
      while (used.has(slug)) {
        slug = `${base}-${suffix}`;
        suffix += 1;
      }
      used.add(slug);
      return slug;
    };

    const usedServiceSlugs = new Set<string>();
    const cleanServices = Array.isArray(incoming.services)
      ? incoming.services.slice(0, 50).map((srv, idx) => {
          const id = sanitizeText(srv.id, 80) || `srv-${Date.now()}-${idx}`;
          const titleEn = sanitizeText(srv.titleEn, 140) || 'Wellness Service';
          const titleHi = sanitizeText(srv.titleHi, 140) || titleEn;
          const faqs = Array.isArray(srv.faqs)
            ? srv.faqs
                .slice(0, 15)
                .map((f) => ({
                  qEn: sanitizeText(f?.qEn, 240),
                  qHi: sanitizeText(f?.qHi, 240),
                  aEn: sanitizeText(f?.aEn, 600),
                  aHi: sanitizeText(f?.aHi, 600),
                }))
                .filter((f) => f.qEn || f.qHi)
            : [];
          return {
            id,
            slug: ensureUniqueSlug(usedServiceSlugs, srv.slug || titleEn, id),
            titleEn,
            titleHi,
            shortDescEn: sanitizeText(srv.shortDescEn, 320),
            shortDescHi: sanitizeText(srv.shortDescHi, 320),
            fullDescEn: sanitizeText(srv.fullDescEn, 2000),
            fullDescHi: sanitizeText(srv.fullDescHi, 2000),
            objectivesEn: sanitizeStringArray(srv.objectivesEn, 12, 200),
            objectivesHi: sanitizeStringArray(srv.objectivesHi, 12, 200),
            suitableForEn: sanitizeText(srv.suitableForEn, 280),
            suitableForHi: sanitizeText(srv.suitableForHi, 280),
            faqs,
            image: sanitizeText(srv.image, 500),
            iconName: sanitizeText(srv.iconName, 40) || 'Activity',
            published: Boolean(srv.published),
            featured: Boolean(srv.featured),
          };
        })
      : existing.services;

    const usedProgramSlugs = new Set<string>();
    const cleanPrograms = Array.isArray(incoming.programs)
      ? incoming.programs.slice(0, 30).map((prog, idx) => {
          const id = sanitizeText(prog.id, 80) || `prog-${Date.now()}-${idx}`;
          const titleEn = sanitizeText(prog.titleEn, 140) || 'Wellness Program';
          const titleHi = sanitizeText(prog.titleHi, 140) || titleEn;
          return {
            id,
            slug: ensureUniqueSlug(usedProgramSlugs, prog.slug || titleEn, id),
            titleEn,
            titleHi,
            overviewEn: sanitizeText(prog.overviewEn, 1500),
            overviewHi: sanitizeText(prog.overviewHi, 1500),
            objectivesEn: sanitizeStringArray(prog.objectivesEn, 12, 200),
            objectivesHi: sanitizeStringArray(prog.objectivesHi, 12, 200),
            audienceEn: sanitizeText(prog.audienceEn, 280),
            audienceHi: sanitizeText(prog.audienceHi, 280),
            processEn: sanitizeStringArray(prog.processEn, 12, 200),
            processHi: sanitizeStringArray(prog.processHi, 12, 200),
            durationLabel: sanitizeText(prog.durationLabel, 80),
            priceLabel: sanitizeText(prog.priceLabel, 80),
            image: sanitizeText(prog.image, 500),
            published: Boolean(prog.published),
          };
        })
      : existing.programs;

    const usedProductSlugs = new Set<string>();
    const cleanProducts = Array.isArray(incoming.products)
      ? incoming.products.slice(0, 60).map((prod, idx) => {
          const id = sanitizeText(prod.id, 80) || `prod-${Date.now()}-${idx}`;
          const nameEn = sanitizeText(prod.nameEn, 140) || 'Nutrition Option';
          const nameHi = sanitizeText(prod.nameHi, 140) || nameEn;
          return {
            id,
            slug: ensureUniqueSlug(usedProductSlugs, prod.slug || nameEn, id),
            nameEn,
            nameHi,
            category: sanitizeText(prod.category, 80) || 'Nutrition Support',
            descriptionEn: sanitizeText(prod.descriptionEn, 1500),
            descriptionHi: sanitizeText(prod.descriptionHi, 1500),
            highlightsEn: sanitizeStringArray(prod.highlightsEn, 12, 200),
            highlightsHi: sanitizeStringArray(prod.highlightsHi, 12, 200),
            servingNoteEn: sanitizeText(prod.servingNoteEn, 400),
            servingNoteHi: sanitizeText(prod.servingNoteHi, 400),
            price: sanitizeText(prod.price, 60),
            image: sanitizeText(prod.image, 500),
            published: Boolean(prod.published),
          };
        })
      : existing.products;

    const ALLOWED_MEDIA_CATEGORIES: ReadonlyArray<MediaAsset['category']> = [
      'Wellness Center',
      'Interior',
      'Healthy Breakfast',
      'American Tea',
      'Nutrition Products',
      'Fitness Activities',
      'Wellness Events',
      'Team',
      'Customer Journeys',
    ];
    const cleanMedia: MediaAsset[] = Array.isArray(incoming.media)
      ? incoming.media.slice(0, 120).map((m, idx) => {
          const catRaw = sanitizeText(m.category, 80) as MediaAsset['category'];
          const category = ALLOWED_MEDIA_CATEGORIES.includes(catRaw)
            ? catRaw
            : 'Wellness Center';
          return {
            id: sanitizeText(m.id, 80) || `med-${Date.now()}-${idx}`,
            url: sanitizeText(m.url, 600),
            storageBucket: sanitizeText(m.storageBucket, 80) || undefined,
            storagePath: sanitizeText(m.storagePath, 240) || undefined,
            visibility: m.visibility === 'private' ? 'private' : 'public',
            captionEn: sanitizeText(m.captionEn, 240) || 'Center Photo',
            captionHi: sanitizeText(m.captionHi, 240) || sanitizeText(m.captionEn, 240) || 'केंद्र फोटो',
            altText: sanitizeText(m.altText, 240) || 'Bhawna Wellness Center Saharsa photo',
            category,
            placement: sanitizeText(m.placement, 80) || 'Gallery',
            aspectRatio: ['4:3', '3:4', '16:9', '1:1'].includes(String(m.aspectRatio))
              ? (m.aspectRatio as MediaAsset['aspectRatio'])
              : '4:3',
            published: Boolean(m.published),
            order:
              typeof m.order === 'number' && Number.isFinite(m.order) && m.order > 0
                ? Math.floor(m.order)
                : idx + 1,
          };
        })
      : existing.media;

    const cleanReviews = Array.isArray(incoming.reviews)
      ? incoming.reviews.slice(0, 100).map((r, idx) => {
          const ratingNum = Number(r.rating);
          const rating =
            Number.isFinite(ratingNum) ? Math.min(5, Math.max(1, Math.round(ratingNum))) : 5;
          const dateVal = isValidIsoCalendarDate(String(r.date || ''))
            ? String(r.date)
            : getTodayIstIso();
          return {
            id: sanitizeText(r.id, 80) || `rev-${Date.now()}-${idx}`,
            authorName: sanitizeText(r.authorName, 100) || 'Member',
            rating,
            date: dateVal,
            commentEn: sanitizeText(r.commentEn, 1000),
            commentHi: sanitizeText(r.commentHi, 1000) || sanitizeText(r.commentEn, 1000),
            programTag: sanitizeText(r.programTag, 80) || 'Wellness Support',
            photoUrl: r.photoUrl ? sanitizeText(r.photoUrl, 500) : undefined,
            published: Boolean(r.published),
          };
        })
      : existing.reviews;

    const cleanTransformations = Array.isArray(incoming.transformations)
      ? incoming.transformations.slice(0, 60).map((t, idx) => {
          const permissionConfirmed = Boolean(t.permissionConfirmed);
          return {
            id: sanitizeText(t.id, 80) || `tr-${Date.now()}-${idx}`,
            customerName: sanitizeText(t.customerName, 100) || 'Member',
            focusArea: sanitizeText(t.focusArea, 100) || 'Weight Management',
            timeframe: sanitizeText(t.timeframe, 60) || '12 Weeks',
            storyEn: sanitizeText(t.storyEn, 1000),
            storyHi: sanitizeText(t.storyHi, 1000) || sanitizeText(t.storyEn, 1000),
            beforeImage: sanitizeText(t.beforeImage, 600),
            afterImage: sanitizeText(t.afterImage, 600),
            permissionConfirmed,
            published: Boolean(t.published) && permissionConfirmed,
          };
        })
      : existing.transformations;

    const ALLOWED_BLOG_CATEGORIES: ReadonlyArray<BlogPost['category']> = [
      'Healthy Lifestyle',
      'Nutrition',
      'Fitness',
      'Weight Management',
      'Healthy Habits',
      'General Wellness',
    ];
    const usedBlogSlugs = new Set<string>();
    const cleanBlogPosts: BlogPost[] = Array.isArray(incoming.blogPosts)
      ? incoming.blogPosts.slice(0, 100).map((b, idx) => {
          const id = sanitizeText(b.id, 80) || `blog-${Date.now()}-${idx}`;
          const titleEn = sanitizeText(b.titleEn, 180) || 'Wellness Article';
          const titleHi = sanitizeText(b.titleHi, 180) || titleEn;
          const publishedAt = isValidIsoCalendarDate(String(b.publishedAt || ''))
            ? String(b.publishedAt)
            : getTodayIstIso();
          const mins = Number(b.readMinutes);
          const blogCatRaw = sanitizeText(b.category, 80) as BlogPost['category'];
          const category = ALLOWED_BLOG_CATEGORIES.includes(blogCatRaw)
            ? blogCatRaw
            : 'Healthy Habits';
          return {
            id,
            slug: ensureUniqueSlug(usedBlogSlugs, b.slug || titleEn, id),
            titleEn,
            titleHi,
            excerptEn: sanitizeText(b.excerptEn, 400),
            excerptHi: sanitizeText(b.excerptHi, 400) || sanitizeText(b.excerptEn, 400),
            contentEn: sanitizeStringArray(b.contentEn, 40, 2000),
            contentHi: sanitizeStringArray(b.contentHi, 40, 2000),
            category,
            coverImage: sanitizeText(b.coverImage, 500),
            publishedAt,
            readMinutes: Number.isFinite(mins) && mins >= 1 ? Math.min(60, Math.round(mins)) : 3,
            featured: Boolean(b.featured),
            published: Boolean(b.published),
          };
        })
      : existing.blogPosts;

    const cleanFaqs = Array.isArray(incoming.faqs)
      ? incoming.faqs.slice(0, 100).map((f, idx) => ({
          id: sanitizeText(f.id, 80) || `faq-${Date.now()}-${idx}`,
          questionEn: sanitizeText(f.questionEn, 280),
          questionHi: sanitizeText(f.questionHi, 280) || sanitizeText(f.questionEn, 280),
          answerEn: sanitizeText(f.answerEn, 1500),
          answerHi: sanitizeText(f.answerHi, 1500) || sanitizeText(f.answerEn, 1500),
          category: sanitizeText(f.category, 80) || 'General',
          published: Boolean(f.published),
        }))
      : existing.faqs;

    const cleanOffers = Array.isArray(incoming.offers)
      ? incoming.offers.slice(0, 30).map((o, idx) => ({
          id: sanitizeText(o.id, 80) || `off-${Date.now()}-${idx}`,
          titleEn: sanitizeText(o.titleEn, 160),
          titleHi: sanitizeText(o.titleHi, 160) || sanitizeText(o.titleEn, 160),
          subtitleEn: sanitizeText(o.subtitleEn, 320),
          subtitleHi: sanitizeText(o.subtitleHi, 320) || sanitizeText(o.subtitleEn, 320),
          priceLabel: sanitizeText(o.priceLabel, 60),
          detailsEn: sanitizeStringArray(o.detailsEn, 15, 240),
          detailsHi: sanitizeStringArray(o.detailsHi, 15, 240),
          validUntil: o.validUntil ? sanitizeText(o.validUntil, 80) : undefined,
          image: o.image ? sanitizeText(o.image, 500) : undefined,
          published: Boolean(o.published),
        }))
      : existing.offers;

    return {
      ok: true,
      siteData: {
        settings: cleanSettings,
        services: cleanServices,
        programs: cleanPrograms,
        products: cleanProducts,
        media: cleanMedia,
        reviews: cleanReviews,
        transformations: cleanTransformations,
        blogPosts: cleanBlogPosts,
        faqs: cleanFaqs,
        offers: cleanOffers,
      },
    };
  }

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  if (!isVercelEnv) {
    app.use(createCompressionMiddleware(1024));
  }
  app.use(express.json({ limit: '6mb' }));

  // Serve fallback local uploads and static public assets with browser caching
  app.use('/uploads', express.static(uploadsDir, { maxAge: '1d', etag: true }));
  app.use(
    '/assets/optimized',
    express.static(path.resolve(publicDir, 'assets', 'optimized'), {
      maxAge: '7d',
      etag: true,
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=2592000');
      },
    }),
  );

  // Bounded TTL cache (45s) for public published non-PII catalog data; invalidated on admin writes
  const publicSiteCache = createPublicSiteDataCache(45_000);

  function filterPublishedStoreData(store: PersistedStore): SiteData {
    const { siteData } = store;
    return {
      settings: siteData.settings,
      services: siteData.services.filter((s) => s.published),
      programs: siteData.programs.filter((p) => p.published),
      products: siteData.products.filter((p) => p.published),
      media: siteData.media
        .filter((m) => m.published && m.visibility !== 'private')
        .sort((a, b) => a.order - b.order),
      reviews: siteData.reviews.filter((r) => r.published),
      transformations: siteData.transformations.filter(
        (t) => t.published && t.permissionConfirmed,
      ),
      blogPosts: siteData.blogPosts.filter((b) => b.published),
      faqs: siteData.faqs.filter((f) => f.published),
      offers: siteData.offers.filter((o) => o.published),
      seo: store.seoSettings || structuredClone(DEFAULT_SEO_SETTINGS),
    };
  }

  async function loadCachedPublicSiteDataStrict(): Promise<CachedPublicSiteData> {
    return publicSiteCache.get(async () => {
      const repo = resolvePublicRepo();
      if (repo) {
        return repo.getPublicSiteData();
      }
      return filterPublishedStoreData(loadStore());
    });
  }

  async function loadPublicSiteDataForSeo(): Promise<SiteData> {
    try {
      const cached = await loadCachedPublicSiteDataStrict();
      return cached.siteData;
    } catch {
      return filterPublishedStoreData(loadStore());
    }
  }

  app.locals.loadPublicSiteDataForSeo = loadPublicSiteDataForSeo;
  app.locals.invalidatePublicCache = publicSiteCache.invalidate;

  // Lightweight health check (no secrets, no DB schema dumps, no unauthenticated DB load)
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  });

  // Dynamic robots.txt & XML sitemap (cached via publicSiteCache + ETag/304)
  app.get('/robots.txt', async (req, res) => {
    const siteData = await loadPublicSiteDataForSeo();
    const body = buildRobotsTxt(siteData, getRequestOriginSafe(req));
    const etag = computeWeakOrStrongEtag(body);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }
    res.send(body);
  });

  app.get('/sitemap.xml', async (req, res) => {
    const siteData = await loadPublicSiteDataForSeo();
    const body = buildXmlSitemap(siteData, getRequestOriginSafe(req));
    const etag = computeWeakOrStrongEtag(body);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }
    res.send(body);
  });

  // Public site content endpoint (published non-PII data, TTL-cached + ETag/304)
  app.get('/api/site-data', async (req, res) => {
    try {
      const cached = await loadCachedPublicSiteDataStrict();
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      res.setHeader('ETag', cached.etag);
      if (req.headers['if-none-match'] === cached.etag) {
        res.status(304).end();
        return;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.send(cached.json);
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.status(503).json({
        error: 'Website database is temporarily unavailable. Please verify Supabase setup.',
      });
    }
  });

  // Public appointment submission (Asia/Kolkata date validation, atomic DB insert)
  app.post('/api/appointments', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`appt:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 100);
    const mobileRaw = sanitizeText(req.body?.mobileNumber, 20);
    const emailRaw = typeof req.body?.customerEmail === 'string' ? req.body.customerEmail.trim() : '';
    const customerEmail = emailRaw ? normalizeEmailAddress(emailRaw) : null;
    if (emailRaw && !customerEmail) {
      res.status(400).json({ error: 'Please provide a valid email address or leave it blank.' });
      return;
    }
    const preferredLang: Language = req.body?.preferredLang === 'hi' ? 'hi' : 'en';
    const service = sanitizeText(req.body?.service, 120);
    const preferredDate = sanitizeText(req.body?.preferredDate, 20);
    const preferredTime = sanitizeText(req.body?.preferredTime, 60);
    const message = sanitizeText(req.body?.message, 600);
    const consent = req.body?.consent === true;

    if (fullName.length < 2 || !service || !preferredDate || !preferredTime || !consent) {
      res.status(400).json({ error: 'Please complete all required fields and privacy consent.' });
      return;
    }

    const mobileNumber = normalizeIndianMobile(mobileRaw);
    if (!mobileNumber) {
      res.status(400).json({ error: 'Please provide a valid 10-digit Indian mobile number.' });
      return;
    }

    if (!isValidIsoCalendarDate(preferredDate)) {
      res.status(400).json({ error: 'Please select a valid date.' });
      return;
    }
    const todayIst = getTodayIstIso();
    const maxDateIst = getMaxBookingDateIstIso();
    if (preferredDate < todayIst || preferredDate > maxDateIst) {
      res.status(400).json({
        error: 'Preferred date must be today or within the next 12 months (IST).',
      });
      return;
    }

    const idempotencyKeyRaw = req.header('Idempotency-Key') || req.body?.idempotencyKey;
    const idempotencyKey =
      typeof idempotencyKeyRaw === 'string' && /^[a-zA-Z0-9_-]{8,100}$/.test(idempotencyKeyRaw.trim())
        ? `idem:appt:${idempotencyKeyRaw.trim()}`
        : '';
    const fingerprint = `fp:appt:${mobileNumber}|${service.toLowerCase()}|${preferredDate}|${preferredTime.toLowerCase()}`;

    const nowMs = Date.now();
    if (idempotencyKey) {
      const cached = recentSubmissions.get(idempotencyKey);
      if (cached && cached.expiresAt > nowMs) {
        res.status(cached.status).json(cached.body);
        return;
      }
      if (inFlightSubmissions.has(idempotencyKey)) {
        res.status(409).json({
          error: 'Your consultation request is already being processed. Please wait a moment.',
        });
        return;
      }
    }

    const recentDup = recentSubmissions.get(fingerprint);
    if ((recentDup && recentDup.expiresAt > nowMs) || inFlightSubmissions.has(fingerprint)) {
      res.status(409).json({
        error:
          'A consultation request with these details was just received. Please wait a minute before submitting again.',
      });
      return;
    }

    if (idempotencyKey) inFlightSubmissions.add(idempotencyKey);
    inFlightSubmissions.add(fingerprint);

    try {
      const repo = resolveAdminRepo();
      if (repo) {
        try {
          const record = await repo.createAppointment({
            fullName,
            mobileNumber,
            ...(customerEmail ? { customerEmail } : {}),
            service,
            preferredDate,
            preferredTime,
            message,
            consent: true,
          });
          await createNotificationAndDispatch({
            repo,
            type: 'appointment',
            eventKey: `appointment:${record.id}`,
            referenceId: record.id,
            customerName: record.fullName,
            summary: `${record.service} · ${record.preferredDate} · ${record.preferredTime}`,
            recordStatus: record.status,
            appointment: record,
            preferredLang,
          });
          const responseBody = {
            appointment: {
              id: record.id,
              bookingRef: record.bookingRef,
              status: record.status,
              preferredDate: record.preferredDate,
              preferredTime: record.preferredTime,
            },
          };
          if (idempotencyKey) {
            recentSubmissions.set(idempotencyKey, {
              status: 201,
              body: responseBody,
              expiresAt: Date.now() + 120 * 1000,
            });
          }
          recentSubmissions.set(fingerprint, {
            status: 201,
            body: responseBody,
            expiresAt: Date.now() + 45 * 1000,
          });
          res.status(201).json(responseBody);
          return;
        } catch {
          res.status(503).json({
            error: 'Database error while saving consultation request. Please try again.',
          });
          return;
        }
      }

      if (isServerlessReadOnly) {
        res.status(503).json({
          error:
            'Database service is not configured for this deployment. Please configure Supabase environment variables.',
        });
        return;
      }

      const store = loadStore();
      const record: AppointmentRecord = {
        id: `apt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        bookingRef: generateBookingRef(preferredDate),
        fullName,
        mobileNumber,
        ...(customerEmail ? { customerEmail } : {}),
        service,
        preferredDate,
        preferredTime,
        message,
        consent: true,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };
      store.appointments.unshift(record);
      saveStore(store);

      await createNotificationAndDispatch({
        repo: null,
        type: 'appointment',
        eventKey: `appointment:${record.id}`,
        referenceId: record.id,
        customerName: record.fullName,
        summary: `${record.service} · ${record.preferredDate} · ${record.preferredTime}`,
        recordStatus: record.status,
        appointment: record,
        preferredLang,
      });

      const responseBody = {
        appointment: {
          id: record.id,
          bookingRef: record.bookingRef,
          status: record.status,
          preferredDate: record.preferredDate,
          preferredTime: record.preferredTime,
        },
      };
      if (idempotencyKey) {
        recentSubmissions.set(idempotencyKey, {
          status: 201,
          body: responseBody,
          expiresAt: Date.now() + 120 * 1000,
        });
      }
      recentSubmissions.set(fingerprint, {
        status: 201,
        body: responseBody,
        expiresAt: Date.now() + 45 * 1000,
      });

      res.status(201).json(responseBody);
    } finally {
      if (idempotencyKey) inFlightSubmissions.delete(idempotencyKey);
      inFlightSubmissions.delete(fingerprint);
    }
  });

  // Public contact enquiry submission (atomic DB insert + duplicate-click protection)
  app.post('/api/enquiries', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`enq:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 100);
    const phoneRaw = sanitizeText(req.body?.phone, 20);
    const subject = sanitizeText(req.body?.subject, 120) || 'General Enquiry';
    const message = sanitizeText(req.body?.message, 800);

    const phone = normalizeIndianMobile(phoneRaw);
    if (name.length < 2 || !phone || message.length < 3) {
      res.status(400).json({
        error: 'Please enter your name, valid 10-digit Indian mobile number, and message.',
      });
      return;
    }

    const idempotencyKeyRaw = req.header('Idempotency-Key') || req.body?.idempotencyKey;
    const idempotencyKey =
      typeof idempotencyKeyRaw === 'string' && /^[a-zA-Z0-9_-]{8,100}$/.test(idempotencyKeyRaw.trim())
        ? `idem:enq:${idempotencyKeyRaw.trim()}`
        : '';
    const msgHash = crypto
      .createHash('sha256')
      .update(`${subject.toLowerCase()}|${message.toLowerCase()}`)
      .digest('hex')
      .slice(0, 16);
    const fingerprint = `fp:enq:${phone}|${msgHash}`;

    const nowMs = Date.now();
    if (idempotencyKey) {
      const cached = recentSubmissions.get(idempotencyKey);
      if (cached && cached.expiresAt > nowMs) {
        res.status(cached.status).json(cached.body);
        return;
      }
      if (inFlightSubmissions.has(idempotencyKey)) {
        res.status(409).json({
          error: 'Your enquiry is already being submitted. Please wait a moment.',
        });
        return;
      }
    }

    const recentDup = recentSubmissions.get(fingerprint);
    if ((recentDup && recentDup.expiresAt > nowMs) || inFlightSubmissions.has(fingerprint)) {
      res.status(409).json({
        error: 'This exact enquiry was just received. Please wait a moment before sending again.',
      });
      return;
    }

    if (idempotencyKey) inFlightSubmissions.add(idempotencyKey);
    inFlightSubmissions.add(fingerprint);

    try {
      const repo = resolveAdminRepo();
      if (repo) {
        try {
          const enquiry = await repo.createEnquiry({ name, phone, subject, message });
          await createNotificationAndDispatch({
            repo,
            type: 'enquiry',
            eventKey: `enquiry:${enquiry.id}`,
            referenceId: enquiry.id,
            customerName: enquiry.name,
            summary: `${enquiry.subject}`,
            recordStatus: 'Open',
            enquiry,
          });
          const responseBody = { id: enquiry.id, received: true };
          if (idempotencyKey) {
            recentSubmissions.set(idempotencyKey, {
              status: 201,
              body: responseBody,
              expiresAt: Date.now() + 120 * 1000,
            });
          }
          recentSubmissions.set(fingerprint, {
            status: 201,
            body: responseBody,
            expiresAt: Date.now() + 45 * 1000,
          });
          res.status(201).json(responseBody);
          return;
        } catch {
          res.status(503).json({
            error: 'Database error while saving enquiry. Please try again.',
          });
          return;
        }
      }

      if (isServerlessReadOnly) {
        res.status(503).json({
          error:
            'Database service is not configured for this deployment. Please configure Supabase environment variables.',
        });
        return;
      }

      const store = loadStore();
      const enquiry: ContactEnquiry = {
        id: `enq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        name,
        phone,
        subject,
        message,
        createdAt: new Date().toISOString(),
        resolved: false,
      };
      store.enquiries.unshift(enquiry);
      saveStore(store);

      await createNotificationAndDispatch({
        repo: null,
        type: 'enquiry',
        eventKey: `enquiry:${enquiry.id}`,
        referenceId: enquiry.id,
        customerName: enquiry.name,
        summary: `${enquiry.subject}`,
        recordStatus: 'Open',
        enquiry,
      });

      const responseBody = { id: enquiry.id, received: true };
      if (idempotencyKey) {
        recentSubmissions.set(idempotencyKey, {
          status: 201,
          body: responseBody,
          expiresAt: Date.now() + 120 * 1000,
        });
      }
      recentSubmissions.set(fingerprint, {
        status: 201,
        body: responseBody,
        expiresAt: Date.now() + 45 * 1000,
      });

      res.status(201).json(responseBody);
    } finally {
      if (idempotencyKey) inFlightSubmissions.delete(idempotencyKey);
      inFlightSubmissions.delete(fingerprint);
    }
  });

  // Admin configuration check (never exposes secrets or keys)
  app.get('/api/admin/auth-status', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const { configured } = getAdminSecrets();
    const supabaseStatus = getSupabaseEnvStatus();
    res.json({
      configured,
      supabaseConfigured: supabaseStatus.configured,
    });
  });

  // Public first-run setup is permanently disabled
  app.all('/api/admin/setup', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(403).json({
      error: 'Public admin registration is disabled. Configure server environment secrets.',
    });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const { configured, passcode: expectedPasscode } = getAdminSecrets();
    if (!configured) {
      res.status(503).json({
        error: 'Admin login is disabled until required server secrets are configured.',
      });
      return;
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    if (!safeEqualStrings(passcode, expectedPasscode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const issued = signAdminToken();
    if (!issued) {
      res.status(503).json({ error: 'Unable to issue session token.' });
      return;
    }
    res.json({ token: issued.token, expiresAt: issued.expiresAt });
  });

  // Admin logout (revokes active token server-side)
  app.post('/api/admin/logout', requireAdmin, (req: AdminRequest, res) => {
    if (req.adminTokenMeta) {
      revokedTokens.set(req.adminTokenMeta.jti, req.adminTokenMeta.exp);
    }
    res.json({ ok: true });
  });

  function getLocalBackupSummary() {
    const storeExists = fs.existsSync(storePath) && fs.statSync(storePath).isFile();
    const storeBytes = storeExists ? fs.statSync(storePath).size : 0;
    let uploadFileCount = 0;
    if (fs.existsSync(uploadsDir)) {
      for (const name of fs.readdirSync(uploadsDir)) {
        const full = path.resolve(uploadsDir, name);
        if (full.startsWith(uploadsDir + path.sep) && fs.statSync(full).isFile()) {
          uploadFileCount += 1;
        }
      }
    }
    let localCounts: Record<string, number> | null = null;
    if (storeExists) {
      try {
        const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8')) as Partial<PersistedStore>;
        localCounts = {
          services: parsed.siteData?.services?.length ?? 0,
          programs: parsed.siteData?.programs?.length ?? 0,
          products: parsed.siteData?.products?.length ?? 0,
          media: parsed.siteData?.media?.length ?? 0,
          blogPosts: parsed.siteData?.blogPosts?.length ?? 0,
          faqs: parsed.siteData?.faqs?.length ?? 0,
          offers: parsed.siteData?.offers?.length ?? 0,
          appointments: Array.isArray(parsed.appointments) ? parsed.appointments.length : 0,
          enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries.length : 0,
        };
      } catch {
        localCounts = null;
      }
    }
    return { storeExists, storeBytes, uploadFileCount, localCounts };
  }

  // Protected admin dashboard data fetch (never fails login or blocks pre-migration tools when tables are empty)
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const repo = resolveAdminRepo();
    const envStatus = getSupabaseEnvStatus();
    const localBackupSummary = getLocalBackupSummary();

    if (repo) {
      const adminClient = resolveSupabaseAdminClient();
      const publicClient = getSupabasePublicClient();

      let migrationStatus: MigrationLockStatus = {
        markerTableReady: false,
        completed: false,
        status: 'marker_table_missing',
      };
      let schemaStatus: DatabaseSchemaStatus | null = null;
      let publicReadStatus: PublicReadStatus = {
        configured: Boolean(publicClient),
        ok: false,
      };

      if (adminClient) {
        try {
          const diag = await inspectDatabaseDiagnostics(adminClient, publicClient);
          schemaStatus = diag.schemaStatus;
          publicReadStatus = diag.publicReadStatus;
        } catch (diagErr) {
          schemaStatus = {
            connected: false,
            allTablesReady: false,
            allBucketsReady: false,
            tablesChecked: 15,
            tablesReady: 0,
            missingTables: [],
            tableCounts: {},
            isDatabaseEmpty: true,
            bucketsPresent: [],
            missingBuckets: [],
            diagnosticError:
              diagErr instanceof Error ? diagErr.message : 'Unable to inspect Supabase schema.',
          };
        }

        try {
          migrationStatus = await getMigrationLockStatus(adminClient);
        } catch (lockErr) {
          migrationStatus = {
            markerTableReady: false,
            completed: false,
            status: 'marker_table_missing',
            errorMessage:
              lockErr instanceof Error ? lockErr.message : 'Unable to check migration_history.',
          };
        }
      }

      try {
        const [
          overview,
          notifSchemaReady,
          notifications,
          notificationSettings,
          notificationDeliveryLogs,
          seoSchemaReady,
          seoSettings,
        ] = await Promise.all([
          repo.getAdminOverview(),
          repo.isNotificationsSchemaReady(),
          repo.listAdminNotifications(60),
          repo.getNotificationSettings(),
          repo.listNotificationDeliveryLogs(25),
          repo.isSeoSchemaReady(),
          repo.getSeoSettings(),
        ]);
        const isEmptyOrPending =
          Boolean(schemaStatus?.isDatabaseEmpty) ||
          (adminClient ? !migrationStatus.completed : false);

        res.json({
          ...overview,
          notifications,
          notificationSettings,
          notificationDeliveryLogs,
          notificationEnvStatus: getNotificationEnvStatus(notifSchemaReady),
          seoSettings,
          seoEnvStatus: { schemaReady: seoSchemaReady },
          storageBackend: 'supabase',
          supabaseStatus: envStatus,
          schemaStatus,
          publicReadStatus,
          migrationStatus,
          localBackupSummary,
          preMigrationMode: isEmptyOrPending,
          overviewError: null,
          storageNote: isEmptyOrPending
            ? 'Connected to Supabase PostgreSQL & Storage (awaiting initial data migration).'
            : 'Connected to Supabase PostgreSQL & Storage.',
        });
        return;
      } catch (err) {
        const overviewError =
          err instanceof Error
            ? err.message
            : 'Unable to load existing site records from Supabase.';
        res.json({
          siteData: null,
          appointments: [],
          enquiries: [],
          notifications: [],
          notificationSettings: { ...DEFAULT_NOTIFICATION_SETTINGS },
          notificationDeliveryLogs: [],
          notificationEnvStatus: getNotificationEnvStatus(false),
          seoSettings: structuredClone(DEFAULT_SEO_SETTINGS),
          seoEnvStatus: { schemaReady: false },
          storageBackend: 'supabase',
          supabaseStatus: envStatus,
          schemaStatus,
          publicReadStatus,
          migrationStatus,
          localBackupSummary,
          preMigrationMode: true,
          overviewError,
          storageNote:
            'Supabase workspace opened in Pre-Migration / Diagnostic mode.',
        });
        return;
      }
    }

    const store = loadStore();
    res.json({
      siteData: store.siteData,
      appointments: store.appointments,
      enquiries: store.enquiries,
      notifications: store.notifications || [],
      notificationSettings: store.notificationSettings || { ...DEFAULT_NOTIFICATION_SETTINGS },
      notificationDeliveryLogs: store.deliveryLogs || [],
      notificationEnvStatus: getNotificationEnvStatus(true),
      seoSettings: store.seoSettings || structuredClone(DEFAULT_SEO_SETTINGS),
      seoEnvStatus: { schemaReady: true },
      storageBackend: 'local-fallback',
      supabaseStatus: envStatus,
      schemaStatus: null,
      publicReadStatus: { configured: false, ok: false },
      migrationStatus: {
        markerTableReady: false,
        completed: false,
        status: 'not_started',
      },
      localBackupSummary,
      preMigrationMode: false,
      overviewError: null,
      storageNote:
        'Temporary local fallback active (data/store.json). Configure SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY to activate permanent Supabase storage.',
    });
  });

  // Protected admin-only downloadable ZIP backup of local data/store.json and public/uploads/
  app.get('/api/admin/backup/download', requireAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const entries: ZipFileEntry[] = [];
      const manifestFiles: Array<{
        archivePath: string;
        bytes: number;
        sha256: string;
      }> = [];

      const resolvedStore = path.resolve(storePath);
      if (
        resolvedStore.startsWith(path.resolve(dataDir) + path.sep) &&
        fs.existsSync(resolvedStore) &&
        fs.statSync(resolvedStore).isFile()
      ) {
        const storeBuf = fs.readFileSync(resolvedStore);
        const hash = crypto.createHash('sha256').update(storeBuf).digest('hex');
        entries.push({
          name: 'data/store.json',
          data: storeBuf,
          mtime: fs.statSync(resolvedStore).mtime,
        });
        manifestFiles.push({
          archivePath: 'data/store.json',
          bytes: storeBuf.length,
          sha256: hash,
        });
      }

      const resolvedUploadsDir = path.resolve(uploadsDir);
      if (fs.existsSync(resolvedUploadsDir)) {
        for (const fileName of fs.readdirSync(resolvedUploadsDir)) {
          const resolvedFile = path.resolve(resolvedUploadsDir, fileName);
          if (!resolvedFile.startsWith(resolvedUploadsDir + path.sep)) continue;
          const st = fs.statSync(resolvedFile);
          if (!st.isFile()) continue;
          const buf = fs.readFileSync(resolvedFile);
          const hash = crypto.createHash('sha256').update(buf).digest('hex');
          const archivePath = `public/uploads/${fileName}`;
          entries.push({ name: archivePath, data: buf, mtime: st.mtime });
          manifestFiles.push({ archivePath, bytes: buf.length, sha256: hash });
        }
      }

      const manifestBuf = Buffer.from(
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            files: manifestFiles,
          },
          null,
          2,
        ),
        'utf8',
      );
      entries.push({ name: 'backup-manifest.json', data: manifestBuf });

      const zipBuf = buildZipArchive(entries);
      const todayIst = getTodayIstIso();
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="bhawna-wellness-local-backup-${todayIst}.zip"`,
      );
      res.send(zipBuf);
    } catch {
      res.status(500).json({ error: 'Unable to create local data backup archive.' });
    }
  });

  // Protected admin idempotent, non-destructive migration trigger (supports dryRun)
  app.post('/api/admin/migrate-to-supabase', requireAdmin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const client = resolveSupabaseAdminClient();
    if (!client) {
      res.status(503).json({
        error: 'Configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running migration.',
      });
      return;
    }

    const dryRun = req.body?.dryRun === true || req.query?.dryRun === 'true';

    try {
      const report = await migrateLocalStoreToSupabase({
        supabaseClient: client,
        storePath,
        uploadsDir,
        publicDir,
        dryRun,
      });
      if (!dryRun) {
        publicSiteCache.invalidate();
      }
      res.json(report);
    } catch (err) {
      if (err instanceof MigrationLockedError) {
        res.status(err.statusCode).json({
          error: err.message,
          alreadyCompleted: err.lockStatus.completed,
          lockStatus: err.lockStatus,
        });
        return;
      }
      if (err instanceof MigrationConflictError) {
        res.status(409).json({
          error: err.message,
          conflicts: err.conflicts,
          report: err.report,
        });
        return;
      }
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Migration failed.',
      });
    }
  });

  // Protected admin siteData save with full field, URL, and atomic DB sync
  app.put('/api/admin/site-data', requireAdmin, async (req, res) => {
    const repo = resolveAdminRepo();
    if (repo) {
      try {
        const currentOverview = await repo.getAdminOverview();
        const validation = validateSiteDataUpdate(
          req.body as Partial<SiteData> | undefined,
          currentOverview.siteData,
        );
        if (!validation.ok) {
          res.status(400).json({ error: validation.error });
          return;
        }
        const saved = await repo.saveSiteDataAtomic(validation.siteData);
        publicSiteCache.invalidate();
        res.json({ ok: true, siteData: saved });
        return;
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to save changes to Supabase.',
        });
        return;
      }
    }

    if (isServerlessReadOnly) {
      res.status(503).json({
        error: 'Supabase is required to persist site content in serverless deployment.',
      });
      return;
    }

    const store = loadStore();
    const validation = validateSiteDataUpdate(
      req.body as Partial<SiteData> | undefined,
      store.siteData,
    );
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }
    store.siteData = validation.siteData;
    saveStore(store);
    publicSiteCache.invalidate();
    res.json({ ok: true, siteData: store.siteData });
  });

  // Protected atomic appointment update
  app.patch('/api/admin/appointments/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const validStatuses: AppointmentStatus[] = [
      'Pending',
      'Confirmed',
      'Rescheduled',
      'Completed',
      'Cancelled',
    ];
    const patch: {
      status?: AppointmentStatus;
      preferredDate?: string;
      preferredTime?: string;
      notes?: string;
    } = {};

    if (req.body?.status && validStatuses.includes(req.body.status)) {
      patch.status = req.body.status;
    }
    if (
      typeof req.body?.preferredDate === 'string' &&
      isValidIsoCalendarDate(req.body.preferredDate)
    ) {
      patch.preferredDate = req.body.preferredDate;
    }
    if (typeof req.body?.preferredTime === 'string' && req.body.preferredTime.trim()) {
      patch.preferredTime = sanitizeText(req.body.preferredTime, 60);
    }
    if (typeof req.body?.notes === 'string') {
      patch.notes = sanitizeText(req.body.notes, 400);
    }

    const repo = resolveAdminRepo();
    if (repo) {
      try {
        const updated = await repo.updateAppointment(id, patch);
        if (!updated) {
          res.status(404).json({ error: 'Appointment not found.' });
          return;
        }
        if (patch.status) {
          await repo
            .syncNotificationStatusByReference('appointment', id, updated.status)
            .catch(() => undefined);
        }
        res.json({ appointment: updated });
        return;
      } catch {
        res.status(500).json({ error: 'Failed to update appointment in database.' });
        return;
      }
    }

    const store = loadStore();
    const target = store.appointments.find((a) => a.id === id);
    if (!target) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    if (patch.status) target.status = patch.status;
    if (patch.preferredDate) target.preferredDate = patch.preferredDate;
    if (patch.preferredTime) target.preferredTime = patch.preferredTime;
    if (patch.notes !== undefined) target.notes = patch.notes;
    if (patch.status && Array.isArray(store.notifications)) {
      store.notifications = store.notifications.map((n) =>
        n.type === 'appointment' && n.referenceId === id
          ? { ...n, recordStatus: target.status }
          : n,
      );
    }
    saveStore(store);
    res.json({ appointment: target });
  });

  // Protected atomic appointment delete
  app.delete('/api/admin/appointments/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const repo = resolveAdminRepo();
    if (repo) {
      try {
        const deleted = await repo.deleteAppointment(id);
        if (!deleted) {
          res.status(404).json({ error: 'Appointment not found.' });
          return;
        }
        await repo
          .deleteNotificationsByReference('appointment', id)
          .catch(() => undefined);
        res.json({ ok: true });
        return;
      } catch {
        res.status(500).json({ error: 'Failed to delete appointment in database.' });
        return;
      }
    }

    const store = loadStore();
    const before = store.appointments.length;
    store.appointments = store.appointments.filter((a) => a.id !== id);
    if (store.appointments.length === before) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    if (Array.isArray(store.notifications)) {
      store.notifications = store.notifications.filter(
        (n) => !(n.type === 'appointment' && n.referenceId === id),
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Protected atomic enquiry update
  app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const resolved = typeof req.body?.resolved === 'boolean' ? req.body.resolved : undefined;

    const repo = resolveAdminRepo();
    if (repo) {
      try {
        if (resolved === undefined) {
          res.status(400).json({ error: 'Valid resolved flag is required.' });
          return;
        }
        const updated = await repo.updateEnquiry(id, resolved);
        if (!updated) {
          res.status(404).json({ error: 'Enquiry not found.' });
          return;
        }
        await repo
          .syncNotificationStatusByReference('enquiry', id, resolved ? 'Resolved' : 'Open')
          .catch(() => undefined);
        res.json({ enquiry: updated });
        return;
      } catch {
        res.status(500).json({ error: 'Failed to update enquiry in database.' });
        return;
      }
    }

    const store = loadStore();
    const target = store.enquiries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    if (resolved !== undefined) target.resolved = resolved;
    if (resolved !== undefined && Array.isArray(store.notifications)) {
      store.notifications = store.notifications.map((n) =>
        n.type === 'enquiry' && n.referenceId === id
          ? { ...n, recordStatus: resolved ? 'Resolved' : 'Open' }
          : n,
      );
    }
    saveStore(store);
    res.json({ enquiry: target });
  });

  // Protected atomic enquiry delete
  app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const repo = resolveAdminRepo();
    if (repo) {
      try {
        const deleted = await repo.deleteEnquiry(id);
        if (!deleted) {
          res.status(404).json({ error: 'Enquiry not found.' });
          return;
        }
        await repo
          .deleteNotificationsByReference('enquiry', id)
          .catch(() => undefined);
        res.json({ ok: true });
        return;
      } catch {
        res.status(500).json({ error: 'Failed to delete enquiry in database.' });
        return;
      }
    }

    const store = loadStore();
    const before = store.enquiries.length;
    store.enquiries = store.enquiries.filter((e) => e.id !== id);
    if (store.enquiries.length === before) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    if (Array.isArray(store.notifications)) {
      store.notifications = store.notifications.filter(
        (n) => !(n.type === 'enquiry' && n.referenceId === id),
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Protected Phase 4 Admin Notification Center & Settings Endpoints
  app.get('/api/admin/notifications', requireAdmin, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const repo = resolveAdminRepo();
      if (repo) {
        const [schemaReady, notifications, settings, deliveryLogs] = await Promise.all([
          repo.isNotificationsSchemaReady(),
          repo.listAdminNotifications(60),
          repo.getNotificationSettings(),
          repo.listNotificationDeliveryLogs(25),
        ]);
        const unreadCount = notifications.filter((n) => !n.isRead).length;
        res.json({
          notifications,
          unreadCount,
          settings,
          deliveryLogs,
          envStatus: getNotificationEnvStatus(schemaReady),
        });
        return;
      }

      const store = loadStore();
      const notifications = store.notifications || [];
      const unreadCount = notifications.filter((n) => !n.isRead).length;
      res.json({
        notifications,
        unreadCount,
        settings: store.notificationSettings || { ...DEFAULT_NOTIFICATION_SETTINGS },
        deliveryLogs: store.deliveryLogs || [],
        envStatus: getNotificationEnvStatus(true),
      });
    } catch {
      res.status(500).json({ error: 'Unable to load notifications.' });
    }
  });

  app.post('/api/admin/notifications/mark-all-read', requireAdmin, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const repo = resolveAdminRepo();
      if (repo) {
        await repo.markAllAdminNotificationsRead();
        res.json({ ok: true, unreadCount: 0 });
        return;
      }

      const store = loadStore();
      const nowIso = new Date().toISOString();
      store.notifications = (store.notifications || []).map((n) =>
        n.isRead ? n : { ...n, isRead: true, readAt: nowIso },
      );
      saveStore(store);
      res.json({ ok: true, unreadCount: 0 });
    } catch {
      res.status(500).json({ error: 'Unable to mark notifications as read.' });
    }
  });

  app.patch('/api/admin/notifications/:id', requireAdmin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = sanitizeText(req.params.id, 80);
    if (typeof req.body?.isRead !== 'boolean') {
      res.status(400).json({ error: 'Valid isRead boolean is required.' });
      return;
    }
    const isRead = req.body.isRead;
    try {
      const repo = resolveAdminRepo();
      if (repo) {
        const updated = await repo.setAdminNotificationRead(id, isRead);
        if (!updated) {
          res.status(404).json({ error: 'Notification not found.' });
          return;
        }
        const all = await repo.listAdminNotifications(60);
        res.json({
          notification: updated,
          unreadCount: all.filter((n) => !n.isRead).length,
        });
        return;
      }

      const store = loadStore();
      const list = store.notifications || [];
      const target = list.find((n) => n.id === id);
      if (!target) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
      }
      target.isRead = isRead;
      target.readAt = isRead ? new Date().toISOString() : undefined;
      saveStore(store);
      res.json({
        notification: target,
        unreadCount: list.filter((n) => !n.isRead).length,
      });
    } catch {
      res.status(500).json({ error: 'Unable to update notification.' });
    }
  });

  app.put('/api/admin/notification-settings', requireAdmin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawEmail = typeof req.body?.ownerEmail === 'string' ? req.body.ownerEmail.trim() : '';
    const validOwnerEmail = rawEmail ? normalizeEmailAddress(rawEmail) : '';
    const emailEnabled = Boolean(req.body?.emailEnabled);
    const notifyOnBooking = req.body?.notifyOnBooking !== false;
    const notifyOnEnquiry = req.body?.notifyOnEnquiry !== false;
    const customerConfirmationEnabled = req.body?.customerConfirmationEnabled !== false;

    if (rawEmail && !validOwnerEmail) {
      res.status(400).json({ error: 'Please enter a valid owner notification email address.' });
      return;
    }
    if (emailEnabled && !validOwnerEmail) {
      res.status(400).json({
        error: 'Owner notification email is required when email notifications are enabled.',
      });
      return;
    }

    try {
      const repo = resolveAdminRepo();
      if (repo) {
        const ready = await repo.isNotificationsSchemaReady();
        if (!ready) {
          res.status(503).json({
            error:
              'Notification tables are not created yet. Run supabase/migrations/003_notifications_system.sql in Supabase SQL Editor first.',
          });
          return;
        }
      }

      const adapter = buildNotificationAdapter(repo);
      const updated = await adapter.updateNotificationSettings({
        ownerEmail: validOwnerEmail || '',
        emailEnabled,
        notifyOnBooking,
        notifyOnEnquiry,
        customerConfirmationEnabled,
      });
      res.json({ ok: true, settings: updated });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to save notification settings.',
      });
    }
  });

  app.put('/api/admin/seo-settings', requireAdmin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const body = req.body as Partial<SeoSettings> | undefined;

    const defaultTitleEn = sanitizeText(body?.defaultTitleEn, 120);
    const defaultTitleHi = sanitizeText(body?.defaultTitleHi, 120);
    const defaultDescriptionEn = sanitizeText(body?.defaultDescriptionEn, 320);
    const defaultDescriptionHi = sanitizeText(body?.defaultDescriptionHi, 320);
    const socialImage = sanitizeText(body?.socialImage, 320);

    if (!defaultTitleEn || !defaultTitleHi || !defaultDescriptionEn || !defaultDescriptionHi) {
      res.status(400).json({
        error: 'Default English and Hindi SEO titles and meta descriptions are required.',
      });
      return;
    }
    if (socialImage && !isSafeHttpOrRelativeUrl(socialImage)) {
      res.status(400).json({ error: 'Social sharing image must be a valid HTTP(S) or site-relative image URL.' });
      return;
    }

    const canonicalDomain = normalizeCanonicalDomain(body?.canonicalDomain ?? '');
    if (canonicalDomain === null) {
      res.status(400).json({
        error: 'Canonical domain must be blank or a valid HTTPS origin (for example https://bhawnawellness.in).',
      });
      return;
    }

    const gaMeasurementId = normalizeGaMeasurementId(body?.gaMeasurementId ?? '');
    if (gaMeasurementId === null) {
      res.status(400).json({
        error: 'Google Analytics Measurement ID must match format G-XXXXXXXXXX.',
      });
      return;
    }
    const gaEnabled = Boolean(body?.gaEnabled);
    if (gaEnabled && !gaMeasurementId) {
      res.status(400).json({
        error: 'Please enter a valid GA4 Measurement ID (G-XXXXXXXXXX) before enabling Google Analytics.',
      });
      return;
    }

    const gscVerificationCode = extractAndValidateGscCode(body?.gscVerificationCode ?? '');
    if (gscVerificationCode === null) {
      res.status(400).json({
        error: 'Google Search Console verification code contains invalid characters or formatting.',
      });
      return;
    }

    const allowedRoutes = new Set(STATIC_PUBLIC_ROUTES.map((r) => r.path));
    const cleanOverrides: Record<string, PageSeoOverride> = {};
    if (body?.pageOverrides && typeof body.pageOverrides === 'object' && !Array.isArray(body.pageOverrides)) {
      for (const [routeKey, rawVal] of Object.entries(body.pageOverrides)) {
        if (!allowedRoutes.has(routeKey) || !rawVal || typeof rawVal !== 'object') continue;
        cleanOverrides[routeKey] = {
          titleEn: sanitizeText(rawVal.titleEn, 120),
          titleHi: sanitizeText(rawVal.titleHi, 120),
          descriptionEn: sanitizeText(rawVal.descriptionEn, 320),
          descriptionHi: sanitizeText(rawVal.descriptionHi, 320),
          noindex: Boolean(rawVal.noindex),
        };
      }
    }

    const validatedSeo: SeoSettings = {
      defaultTitleEn,
      defaultTitleHi,
      defaultDescriptionEn,
      defaultDescriptionHi,
      socialImage: socialImage || DEFAULT_SEO_SETTINGS.socialImage,
      canonicalDomain,
      gaMeasurementId,
      gaEnabled,
      gaConsentRequired: body?.gaConsentRequired !== false,
      gscVerificationCode,
      indexingEnabled: Boolean(body?.indexingEnabled),
      disallowPreviewHosts: body?.disallowPreviewHosts !== false,
      pageOverrides: cleanOverrides,
    };

    try {
      const repo = resolveAdminRepo();
      if (repo) {
        const ready = await repo.isSeoSchemaReady();
        if (!ready) {
          res.status(503).json({
            error:
              'SEO settings table is not created yet. Run supabase/migrations/004_seo_analytics.sql in Supabase SQL Editor first.',
          });
          return;
        }
        const saved = await repo.updateSeoSettings(validatedSeo);
        publicSiteCache.invalidate();
        res.json({ ok: true, seoSettings: saved });
        return;
      }

      const store = loadStore();
      store.seoSettings = validatedSeo;
      saveStore(store);
      publicSiteCache.invalidate();
      res.json({ ok: true, seoSettings: validatedSeo });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to save SEO settings.',
      });
    }
  });

  app.post('/api/admin/notifications/test-email', requireAdmin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`test-email:${ip}`, 5, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many test email attempts. Please wait a few minutes.' });
      return;
    }

    try {
      const repo = resolveAdminRepo();
      const adapter = buildNotificationAdapter(repo);
      const currentSettings = await adapter.getNotificationSettings();
      const requestedEmail =
        typeof req.body?.ownerEmail === 'string' && req.body.ownerEmail.trim()
          ? normalizeEmailAddress(req.body.ownerEmail)
          : normalizeEmailAddress(currentSettings.ownerEmail);

      if (!requestedEmail) {
        res.status(400).json({
          error: 'Please enter and save a valid Owner Notification Email before sending a test email.',
        });
        return;
      }

      const transport = resolveEmailTransport();
      const cfg = getResendConfig();
      const businessSettings = repo
        ? (await repo.getPublicSiteData()).settings
        : loadStore().siteData.settings;
      const testMail = buildTestNotificationEmail(
        requestedEmail,
        businessSettings,
        cfg.fromEmail,
      );

      const result = await sendEmailSafely({
        adapter,
        transport,
        dedupeKey: `test_email:${Date.now()}:${crypto.randomBytes(3).toString('hex')}`,
        notificationType: 'test_email',
        referenceId: 'admin-test',
        recipientEmail: requestedEmail,
        subject: testMail.subject,
        html: testMail.html,
        text: testMail.text,
        updateGlobalStatus: true,
      });

      const updatedSettings = await adapter.getNotificationSettings();
      const deliveryLogs = repo
        ? await repo.listNotificationDeliveryLogs(25)
        : loadStore().deliveryLogs || [];

      if (result.status !== 'sent') {
        res.status(cfg.configured ? 502 : 400).json({
          ok: false,
          error: result.error || 'Unable to deliver test email.',
          settings: updatedSettings,
          deliveryLogs,
        });
        return;
      }

      res.json({
        ok: true,
        messageId: result.messageId,
        settings: updatedSettings,
        deliveryLogs,
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to send test email.',
      });
    }
  });

  // Protected CSV Exports (appointments & enquiries)
  app.get('/api/admin/export/appointments.csv', requireAdmin, async (_req, res) => {
    try {
      const repo = resolveAdminRepo();
      const rows = repo ? await repo.listAppointments() : loadStore().appointments;
      const csv = buildAppointmentsCsv(rows);
      const todayIst = getTodayIstIso();
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="bhawna-wellness-appointments-${todayIst}.csv"`,
      );
      res.send('\uFEFF' + csv);
    } catch {
      res.status(500).json({ error: 'Failed to export appointments CSV.' });
    }
  });

  app.get('/api/admin/export/enquiries.csv', requireAdmin, async (_req, res) => {
    try {
      const repo = resolveAdminRepo();
      const rows = repo ? await repo.listEnquiries() : loadStore().enquiries;
      const csv = buildEnquiriesCsv(rows);
      const todayIst = getTodayIstIso();
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="bhawna-wellness-enquiries-${todayIst}.csv"`,
      );
      res.send('\uFEFF' + csv);
    } catch {
      res.status(500).json({ error: 'Failed to export enquiries CSV.' });
    }
  });

  // Protected live database backup export (JSON snapshot of live Supabase or active store, zero secrets)
  app.get('/api/admin/export/supabase-backup.json', requireAdmin, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const todayIst = getTodayIstIso();
      const repo = resolveAdminRepo();
      const payload = repo
        ? await repo.exportLiveBackup()
        : (() => {
            const store = loadStore();
            return {
              exportedAt: new Date().toISOString(),
              source: 'local-fallback' as const,
              counts: {
                services: store.siteData.services.length,
                programs: store.siteData.programs.length,
                products: store.siteData.products.length,
                media: store.siteData.media.length,
                reviews: store.siteData.reviews.length,
                transformations: store.siteData.transformations.length,
                blogPosts: store.siteData.blogPosts.length,
                faqs: store.siteData.faqs.length,
                offers: store.siteData.offers.length,
                appointments: store.appointments.length,
                enquiries: store.enquiries.length,
              },
              siteData: store.siteData,
              appointments: store.appointments,
              enquiries: store.enquiries,
            };
          })();

      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="bhawna-wellness-live-backup-${todayIst}.json"`,
      );
      res.send(JSON.stringify(payload, null, 2));
    } catch {
      res.status(500).json({ error: 'Failed to generate live database backup.' });
    }
  });

  // Protected safe image upload (Supabase Storage public/private buckets when configured; local fallback otherwise)
  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(`upload:${ip}`, 30, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many uploads. Please wait a few minutes and try again.' });
      return;
    }

    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }
    const mime = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 4 MB.' });
      return;
    }
    if (!matchesImageMagicBytes(buffer, mime)) {
      res.status(400).json({
        error: 'Uploaded file contents do not match a valid JPEG, PNG, or WebP image.',
      });
      return;
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const baseName =
      sanitizeText(req.body?.filename, 40).replace(/[^a-zA-Z0-9_-]/g, '') || 'media';
    const fileName = `${baseName}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
    const visibility: 'public' | 'private' =
      req.body?.visibility === 'private' ? 'private' : 'public';
    const folder = sanitizeText(req.body?.folder, 30).replace(/[^a-zA-Z0-9_-]/g, '') || 'admin';

    const repo = resolveAdminRepo();
    if (repo) {
      try {
        const uploaded = await repo.uploadMediaObject({
          buffer,
          mime,
          fileName,
          visibility,
          folder,
        });
        res.status(201).json(uploaded);
        return;
      } catch (err) {
        res.status(500).json({
          error:
            err instanceof Error
              ? err.message
              : 'Failed to upload image to Supabase Storage.',
        });
        return;
      }
    }

    if (isServerlessReadOnly || !ensureDirs()) {
      res.status(503).json({
        error: 'Supabase Storage is required for media uploads in serverless deployment.',
      });
      return;
    }
    const resolvedPath = path.resolve(uploadsDir, fileName);
    if (!resolvedPath.startsWith(uploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({
      url: `/uploads/${fileName}`,
      visibility: 'public',
      storageBucket: 'local',
      storagePath: fileName,
    });
  });

  // Protected media delete (removes storage object + DB record when using Supabase)
  app.delete('/api/admin/media/:id', requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const repo = resolveAdminRepo();
    if (repo) {
      try {
        const deleted = await repo.deleteMediaAsset(id);
        if (!deleted) {
          res.status(404).json({ error: 'Media item not found.' });
          return;
        }
        publicSiteCache.invalidate();
        res.json({ ok: true });
        return;
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to remove media from Supabase.',
        });
        return;
      }
    }

    const store = loadStore();
    const target = store.siteData.media.find((m) => m.id === id);
    if (!target) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    store.siteData.media = store.siteData.media.filter((m) => m.id !== id);
    saveStore(store);
    publicSiteCache.invalidate();
    res.json({ ok: true });
  });

  // Optional Admin-only AI placement suggestion
  app.post('/api/admin/suggest-placement', requireAdmin, async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. You can still assign category and placement manually.',
      });
      return;
    }
    const imageUrl = sanitizeText(req.body?.imageUrl, 240);
    const notes = sanitizeText(req.body?.notes, 200);
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You assist the admin of Bhawna Wellness Center (Saharsa, Bihar). Based on the image filename/notes: "${imageUrl} ${notes}", suggest a JSON object with keys: category (one of Wellness Center, Interior, Healthy Breakfast, American Tea, Nutrition Products, Fitness Activities, Wellness Events, Team, Customer Journeys), placement (short website placement string), captionEn, altText. Return valid JSON only.`,
      });
      const text = response.text?.trim() || '{}';
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
      const parsed = JSON.parse(cleaned) as Record<string, unknown>;
      res.json({
        suggestion: {
          category: sanitizeText(parsed.category, 60),
          placement: sanitizeText(parsed.placement, 80),
          captionEn: sanitizeText(parsed.captionEn, 200),
          altText: sanitizeText(parsed.altText, 200),
        },
        requiresApproval: true,
      });
    } catch {
      res.status(500).json({
        error: 'Could not generate AI suggestion. Please assign placement manually.',
      });
    }
  });

  // Catch unmatched /api/* routes with clean JSON 404 before SPA fallback or error middleware
  app.use('/api', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Safe error handler for malformed JSON / unexpected API errors
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

async function startServer() {
  const app = createApiApp();
  const loadPublicSiteDataForSeo: () => Promise<SiteData> =
    app.locals.loadPublicSiteDataForSeo ||
    (async () => structuredClone(INITIAL_SITE_DATA));

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    const indexPath = path.resolve(__dirname, 'index.html');
    let cachedDevHtml = '';
    let cachedDevMtime = 0;

    app.get('*', async (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/uploads/') ||
        /\.[a-z0-9]{1,8}$/i.test(req.path)
      ) {
        next();
        return;
      }
      try {
        const stat = fs.statSync(indexPath);
        if (!cachedDevHtml || stat.mtimeMs !== cachedDevMtime) {
          cachedDevHtml = fs.readFileSync(indexPath, 'utf8');
          cachedDevMtime = stat.mtimeMs;
        }
        const siteData = await loadPublicSiteDataForSeo();
        const lang: Language = req.query.lang === 'hi' ? 'hi' : 'en';
        const { html: seoHtml, statusCode, headers } = applyRouteSeoToHtml(cachedDevHtml, {
          pathname: req.path,
          lang,
          siteData,
          requestOrigin: getRequestOriginSafe(req),
        });
        const transformed = await vite.transformIndexHtml(req.originalUrl, seoHtml);
        for (const [key, val] of Object.entries(headers)) {
          res.setHeader(key, val);
        }
        res.status(statusCode).setHeader('Content-Type', 'text/html; charset=utf-8').end(transformed);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distTemplateHtml = fs.readFileSync(path.resolve(distDir, 'index.html'), 'utf8');
    app.use(
      express.static(distDir, {
        index: false,
        etag: true,
        setHeaders: (res, filePath) => {
          if (/\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(?:js|css)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(?:webp|avif|png|jpe?g|svg|ico|woff2?)$/i.test(filePath)) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=604800, stale-while-revalidate=2592000',
            );
          } else {
            res.setHeader('Cache-Control', 'public, max-age=300');
          }
        },
      }),
    );
    app.get('*', async (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        res.status(404).end();
        return;
      }
      try {
        const siteData = await loadPublicSiteDataForSeo();
        const lang: Language = req.query.lang === 'hi' ? 'hi' : 'en';
        const { html, statusCode, headers } = applyRouteSeoToHtml(distTemplateHtml, {
          pathname: req.path,
          lang,
          siteData,
          requestOrigin: getRequestOriginSafe(req),
        });
        for (const [key, val] of Object.entries(headers)) {
          res.setHeader(key, val);
        }
        res.status(statusCode).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
      } catch (err) {
        next(err);
      }
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhawna Wellness Center server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL && process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  startServer();
}
