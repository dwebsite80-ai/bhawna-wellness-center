import { normalizeGaMeasurementId } from './seo';
import type { Language, SeoSettings } from '../types/wellness';

export type AnalyticsConsentState = 'unset' | 'granted' | 'denied';

export type WellnessAnalyticsEventName =
  | 'page_view'
  | 'booking_started'
  | 'booking_completed'
  | 'enquiry_completed'
  | 'whatsapp_click'
  | 'phone_click'
  | 'directions_click'
  | 'service_viewed'
  | 'program_viewed';

const CONSENT_STORAGE_KEY = 'bwc_analytics_consent';
const DEDUPE_STORAGE_KEY = 'bwc_ga_sent_events';

const BLOCKED_PII_KEYS = new Set([
  'name',
  'full_name',
  'fullname',
  'phone',
  'mobile',
  'mobilenumber',
  'email',
  'customeremail',
  'customer_email',
  'message',
  'notes',
  'bmi',
  'weight',
  'height',
  'age',
  'bp',
  'health',
  'query',
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initializedMeasurementId = '';
let analyticsEnabledInRuntime = false;
const sentDedupeKeysMemory = new Set<string>();

function loadPersistedDedupeKeys(): Set<string> {
  const result = new Set<string>(sentDedupeKeysMemory);
  try {
    const raw = window.sessionStorage.getItem(DEDUPE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach((k) => {
          if (typeof k === 'string') result.add(k);
        });
      }
    }
  } catch {
    // ignore storage access issues
  }
  return result;
}

function markDedupeKeySent(key: string): void {
  sentDedupeKeysMemory.add(key);
  try {
    const current = Array.from(loadPersistedDedupeKeys()).slice(-100);
    window.sessionStorage.setItem(DEDUPE_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage access issues
  }
}

export function getAnalyticsConsent(): AnalyticsConsentState {
  if (typeof window === 'undefined') return 'unset';
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
    return 'unset';
  } catch {
    return 'unset';
  }
}

export function setAnalyticsConsent(state: 'granted' | 'denied'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
  } catch {
    // ignore storage failures
  }
  if (state === 'denied') {
    analyticsEnabledInRuntime = false;
    if (initializedMeasurementId) {
      (window as unknown as Record<string, unknown>)[`ga-disable-${initializedMeasurementId}`] = true;
    }
  }
}

export function syncGa4Runtime(seo: SeoSettings | undefined, pathname: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Never run GA4 on /admin routes
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    analyticsEnabledInRuntime = false;
    return;
  }

  const measurementId = normalizeGaMeasurementId(seo?.gaMeasurementId || '') || '';
  if (!seo?.gaEnabled || !measurementId) {
    analyticsEnabledInRuntime = false;
    return;
  }

  const consent = getAnalyticsConsent();
  if (seo.gaConsentRequired && consent !== 'granted') {
    analyticsEnabledInRuntime = false;
    if (initializedMeasurementId) {
      (window as unknown as Record<string, unknown>)[`ga-disable-${initializedMeasurementId}`] = true;
    }
    return;
  }

  (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = false;
  analyticsEnabledInRuntime = true;

  if (initializedMeasurementId === measurementId) return;

  initializedMeasurementId = measurementId;
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = (...args: unknown[]) => {
      window.dataLayer?.push(args);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const scriptId = 'bwc-ga4-script';
  if (!document.getElementById(scriptId)) {
    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }
}

function sanitizeEventParams(
  raw: Record<string, string | number | boolean | undefined>,
): Record<string, string | number | boolean> {
  const safe: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined) continue;
    const lowerKey = k.toLowerCase();
    if (BLOCKED_PII_KEYS.has(lowerKey)) continue;
    if (typeof v === 'string') {
      // Never leak emails or phone-like 10-digit strings into GA parameters
      if (/@/.test(v) || /(?:\+91[\s-]?)?[6-9]\d{9}/.test(v)) continue;
      safe[k] = v.slice(0, 100);
    } else {
      safe[k] = v;
    }
  }
  return safe;
}

export function trackAnalyticsEvent(
  eventName: WellnessAnalyticsEventName,
  params: Record<string, string | number | boolean | undefined> = {},
  options?: { dedupeKey?: string },
): boolean {
  if (typeof window === 'undefined') return false;
  if (!analyticsEnabledInRuntime || !initializedMeasurementId || typeof window.gtag !== 'function') {
    return false;
  }

  if (options?.dedupeKey) {
    const sentKeys = loadPersistedDedupeKeys();
    if (sentKeys.has(options.dedupeKey)) {
      return false;
    }
    markDedupeKeySent(options.dedupeKey);
  }

  const safeParams = sanitizeEventParams(params);
  window.gtag('event', eventName, safeParams);
  return true;
}

export function trackPageView(pathname: string, title: string, lang: Language): void {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return;
  const cleanPath = pathname.split('?')[0].split('#')[0] || '/';
  trackAnalyticsEvent('page_view', {
    page_path: cleanPath,
    page_title: title.slice(0, 100),
    language: lang,
  });
}
