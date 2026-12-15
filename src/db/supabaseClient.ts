import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const PUBLIC_MEDIA_BUCKET = 'wellness-public-media';
export const PRIVATE_MEDIA_BUCKET = 'wellness-private-media';

export type SupabaseKeyKind = 'publishable' | 'secret' | 'legacy' | 'missing' | 'invalid';

export interface SupabaseEnvStatus {
  configured: boolean;
  publicReadConfigured: boolean;
  urlPresent: boolean;
  serviceRolePresent: boolean;
  anonKeyPresent: boolean;
  serviceKeyType: SupabaseKeyKind;
  anonKeyType: SupabaseKeyKind;
  keyMismatchWarning?: string;
}

let cachedAdminClient: SupabaseClient | null = null;
let cachedAdminConfigKey = '';

let cachedPublicClient: SupabaseClient | null = null;
let cachedPublicConfigKey = '';

/**
 * Classifies Supabase API keys without assuming JWT structure.
 * Supports modern opaque keys (`sb_publishable_...`, `sb_secret_...`) and legacy keys.
 */
export function classifySupabaseKey(rawKey: string): Exclude<SupabaseKeyKind, 'missing'> {
  const key = rawKey.trim();
  if (!key) return 'invalid';
  if (key.startsWith('sb_publishable_')) {
    return key.length >= 24 ? 'publishable' : 'invalid';
  }
  if (key.startsWith('sb_secret_')) {
    return key.length >= 20 ? 'secret' : 'invalid';
  }
  if (key.startsWith('sb_')) {
    return 'invalid';
  }
  return key.length >= 20 ? 'legacy' : 'invalid';
}

function isValidSupabaseUrl(rawUrl: string): boolean {
  const url = rawUrl.trim();
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' &&
        (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost'))
    );
  } catch {
    return false;
  }
}

export function getSupabaseEnvStatus(): SupabaseEnvStatus {
  const url = process.env.SUPABASE_URL?.trim() || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() || '';

  const urlPresent = isValidSupabaseUrl(url);

  const rawServiceKind: SupabaseKeyKind = serviceKey ? classifySupabaseKey(serviceKey) : 'missing';
  const rawAnonKind: SupabaseKeyKind = anonKey ? classifySupabaseKey(anonKey) : 'missing';

  const warnings: string[] = [];

  // Enforce strict privilege separation: never accept sb_publishable_ as admin secret or sb_secret_ as public key
  let serviceRolePresent = false;
  let serviceKeyType: SupabaseKeyKind = rawServiceKind;
  if (rawServiceKind === 'publishable') {
    serviceKeyType = 'invalid';
    warnings.push(
      'SUPABASE_SERVICE_ROLE_KEY contains a publishable key (sb_publishable_). Assign the sb_secret_ key instead.',
    );
  } else if (rawServiceKind === 'secret' || rawServiceKind === 'legacy') {
    serviceRolePresent = true;
  } else if (rawServiceKind === 'invalid') {
    warnings.push('SUPABASE_SERVICE_ROLE_KEY format is invalid.');
  }

  let anonKeyPresent = false;
  let anonKeyType: SupabaseKeyKind = rawAnonKind;
  if (rawAnonKind === 'secret') {
    anonKeyType = 'invalid';
    warnings.push(
      'SUPABASE_ANON_KEY contains a secret key (sb_secret_). Assign the sb_publishable_ key instead.',
    );
  } else if (rawAnonKind === 'publishable' || rawAnonKind === 'legacy') {
    anonKeyPresent = true;
  } else if (rawAnonKind === 'invalid') {
    warnings.push('SUPABASE_ANON_KEY format is invalid.');
  }

  return {
    configured: urlPresent && serviceRolePresent,
    publicReadConfigured: urlPresent && anonKeyPresent,
    urlPresent,
    serviceRolePresent,
    anonKeyPresent,
    serviceKeyType,
    anonKeyType,
    ...(warnings.length > 0 ? { keyMismatchWarning: warnings.join(' ') } : {}),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnvStatus().configured;
}

/**
 * Low-privilege client using SUPABASE_ANON_KEY (sb_publishable_... or legacy anon key).
 * Respects Supabase Row Level Security policies for public read-only catalog queries.
 */
export function getSupabasePublicClient(): SupabaseClient | null {
  const status = getSupabaseEnvStatus();
  if (!status.publicReadConfigured) return null;

  const url = process.env.SUPABASE_URL!.trim();
  const anonKey = process.env.SUPABASE_ANON_KEY!.trim();
  const cacheKey = `${url}::pub::${anonKey.slice(0, 16)}::${anonKey.length}`;

  if (!cachedPublicClient || cachedPublicConfigKey !== cacheKey) {
    cachedPublicClient = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedPublicConfigKey = cacheKey;
  }

  return cachedPublicClient;
}

/**
 * Elevated server-only client using SUPABASE_SERVICE_ROLE_KEY (sb_secret_... or legacy service_role key).
 * Strictly server-side for validated form writes, admin CRUD, Storage uploads/signed URLs, and migrations.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const status = getSupabaseEnvStatus();
  if (!status.configured) return null;

  const url = process.env.SUPABASE_URL!.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const cacheKey = `${url}::sec::${serviceKey.slice(0, 14)}::${serviceKey.length}`;

  if (!cachedAdminClient || cachedAdminConfigKey !== cacheKey) {
    cachedAdminClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedAdminConfigKey = cacheKey;
  }

  return cachedAdminClient;
}
