import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { buildProductEnquiryUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductsSectionProps {
  showFilters?: boolean;
}

export function ProductsSection({ showFilters = false }: ProductsSectionProps) {
  const { lang, t, siteData } = useWellness();
  const { products, settings } = siteData;

  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catMatch = category === 'All' || p.category === category;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        p.nameEn.toLowerCase().includes(q) ||
        p.nameHi.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [products, category, query]);

  if (products.length === 0) return null;

  return (
    <section className="py-16 lg:py-20 bg-[#F9FCFA] border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
              {lang === 'hi' ? '100% ओरिजिनल न्यूट्रिशन विकल्प' : 'Authentic Nutrition Support'}
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight">
              {t.sections.productsHeading}
            </h2>
          </div>
          <p className="text-sm text-[#52665D] max-w-md">{t.sections.productsSub}</p>
        </div>

        {showFilters && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-ui font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#103D32] text-white'
                      : 'bg-white border border-[#103D32]/15 text-[#172B25] hover:bg-[#F0F8F3]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#52665D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'hi' ? 'खोजें...' : 'Search offerings...'}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-white border border-[#103D32]/15 text-sm focus:outline-2 focus:outline-[#008C76]"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((prod) => {
            const title = lang === 'hi' ? prod.nameHi : prod.nameEn;
            const desc = lang === 'hi' ? prod.descriptionHi : prod.descriptionEn;
            return (
              <article
                key={prod.id}
                className="bg-white rounded-2xl border border-[#103D32]/10 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="aspect-[4/3] bg-[#F0F8F3] overflow-hidden">
                  <SafeImage
                    src={prod.image}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-ui text-[#075B60] mb-2">
                      <span>{prod.category}</span>
                      {prod.price && (
                        <span className="font-bold text-[#103D32] tabular-nums">
                          {prod.price}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#103D32] mb-2">
                      {title}
                    </h3>
                    <p className="text-sm text-[#52665D] leading-relaxed">{desc}</p>
                  </div>

                  <div className="pt-4 border-t border-[#103D32]/10 flex items-center justify-between gap-3">
                    <Link
                      to={`/products/${prod.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-ui font-semibold text-[#075B60] hover:text-[#008C76]"
                    >
                      <span>{t.actions.learnMore}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <a
                      href={buildProductEnquiryUrl(prod.nameEn, settings.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent('whatsapp_click', {
                          location: 'products_card',
                          product_slug: prod.slug,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F8F3] hover:bg-[#65B946]/20 text-[#103D32] text-xs font-ui font-semibold"
                    >
                      <WhatsAppIcon colored className="w-3.5 h-3.5" />
                      <span>{t.actions.enquireWhatsApp}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-[#52665D]">
          {lang === 'hi' ? settings.independentAssociateNoticeHi : settings.independentAssociateNoticeEn}
        </p>
      </div>
    </section>
  );
}
