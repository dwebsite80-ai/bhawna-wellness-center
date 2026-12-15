import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  PUBLIC_MEDIA_BUCKET,
} from './supabaseClient';
import {
  createSupabaseRepository,
  mapSettingsToRow,
  slugifyCategory,
} from './supabaseRepo';
import { INITIAL_SITE_DATA } from '../data/seedContent';
import { isValidIsoCalendarDate, normalizeIndianMobile } from '../utils/validation';
import type {
  AppointmentRecord,
  ContactEnquiry,
  SiteData,
} from '../types/wellness';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

export const MIGRATION_LOCK_KEY = 'initial_store_migration_v1';

interface LegacyStoreShape {
  siteData?: SiteData;
  appointments?: AppointmentRecord[];
  enquiries?: ContactEnquiry[];
}

export interface MigrationConflict {
  scope:
    | 'lock'
    | 'local_data'
    | 'unique_constraint'
    | 'foreign_key'
    | 'validation'
    | 'storage'
    | 'static_assets';
  tableOrTarget: string;
  recordId?: string;
  field?: string;
  message: string;
}

export interface TableMigrationPlan {
  localCount: number;
  wouldInsert: number;
  alreadyExistsSkipped: number;
}

export interface MigrationLockStatus {
  markerTableReady: boolean;
  completed: boolean;
  status: 'not_started' | 'in_progress' | 'completed' | 'failed' | 'marker_table_missing';
  attemptCount?: number;
  completedAt?: string;
  errorMessage?: string;
  updatedAt?: string;
  reportSummary?: Record<string, unknown>;
}

export interface MigrationReport {
  ok: boolean;
  dryRun: boolean;
  alreadyCompleted: boolean;
  lockStatus: MigrationLockStatus;
  buckets: { created: string[]; existing: string[] };
  migratedUploadedFiles: number;
  skippedExistingFiles: number;
  storageFilesToUpload: string[];
  storageFilesExistingSkipped: string[];
  blockingConflicts: MigrationConflict[];
  warnings: MigrationConflict[];
  plan: Record<string, TableMigrationPlan>;
  migrated: {
    settings: number;
    services: number;
    programs: number;
    productCategories: number;
    products: number;
    media: number;
    galleryItems: number;
    reviews: number;
    transformations: number;
    blogPosts: number;
    faqs: number;
    offers: number;
    appointments: number;
    enquiries: number;
  };
  skippedExisting: Record<string, number>;
  staticAssetsChecked: number;
  staticAssetsVerified: number;
  verifiedCounts: Record<string, number>;
  sourceStorePreserved: boolean;
}

export class MigrationLockedError extends Error {
  public readonly statusCode: number;
  public readonly lockStatus: MigrationLockStatus;

  constructor(message: string, statusCode: number, lockStatus: MigrationLockStatus) {
    super(message);
    this.name = 'MigrationLockedError';
    this.statusCode = statusCode;
    this.lockStatus = lockStatus;
  }
}

export class MigrationConflictError extends Error {
  public readonly conflicts: MigrationConflict[];
  public readonly report: MigrationReport;

  constructor(message: string, conflicts: MigrationConflict[], report: MigrationReport) {
    super(message);
    this.name = 'MigrationConflictError';
    this.conflicts = conflicts;
    this.report = report;
  }
}

function guessMimeFromExt(fileName: string): string | null {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return null;
}

function isMissingRelationError(message: string, code?: string): boolean {
  const lower = message.toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    lower.includes('does not exist') ||
    lower.includes('could not find the table')
  );
}

export async function getMigrationLockStatus(
  client: SupabaseClient,
): Promise<MigrationLockStatus> {
  const { data, error } = await client
    .from('migration_history')
    .select(
      'migration_key, status, attempt_count, completed_at, error_message, report, updated_at',
    )
    .eq('migration_key', MIGRATION_LOCK_KEY)
    .maybeSingle();

  if (error) {
    if (isMissingRelationError(error.message, error.code)) {
      return {
        markerTableReady: false,
        completed: false,
        status: 'marker_table_missing',
      };
    }
    throw new Error(`Unable to read migration_history lock status: ${error.message}`);
  }

  if (!data) {
    return {
      markerTableReady: true,
      completed: false,
      status: 'not_started',
    };
  }

  const rawStatus = String(data.status || 'not_started');
  const status: MigrationLockStatus['status'] =
    rawStatus === 'completed' || rawStatus === 'in_progress' || rawStatus === 'failed'
      ? rawStatus
      : 'not_started';

  return {
    markerTableReady: true,
    completed: status === 'completed',
    status,
    attemptCount: typeof data.attempt_count === 'number' ? data.attempt_count : 1,
    completedAt: data.completed_at ? String(data.completed_at) : undefined,
    errorMessage: data.error_message ? String(data.error_message) : undefined,
    updatedAt: data.updated_at ? String(data.updated_at) : undefined,
    reportSummary:
      data.report && typeof data.report === 'object'
        ? (data.report as Record<string, unknown>)
        : undefined,
  };
}

function collectStoreImageReferences(siteData: SiteData): Array<{ label: string; url: string }> {
  const refs: Array<{ label: string; url: string }> = [];
  const pushRef = (label: string, url: string | undefined) => {
    if (typeof url === 'string' && url.trim()) {
      refs.push({ label, url: url.trim() });
    }
  };

  pushRef('settings.logoUrl', siteData.settings.logoUrl);
  pushRef('settings.heroImage', siteData.settings.heroImage);
  pushRef('settings.aboutImage', siteData.settings.aboutImage);
  pushRef('settings.breakfastImage', siteData.settings.breakfastImage);
  pushRef('settings.teaImage', siteData.settings.teaImage);

  siteData.services.forEach((s) => pushRef(`service:${s.id}`, s.image));
  siteData.programs.forEach((p) => pushRef(`program:${p.id}`, p.image));
  siteData.products.forEach((p) => pushRef(`product:${p.id}`, p.image));
  siteData.media.forEach((m) => pushRef(`media:${m.id}`, m.url));
  siteData.blogPosts.forEach((b) => pushRef(`blog:${b.id}`, b.coverImage));
  siteData.offers.forEach((o) => pushRef(`offer:${o.id}`, o.image));
  siteData.reviews.forEach((r) => pushRef(`review:${r.id}`, r.photoUrl));
  siteData.transformations.forEach((t) => {
    pushRef(`transformation:${t.id}:before`, t.beforeImage);
    pushRef(`transformation:${t.id}:after`, t.afterImage);
  });

  return refs;
}

function resolveStaticPublicAssetPath(publicDir: string, assetUrl: string): string | null {
  const cleanRel = assetUrl.replace(/^\/+/, '');
  const resolved = path.resolve(publicDir, cleanRel);
  if (!resolved.startsWith(publicDir + path.sep)) return null;
  return resolved;
}

export async function migrateLocalStoreToSupabase(options?: {
  supabaseClient?: SupabaseClient;
  storePath?: string;
  uploadsDir?: string;
  publicDir?: string;
  dryRun?: boolean;
}): Promise<MigrationReport> {
  const client = options?.supabaseClient || getSupabaseAdminClient();
  if (!client) {
    throw new Error(
      'Supabase credentials are not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before migrating.',
    );
  }

  const dryRun = options?.dryRun === true;
  const storePath = options?.storePath || path.resolve(ROOT_DIR, 'data', 'store.json');
  const uploadsDir = options?.uploadsDir || path.resolve(ROOT_DIR, 'public', 'uploads');
  const publicDir = options?.publicDir || path.resolve(ROOT_DIR, 'public');

  let rawStoreText = '';
  let legacy: LegacyStoreShape = {};
  if (fs.existsSync(storePath)) {
    rawStoreText = fs.readFileSync(storePath, 'utf8');
    legacy = JSON.parse(rawStoreText) as LegacyStoreShape;
  }
  const sourceChecksum = rawStoreText
    ? crypto.createHash('sha256').update(rawStoreText, 'utf8').digest('hex')
    : '';

  const siteData: SiteData = legacy.siteData
    ? structuredClone(legacy.siteData)
    : structuredClone(INITIAL_SITE_DATA);
  const appointments = Array.isArray(legacy.appointments) ? legacy.appointments : [];
  const enquiries = Array.isArray(legacy.enquiries) ? legacy.enquiries : [];

  const lockStatus = await getMigrationLockStatus(client);

  const blockingConflicts: MigrationConflict[] = [];
  const warnings: MigrationConflict[] = [];

  if (!lockStatus.markerTableReady) {
    const msg =
      'Migration lock table (public.migration_history) is not installed yet. Run supabase/migrations/002_migration_lock.sql in Supabase SQL Editor before executing migration.';
    if (dryRun) {
      blockingConflicts.push({
        scope: 'lock',
        tableOrTarget: 'migration_history',
        message: msg,
      });
    } else {
      throw new MigrationLockedError(msg, 409, lockStatus);
    }
  }

  if (lockStatus.completed) {
    const msg = `Initial migration already completed${
      lockStatus.completedAt ? ` at ${lockStatus.completedAt}` : ''
    }. Repeated migration is locked to preserve existing Supabase data and admin edits.`;
    if (dryRun) {
      warnings.push({
        scope: 'lock',
        tableOrTarget: 'migration_history',
        message: msg,
      });
    } else {
      throw new MigrationLockedError(msg, 409, lockStatus);
    }
  } else if (!dryRun && lockStatus.status === 'in_progress') {
    const updatedMs = lockStatus.updatedAt ? Date.parse(lockStatus.updatedAt) : 0;
    const isFresh = Number.isFinite(updatedMs) && Date.now() - updatedMs < 5 * 60 * 1000;
    if (isFresh) {
      throw new MigrationLockedError(
        'Another migration execution is currently in progress. Please wait before retrying.',
        409,
        lockStatus,
      );
    }
  }

  // 1. Inspect local uniqueness, constraints, foreign keys, and static image paths
  const checkLocalUnique = <T extends { id?: string }>(
    items: T[],
    field: keyof T,
    table: string,
  ) => {
    const seen = new Set<string>();
    for (const item of items) {
      const val = String(item[field] || '').trim();
      if (!val) {
        blockingConflicts.push({
          scope: 'local_data',
          tableOrTarget: table,
          recordId: String(item.id || ''),
          field: String(field),
          message: `Missing required ${String(field)} in local ${table}.`,
        });
        continue;
      }
      if (seen.has(val)) {
        blockingConflicts.push({
          scope: 'local_data',
          tableOrTarget: table,
          recordId: String(item.id || ''),
          field: String(field),
          message: `Duplicate local ${String(field)} "${val}" in ${table}.`,
        });
      }
      seen.add(val);
    }
  };

  checkLocalUnique(siteData.services, 'id', 'services');
  checkLocalUnique(siteData.services, 'slug', 'services');
  checkLocalUnique(siteData.programs, 'id', 'wellness_programs');
  checkLocalUnique(siteData.programs, 'slug', 'wellness_programs');
  checkLocalUnique(siteData.products, 'id', 'products');
  checkLocalUnique(siteData.products, 'slug', 'products');
  checkLocalUnique(siteData.media, 'id', 'media_library');
  checkLocalUnique(siteData.reviews, 'id', 'testimonials');
  checkLocalUnique(siteData.transformations, 'id', 'customer_transformations');
  checkLocalUnique(siteData.blogPosts, 'id', 'blog_posts');
  checkLocalUnique(siteData.blogPosts, 'slug', 'blog_posts');
  checkLocalUnique(siteData.faqs, 'id', 'faqs');
  checkLocalUnique(siteData.offers, 'id', 'offers');
  checkLocalUnique(appointments, 'id', 'appointments');
  checkLocalUnique(enquiries, 'id', 'enquiries');

  const uniqueCats = Array.from(
    new Set(siteData.products.map((p) => p.category.trim()).filter(Boolean)),
  );
  const catRows = uniqueCats.map((name, idx) => ({
    id: `cat-${slugifyCategory(name)}`,
    slug: slugifyCategory(name),
    name_en: name,
    name_hi:
      name === 'Healthy Breakfast'
        ? 'हेल्दी ब्रेकफास्ट'
        : name === 'American Tea & Beverages'
          ? 'अमेरिकन टी और पेय'
          : name === 'Trial & Starter Packs'
            ? 'ट्रायल और स्टार्टर पैक'
            : name,
    sort_order: idx + 1,
  }));
  checkLocalUnique(catRows, 'id', 'product_categories');
  checkLocalUnique(catRows, 'slug', 'product_categories');

  const catIds = new Set(catRows.map((c) => c.id));
  for (const prod of siteData.products) {
    const expectedCatId = prod.category.trim() ? `cat-${slugifyCategory(prod.category)}` : null;
    if (expectedCatId && !catIds.has(expectedCatId)) {
      blockingConflicts.push({
        scope: 'foreign_key',
        tableOrTarget: 'products',
        recordId: prod.id,
        field: 'category_id',
        message: `Product ${prod.id} references missing category ${expectedCatId}.`,
      });
    }
  }

  const mediaIds = new Set(siteData.media.map((m) => m.id));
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
  for (const gal of galleryRows) {
    if (!mediaIds.has(gal.media_id)) {
      blockingConflicts.push({
        scope: 'foreign_key',
        tableOrTarget: 'gallery_items',
        recordId: gal.id,
        field: 'media_id',
        message: `Gallery item ${gal.id} references missing media_library ${gal.media_id}.`,
      });
    }
  }

  const serviceIdByTitle = new Map<string, string>();
  for (const s of siteData.services) {
    serviceIdByTitle.set(s.titleEn, s.id);
    serviceIdByTitle.set(s.titleHi, s.id);
  }

  const validStatuses = new Set(['Pending', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled']);
  const localBookingRefs = new Set<string>();
  const normalizedAppointments = appointments.map((a) => {
    const bookingRef =
      a.bookingRef ||
      `BWC-${(a.preferredDate || '20261204').replace(/-/g, '')}-${a.id.slice(-6).toUpperCase()}`;

    if (localBookingRefs.has(bookingRef)) {
      blockingConflicts.push({
        scope: 'local_data',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'booking_ref',
        message: `Duplicate booking reference ${bookingRef} in local appointments.`,
      });
    }
    localBookingRefs.add(bookingRef);

    if (typeof a.fullName !== 'string' || a.fullName.trim().length < 2) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'full_name',
        message: `Appointment ${a.id} fails full_name length constraint (>= 2 chars).`,
      });
    }
    if (!normalizeIndianMobile(String(a.mobileNumber || ''))) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'mobile_number',
        message: `Appointment ${a.id} has invalid Indian mobile number.`,
      });
    }
    if (!isValidIsoCalendarDate(String(a.preferredDate || ''))) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'preferred_date',
        message: `Appointment ${a.id} has invalid ISO preferred_date.`,
      });
    }
    if (a.consent !== true) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'consent',
        message: `Appointment ${a.id} does not have consent = true.`,
      });
    }
    const status = a.status || 'Pending';
    if (!validStatuses.has(status)) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'status',
        message: `Appointment ${a.id} has invalid status "${status}".`,
      });
    }

    const matchedServiceId = serviceIdByTitle.get(a.service) || null;
    if (!matchedServiceId) {
      warnings.push({
        scope: 'foreign_key',
        tableOrTarget: 'appointments',
        recordId: a.id,
        field: 'service_id',
        message: `Appointment ${a.id} service "${a.service}" does not match a current service title; service_id will be stored as NULL.`,
      });
    }

    return {
      id: a.id,
      booking_ref: bookingRef,
      full_name: a.fullName,
      mobile_number: a.mobileNumber,
      service_id: matchedServiceId,
      service: a.service,
      preferred_date: a.preferredDate,
      preferred_time: a.preferredTime,
      message: a.message || '',
      consent: Boolean(a.consent),
      status,
      notes: a.notes || '',
      created_at: a.createdAt || new Date().toISOString(),
    };
  });

  for (const e of enquiries) {
    if (typeof e.name !== 'string' || e.name.trim().length < 2) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'enquiries',
        recordId: e.id,
        field: 'name',
        message: `Enquiry ${e.id} fails name length constraint (>= 2 chars).`,
      });
    }
    if (!normalizeIndianMobile(String(e.phone || ''))) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'enquiries',
        recordId: e.id,
        field: 'phone',
        message: `Enquiry ${e.id} has invalid Indian mobile number.`,
      });
    }
    if (typeof e.message !== 'string' || e.message.trim().length < 3) {
      blockingConflicts.push({
        scope: 'validation',
        tableOrTarget: 'enquiries',
        recordId: e.id,
        field: 'message',
        message: `Enquiry ${e.id} fails message length constraint (>= 3 chars).`,
      });
    }
  }

  // Verify bundled static /assets/* images and local /uploads/* references exist on disk
  const imageRefs = collectStoreImageReferences(siteData);
  let staticAssetsChecked = 0;
  let staticAssetsVerified = 0;
  for (const ref of imageRefs) {
    if (ref.url.startsWith('/assets/')) {
      staticAssetsChecked += 1;
      const diskPath = resolveStaticPublicAssetPath(publicDir, ref.url);
      if (diskPath && fs.existsSync(diskPath) && fs.statSync(diskPath).isFile()) {
        staticAssetsVerified += 1;
      } else {
        blockingConflicts.push({
          scope: 'static_assets',
          tableOrTarget: ref.label,
          message: `Referenced static asset missing on disk: ${ref.url}`,
        });
      }
    } else if (ref.url.startsWith('/uploads/')) {
      const fileName = ref.url.replace(/^\/uploads\//, '');
      const uploadPath = path.resolve(uploadsDir, fileName);
      if (
        !uploadPath.startsWith(uploadsDir + path.sep) ||
        !fs.existsSync(uploadPath) ||
        !fs.statSync(uploadPath).isFile()
      ) {
        blockingConflicts.push({
          scope: 'storage',
          tableOrTarget: ref.label,
          message: `Referenced local uploaded image missing on disk: ${ref.url}`,
        });
      }
    }
  }

  // 2. Inspect existing Supabase storage files & database rows (read-only)
  const repo = createSupabaseRepository(client);
  let buckets: { created: string[]; existing: string[] } = { created: [], existing: [] };
  if (dryRun) {
    const { data: bucketRows, error: bErr } = await client.storage.listBuckets();
    if (bErr) {
      blockingConflicts.push({
        scope: 'storage',
        tableOrTarget: 'storage.buckets',
        message: `Unable to list Supabase Storage buckets: ${bErr.message}`,
      });
    } else {
      const existingNames = (bucketRows || []).map((b) => b.name);
      buckets = { created: [], existing: existingNames };
      if (!existingNames.includes(PUBLIC_MEDIA_BUCKET)) {
        blockingConflicts.push({
          scope: 'storage',
          tableOrTarget: PUBLIC_MEDIA_BUCKET,
          message: `Required Storage bucket "${PUBLIC_MEDIA_BUCKET}" does not exist.`,
        });
      }
    }
  } else {
    buckets = await repo.ensureStorageBuckets();
  }

  const existingStorageFileNames = new Set<string>();
  const { data: existingMigratedObjects, error: listObjErr } = await client.storage
    .from(PUBLIC_MEDIA_BUCKET)
    .list('migrated', { limit: 1000 });
  if (listObjErr && !listObjErr.message.toLowerCase().includes('not found')) {
    warnings.push({
      scope: 'storage',
      tableOrTarget: PUBLIC_MEDIA_BUCKET,
      message: `Could not pre-list migrated/ storage folder: ${listObjErr.message}`,
    });
  } else if (Array.isArray(existingMigratedObjects)) {
    for (const obj of existingMigratedObjects) {
      if (obj?.name) existingStorageFileNames.add(obj.name);
    }
  }

  const localUploadFiles: Array<{ fileName: string; fullPath: string; mime: string }> = [];
  if (fs.existsSync(uploadsDir)) {
    for (const fileName of fs.readdirSync(uploadsDir)) {
      const fullPath = path.resolve(uploadsDir, fileName);
      if (!fullPath.startsWith(uploadsDir + path.sep)) continue;
      if (!fs.statSync(fullPath).isFile()) continue;
      const mime = guessMimeFromExt(fileName);
      if (!mime) {
        warnings.push({
          scope: 'storage',
          tableOrTarget: 'public/uploads',
          message: `Skipping non-image file in public/uploads/: ${fileName}`,
        });
        continue;
      }
      localUploadFiles.push({ fileName, fullPath, mime });
    }
  }

  const storageFilesToUpload: string[] = [];
  const storageFilesExistingSkipped: string[] = [];
  const urlRewriteMap = new Map<string, string>();

  for (const item of localUploadFiles) {
    const storagePath = `migrated/${item.fileName}`;
    const { data: pubData } = client.storage.from(PUBLIC_MEDIA_BUCKET).getPublicUrl(storagePath);
    urlRewriteMap.set(`/uploads/${item.fileName}`, pubData.publicUrl);

    if (existingStorageFileNames.has(item.fileName)) {
      storageFilesExistingSkipped.push(storagePath);
      warnings.push({
        scope: 'storage',
        tableOrTarget: PUBLIC_MEDIA_BUCKET,
        message: `Storage object ${storagePath} already exists and will be preserved (not overwritten).`,
      });
    } else {
      storageFilesToUpload.push(storagePath);
    }
  }

  // Query existing IDs and unique columns in Supabase across all 14 tables
  const [
    existingSettingsRes,
    existingServicesRes,
    existingProgramsRes,
    existingCatsRes,
    existingProductsRes,
    existingMediaRes,
    existingGalleryRes,
    existingReviewsRes,
    existingTransRes,
    existingBlogsRes,
    existingFaqsRes,
    existingOffersRes,
    existingApptsRes,
    existingEnqsRes,
  ] = await Promise.all([
    client.from('business_settings').select('id'),
    client.from('services').select('id, slug'),
    client.from('wellness_programs').select('id, slug'),
    client.from('product_categories').select('id, slug, name_en'),
    client.from('products').select('id, slug'),
    client.from('media_library').select('id'),
    client.from('gallery_items').select('id, media_id'),
    client.from('testimonials').select('id'),
    client.from('customer_transformations').select('id'),
    client.from('blog_posts').select('id, slug'),
    client.from('faqs').select('id'),
    client.from('offers').select('id'),
    client.from('appointments').select('id, booking_ref'),
    client.from('enquiries').select('id'),
  ]);

  const checkQueryErr = (res: { error: { message: string } | null }, table: string) => {
    if (res.error) {
      throw new Error(`Failed inspecting Supabase table "${table}": ${res.error.message}`);
    }
  };
  checkQueryErr(existingSettingsRes, 'business_settings');
  checkQueryErr(existingServicesRes, 'services');
  checkQueryErr(existingProgramsRes, 'wellness_programs');
  checkQueryErr(existingCatsRes, 'product_categories');
  checkQueryErr(existingProductsRes, 'products');
  checkQueryErr(existingMediaRes, 'media_library');
  checkQueryErr(existingGalleryRes, 'gallery_items');
  checkQueryErr(existingReviewsRes, 'testimonials');
  checkQueryErr(existingTransRes, 'customer_transformations');
  checkQueryErr(existingBlogsRes, 'blog_posts');
  checkQueryErr(existingFaqsRes, 'faqs');
  checkQueryErr(existingOffersRes, 'offers');
  checkQueryErr(existingApptsRes, 'appointments');
  checkQueryErr(existingEnqsRes, 'enquiries');

  const checkRemoteUniqueConflicts = (
    table: string,
    localRows: Array<{ id: string; [key: string]: unknown }>,
    remoteRows: Array<Record<string, unknown>>,
    uniqueFields: string[],
  ): TableMigrationPlan => {
    const remoteById = new Set(remoteRows.map((r) => String(r.id)));
    const remoteByField = new Map<string, Map<string, string>>();
    for (const f of uniqueFields) {
      const m = new Map<string, string>();
      for (const r of remoteRows) {
        const val = r[f] ? String(r[f]) : '';
        if (val) m.set(val, String(r.id));
      }
      remoteByField.set(f, m);
    }

    let alreadyExistsSkipped = 0;
    let wouldInsert = 0;
    for (const local of localRows) {
      if (remoteById.has(local.id)) {
        alreadyExistsSkipped += 1;
        continue;
      }
      wouldInsert += 1;
      for (const f of uniqueFields) {
        const val = local[f] ? String(local[f]) : '';
        if (!val) continue;
        const ownerId = remoteByField.get(f)?.get(val);
        if (ownerId && ownerId !== local.id) {
          blockingConflicts.push({
            scope: 'unique_constraint',
            tableOrTarget: table,
            recordId: local.id,
            field: f,
            message: `Unique constraint conflict on ${table}.${f}="${val}": already owned in Supabase by id "${ownerId}".`,
          });
        }
      }
    }
    return {
      localCount: localRows.length,
      wouldInsert,
      alreadyExistsSkipped,
    };
  };

  const plan: Record<string, TableMigrationPlan> = {
    business_settings: checkRemoteUniqueConflicts(
      'business_settings',
      [{ id: 'default' }],
      (existingSettingsRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
    product_categories: checkRemoteUniqueConflicts(
      'product_categories',
      catRows,
      (existingCatsRes.data || []) as Array<Record<string, unknown>>,
      ['slug', 'name_en'],
    ),
    services: checkRemoteUniqueConflicts(
      'services',
      siteData.services.map((s) => ({ id: s.id, slug: s.slug })),
      (existingServicesRes.data || []) as Array<Record<string, unknown>>,
      ['slug'],
    ),
    wellness_programs: checkRemoteUniqueConflicts(
      'wellness_programs',
      siteData.programs.map((p) => ({ id: p.id, slug: p.slug })),
      (existingProgramsRes.data || []) as Array<Record<string, unknown>>,
      ['slug'],
    ),
    products: checkRemoteUniqueConflicts(
      'products',
      siteData.products.map((p) => ({ id: p.id, slug: p.slug })),
      (existingProductsRes.data || []) as Array<Record<string, unknown>>,
      ['slug'],
    ),
    media_library: checkRemoteUniqueConflicts(
      'media_library',
      siteData.media.map((m) => ({ id: m.id })),
      (existingMediaRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
    gallery_items: checkRemoteUniqueConflicts(
      'gallery_items',
      galleryRows,
      (existingGalleryRes.data || []) as Array<Record<string, unknown>>,
      ['media_id'],
    ),
    testimonials: checkRemoteUniqueConflicts(
      'testimonials',
      siteData.reviews.map((r) => ({ id: r.id })),
      (existingReviewsRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
    customer_transformations: checkRemoteUniqueConflicts(
      'customer_transformations',
      siteData.transformations.map((t) => ({ id: t.id })),
      (existingTransRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
    blog_posts: checkRemoteUniqueConflicts(
      'blog_posts',
      siteData.blogPosts.map((b) => ({ id: b.id, slug: b.slug })),
      (existingBlogsRes.data || []) as Array<Record<string, unknown>>,
      ['slug'],
    ),
    faqs: checkRemoteUniqueConflicts(
      'faqs',
      siteData.faqs.map((f) => ({ id: f.id })),
      (existingFaqsRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
    offers: checkRemoteUniqueConflicts(
      'offers',
      siteData.offers.map((o) => ({ id: o.id })),
      (existingOffersRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
    appointments: checkRemoteUniqueConflicts(
      'appointments',
      normalizedAppointments,
      (existingApptsRes.data || []) as Array<Record<string, unknown>>,
      ['booking_ref'],
    ),
    enquiries: checkRemoteUniqueConflicts(
      'enquiries',
      enquiries.map((e) => ({ id: e.id })),
      (existingEnqsRes.data || []) as Array<Record<string, unknown>>,
      [],
    ),
  };

  for (const [tableName, tablePlan] of Object.entries(plan)) {
    if (tablePlan.alreadyExistsSkipped > 0) {
      warnings.push({
        scope: 'local_data',
        tableOrTarget: tableName,
        message: `${tablePlan.alreadyExistsSkipped} existing record(s) in ${tableName} will be preserved (skipped, never overwritten).`,
      });
    }
  }

  const skippedExisting: Record<string, number> = Object.fromEntries(
    Object.entries(plan).map(([k, v]) => [k, v.alreadyExistsSkipped]),
  );

  const emptyReport: MigrationReport = {
    ok: blockingConflicts.length === 0,
    dryRun,
    alreadyCompleted: lockStatus.completed,
    lockStatus,
    buckets,
    migratedUploadedFiles: 0,
    skippedExistingFiles: storageFilesExistingSkipped.length,
    storageFilesToUpload,
    storageFilesExistingSkipped,
    blockingConflicts,
    warnings,
    plan,
    migrated: {
      settings: plan.business_settings.wouldInsert,
      services: plan.services.wouldInsert,
      programs: plan.wellness_programs.wouldInsert,
      productCategories: plan.product_categories.wouldInsert,
      products: plan.products.wouldInsert,
      media: plan.media_library.wouldInsert,
      galleryItems: plan.gallery_items.wouldInsert,
      reviews: plan.testimonials.wouldInsert,
      transformations: plan.customer_transformations.wouldInsert,
      blogPosts: plan.blog_posts.wouldInsert,
      faqs: plan.faqs.wouldInsert,
      offers: plan.offers.wouldInsert,
      appointments: plan.appointments.wouldInsert,
      enquiries: plan.enquiries.wouldInsert,
    },
    skippedExisting,
    staticAssetsChecked,
    staticAssetsVerified,
    verifiedCounts: {},
    sourceStorePreserved: fs.existsSync(storePath),
  };

  if (dryRun) {
    return emptyReport;
  }

  if (blockingConflicts.length > 0) {
    throw new MigrationConflictError(
      `Migration aborted before writing due to ${blockingConflicts.length} conflict(s). Run Dry-Run Check for details.`,
      blockingConflicts,
      emptyReport,
    );
  }

  // 3. Acquire persistent migration lock row (status = 'in_progress')
  const nextAttempt = (lockStatus.attemptCount || 0) + 1;
  const { error: lockStartErr } = await client.from('migration_history').upsert(
    {
      migration_key: MIGRATION_LOCK_KEY,
      status: 'in_progress',
      attempt_count: nextAttempt,
      source_checksum: sourceChecksum,
      error_message: '',
    },
    { onConflict: 'migration_key' },
  );
  if (lockStartErr) {
    throw new Error(`Unable to record migration lock start: ${lockStartErr.message}`);
  }

  try {
    // 4. Upload local /uploads/* files WITHOUT overwriting any existing object (upsert: false)
    let migratedUploadedFiles = 0;
    for (const item of localUploadFiles) {
      if (existingStorageFileNames.has(item.fileName)) continue;
      const buffer = fs.readFileSync(item.fullPath);
      const storagePath = `migrated/${item.fileName}`;
      const { error: upErr } = await client.storage
        .from(PUBLIC_MEDIA_BUCKET)
        .upload(storagePath, buffer, {
          contentType: item.mime,
          upsert: false,
          cacheControl: 'public, max-age=31536000',
        });
      if (upErr) {
        if (upErr.message.toLowerCase().includes('already exists')) {
          continue;
        }
        throw new Error(`Failed migrating uploaded image ${item.fileName}: ${upErr.message}`);
      }
      migratedUploadedFiles += 1;
    }

    const rewriteUrl = (val: string | undefined): string => {
      if (!val) return '';
      return urlRewriteMap.get(val) || val;
    };

    // Rewrite any /uploads/* references cleanly while keeping /assets/aistudio/* intact
    siteData.settings.logoUrl = rewriteUrl(siteData.settings.logoUrl);
    siteData.settings.heroImage = rewriteUrl(siteData.settings.heroImage);
    siteData.settings.aboutImage = rewriteUrl(siteData.settings.aboutImage);
    siteData.settings.breakfastImage = rewriteUrl(siteData.settings.breakfastImage);
    siteData.settings.teaImage = rewriteUrl(siteData.settings.teaImage);

    siteData.services = siteData.services.map((s) => ({ ...s, image: rewriteUrl(s.image) }));
    siteData.programs = siteData.programs.map((p) => ({ ...p, image: rewriteUrl(p.image) }));
    siteData.products = siteData.products.map((p) => ({ ...p, image: rewriteUrl(p.image) }));
    siteData.blogPosts = siteData.blogPosts.map((b) => ({
      ...b,
      coverImage: rewriteUrl(b.coverImage),
    }));
    siteData.offers = siteData.offers.map((o) => ({
      ...o,
      image: o.image ? rewriteUrl(o.image) : undefined,
    }));
    siteData.transformations = siteData.transformations.map((t) => ({
      ...t,
      beforeImage: rewriteUrl(t.beforeImage),
      afterImage: rewriteUrl(t.afterImage),
    }));
    siteData.media = siteData.media.map((m) => {
      const mapped = urlRewriteMap.get(m.url);
      if (mapped) {
        const fileName = m.url.replace(/^\/uploads\//, '');
        return {
          ...m,
          url: mapped,
          storageBucket: PUBLIC_MEDIA_BUCKET,
          storagePath: `migrated/${fileName}`,
          visibility: m.visibility || 'public',
        };
      }
      return { ...m, visibility: m.visibility || 'public' };
    });

    // 5. Non-destructive insert-only upserts across ALL 14 tables (ignoreDuplicates: true -> ON CONFLICT DO NOTHING)
    // Preserves ALL existing Supabase rows, customer updates, and admin edits on retries/repeated attempts.
    const { error: settingsErr } = await client
      .from('business_settings')
      .upsert(mapSettingsToRow(siteData.settings), {
        onConflict: 'id',
        ignoreDuplicates: true,
      });
    if (settingsErr) throw new Error(`Migrate business_settings: ${settingsErr.message}`);

    if (catRows.length > 0) {
      const { error } = await client
        .from('product_categories')
        .upsert(catRows, { onConflict: 'id', ignoreDuplicates: true });
      if (error) throw new Error(`Migrate product_categories: ${error.message}`);
    }

    if (siteData.services.length > 0) {
      const { error } = await client.from('services').upsert(
        siteData.services.map((s, idx) => ({
          id: s.id,
          slug: s.slug,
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate services: ${error.message}`);
    }

    if (siteData.programs.length > 0) {
      const { error } = await client.from('wellness_programs').upsert(
        siteData.programs.map((p, idx) => ({
          id: p.id,
          slug: p.slug,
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate wellness_programs: ${error.message}`);
    }

    if (siteData.products.length > 0) {
      const { error } = await client.from('products').upsert(
        siteData.products.map((p, idx) => ({
          id: p.id,
          slug: p.slug,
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate products: ${error.message}`);
    }

    if (siteData.media.length > 0) {
      const { error: medErr } = await client.from('media_library').upsert(
        siteData.media.map((m, idx) => ({
          id: m.id,
          url: m.url,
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (medErr) throw new Error(`Migrate media_library: ${medErr.message}`);

      const gallerySyncRows = siteData.media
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
      if (gallerySyncRows.length > 0) {
        const { error: galErr } = await client
          .from('gallery_items')
          .upsert(gallerySyncRows, { onConflict: 'id', ignoreDuplicates: true });
        if (galErr) throw new Error(`Migrate gallery_items: ${galErr.message}`);
      }
    }

    if (siteData.reviews.length > 0) {
      const { error } = await client.from('testimonials').upsert(
        siteData.reviews.map((r) => ({
          id: r.id,
          author_name: r.authorName,
          rating: r.rating,
          review_date: r.date,
          comment_en: r.commentEn,
          comment_hi: r.commentHi,
          program_tag: r.programTag,
          photo_url: r.photoUrl || '',
          published: Boolean(r.published),
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate testimonials: ${error.message}`);
    }

    if (siteData.transformations.length > 0) {
      const { error } = await client.from('customer_transformations').upsert(
        siteData.transformations.map((t) => ({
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate customer_transformations: ${error.message}`);
    }

    if (siteData.blogPosts.length > 0) {
      const { error } = await client.from('blog_posts').upsert(
        siteData.blogPosts.map((b) => ({
          id: b.id,
          slug: b.slug,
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate blog_posts: ${error.message}`);
    }

    if (siteData.faqs.length > 0) {
      const { error } = await client.from('faqs').upsert(
        siteData.faqs.map((f, idx) => ({
          id: f.id,
          question_en: f.questionEn,
          question_hi: f.questionHi,
          answer_en: f.answerEn,
          answer_hi: f.answerHi,
          category: f.category || 'General',
          published: Boolean(f.published),
          sort_order: idx + 1,
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate faqs: ${error.message}`);
    }

    if (siteData.offers.length > 0) {
      const { error } = await client.from('offers').upsert(
        siteData.offers.map((o, idx) => ({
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
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate offers: ${error.message}`);
    }

    if (normalizedAppointments.length > 0) {
      const { error } = await client
        .from('appointments')
        .upsert(normalizedAppointments, { onConflict: 'id', ignoreDuplicates: true });
      if (error) throw new Error(`Migrate appointments: ${error.message}`);
    }

    if (enquiries.length > 0) {
      const { error } = await client.from('enquiries').upsert(
        enquiries.map((e) => ({
          id: e.id,
          name: e.name,
          phone: e.phone,
          subject: e.subject || 'General Enquiry',
          message: e.message,
          resolved: Boolean(e.resolved),
          created_at: e.createdAt || new Date().toISOString(),
        })),
        { onConflict: 'id', ignoreDuplicates: true },
      );
      if (error) throw new Error(`Migrate enquiries: ${error.message}`);
    }

    const verification = await repo.verifyConnection();
    const completedAt = new Date().toISOString();
    const summaryPayload = {
      migrated: emptyReport.migrated,
      skippedExisting,
      migratedUploadedFiles,
      skippedExistingFiles: storageFilesExistingSkipped.length,
      verifiedCounts: verification.tableCounts || {},
      completedAt,
    };

    const { error: markErr } = await client.from('migration_history').upsert(
      {
        migration_key: MIGRATION_LOCK_KEY,
        status: 'completed',
        attempt_count: nextAttempt,
        source_checksum: sourceChecksum,
        error_message: '',
        report: summaryPayload,
        completed_at: completedAt,
      },
      { onConflict: 'migration_key' },
    );
    if (markErr) {
      throw new Error(`Migration succeeded but failed saving completion marker: ${markErr.message}`);
    }

    const finalLockStatus = await getMigrationLockStatus(client);
    return {
      ...emptyReport,
      ok: true,
      dryRun: false,
      alreadyCompleted: true,
      lockStatus: finalLockStatus,
      migratedUploadedFiles,
      verifiedCounts: verification.tableCounts || {},
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Migration failed unexpectedly.';
    await client
      .from('migration_history')
      .upsert(
        {
          migration_key: MIGRATION_LOCK_KEY,
          status: 'failed',
          attempt_count: nextAttempt,
          source_checksum: sourceChecksum,
          error_message: errMsg.slice(0, 1000),
        },
        { onConflict: 'migration_key' },
      )
      .then(() => undefined);
    throw err;
  }
}

// CLI execution: npm run migrate:supabase [-- --dry-run]
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const dryRun = process.argv.includes('--dry-run');
  if (!isSupabaseConfigured()) {
    console.error(
      'ERROR: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured before running migration.',
    );
    process.exit(1);
  }
  migrateLocalStoreToSupabase({ dryRun })
    .then((report) => {
      console.log(dryRun ? 'Dry-run report:' : 'Migration completed successfully:');
      console.log(JSON.stringify(report, null, 2));
      if (!report.ok) process.exit(2);
    })
    .catch((err) => {
      console.error('Migration failed:', err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
