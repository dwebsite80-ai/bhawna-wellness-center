import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useWellness } from '../context/WellnessContext';
import { resolvePageSeo, safeJsonLdStringify } from '../utils/seo';

interface SeoHeadProps {
  title?: string;
  description?: string;
  noindex?: boolean;
  useCustomOverride?: boolean;
}

function upsertMetaTag(
  selector: string,
  createAttrs: Record<string, string>,
  content: string | null,
): void {
  const existing = document.head.querySelector(selector);
  if (content === null || content === '') {
    if (existing) existing.remove();
    return;
  }
  const el = existing || document.createElement('meta');
  if (!existing) {
    for (const [k, v] of Object.entries(createAttrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  noindex = false,
  useCustomOverride = false,
}: SeoHeadProps) {
  const location = useLocation();
  const { lang, siteData } = useWellness();

  useEffect(() => {
    const resolved = resolvePageSeo({
      pathname: location.pathname,
      lang,
      siteData,
      requestOrigin: window.location.origin,
      overrideTitle: useCustomOverride ? title : undefined,
      overrideDescription: useCustomOverride ? description : undefined,
      forceNoindex: noindex,
    });

    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    document.title = resolved.title;

    upsertMetaTag('meta[name="description"]', { name: 'description' }, resolved.description);
    upsertMetaTag('meta[name="robots"]', { name: 'robots' }, resolved.robots);
    upsertMetaTag(
      'meta[name="google-site-verification"]',
      { name: 'google-site-verification' },
      resolved.isAdmin ? null : resolved.gscVerificationCode || null,
    );

    // Open Graph
    upsertMetaTag('meta[property="og:type"]', { property: 'og:type' }, resolved.ogType);
    upsertMetaTag('meta[property="og:site_name"]', { property: 'og:site_name' }, resolved.ogSiteName);
    upsertMetaTag('meta[property="og:title"]', { property: 'og:title' }, resolved.title);
    upsertMetaTag(
      'meta[property="og:description"]',
      { property: 'og:description' },
      resolved.description,
    );
    upsertMetaTag('meta[property="og:url"]', { property: 'og:url' }, resolved.ogUrl);
    upsertMetaTag('meta[property="og:image"]', { property: 'og:image' }, resolved.ogImage);
    upsertMetaTag('meta[property="og:locale"]', { property: 'og:locale' }, resolved.ogLocale);
    upsertMetaTag(
      'meta[property="og:locale:alternate"]',
      { property: 'og:locale:alternate' },
      resolved.ogLocaleAlternate,
    );
    upsertMetaTag(
      'meta[property="article:published_time"]',
      { property: 'article:published_time' },
      resolved.articlePublishedTime || null,
    );

    // Twitter / X Card
    upsertMetaTag('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
    upsertMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, resolved.title);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      resolved.description,
    );
    upsertMetaTag('meta[name="twitter:image"]', { name: 'twitter:image' }, resolved.ogImage);

    // Canonical Link
    const existingCanonical = document.head.querySelector('link[rel="canonical"]');
    if (!resolved.isAdmin && resolved.isKnownRoute) {
      const canonicalEl = existingCanonical || document.createElement('link');
      if (!existingCanonical) {
        canonicalEl.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalEl);
      }
      canonicalEl.setAttribute('href', resolved.canonicalUrl);
    } else if (existingCanonical) {
      existingCanonical.remove();
    }

    // Dynamic JSON-LD Structured Data
    const existingJsonLd = document.getElementById('bwc-dynamic-jsonld');
    if (resolved.jsonLd.length === 0) {
      if (existingJsonLd) existingJsonLd.remove();
    } else {
      const payload =
        resolved.jsonLd.length === 1
          ? resolved.jsonLd[0]
          : {
              '@context': 'https://schema.org',
              '@graph': resolved.jsonLd.map((item) => {
                const copy = { ...item };
                delete copy['@context'];
                return copy;
              }),
            };
      const scriptEl = existingJsonLd || document.createElement('script');
      scriptEl.id = 'bwc-dynamic-jsonld';
      scriptEl.setAttribute('type', 'application/ld+json');
      scriptEl.textContent = safeJsonLdStringify(payload);
      if (!existingJsonLd) {
        document.head.appendChild(scriptEl);
      }
    }
  }, [title, description, noindex, useCustomOverride, location.pathname, lang, siteData]);

  return null;
}
