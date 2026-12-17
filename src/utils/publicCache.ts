import crypto from 'crypto';
import type { SiteData } from '../types/wellness';

export interface CachedPublicSiteData {
  siteData: SiteData;
  json: string;
  etag: string;
  cachedAt: number;
  expiresAt: number;
}

const DEFAULT_PUBLIC_CACHE_TTL_MS = 45_000;

export function createPublicSiteDataCache(ttlMs = DEFAULT_PUBLIC_CACHE_TTL_MS) {
  let entry: CachedPublicSiteData | null = null;
  let inFlight: Promise<CachedPublicSiteData> | null = null;

  async function get(loader: () => Promise<SiteData>): Promise<CachedPublicSiteData> {
    const now = Date.now();
    if (entry && entry.expiresAt > now) {
      return entry;
    }

    if (inFlight) {
      return inFlight;
    }

    inFlight = (async () => {
      try {
        const siteData = await loader();
        const json = JSON.stringify(siteData);
        const hash = crypto.createHash('sha256').update(json).digest('base64url').slice(0, 22);
        const nextEntry: CachedPublicSiteData = {
          siteData,
          json,
          etag: `"bwc-${hash}"`,
          cachedAt: Date.now(),
          expiresAt: Date.now() + ttlMs,
        };
        entry = nextEntry;
        return nextEntry;
      } finally {
        inFlight = null;
      }
    })();

    return inFlight;
  }

  function invalidate() {
    entry = null;
  }

  function getStats() {
    return {
      hasEntry: Boolean(entry),
      fresh: Boolean(entry && entry.expiresAt > Date.now()),
      ttlMs,
    };
  }

  return {
    get,
    invalidate,
    getStats,
  };
}

export function computeWeakOrStrongEtag(payload: string): string {
  const hash = crypto.createHash('sha256').update(payload).digest('base64url').slice(0, 22);
  return `"bwc-${hash}"`;
}
