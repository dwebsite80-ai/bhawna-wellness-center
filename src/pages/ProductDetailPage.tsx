import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SeoHead } from '../components/SeoHead';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { SafeImage } from '../components/SafeImage';
import { buildProductEnquiryUrl } from '../utils/whatsapp';
import { trackAnalyticsEvent } from '../utils/analytics';
import { WhatsAppIcon } from '../components/WhatsAppIcon';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, siteData } = useWellness();
  const { products, settings } = siteData;

  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return (
      <>
        <SeoHead noindex />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display font-bold text-3xl text-[#103D32]">
            {lang === 'hi' ? 'उत्पाद उपलब्ध नहीं है' : 'Product Not Found'}
          </h1>
          <Link
            to="/products"
            className="inline-block px-5 py-3 rounded-xl bg-[#008C76] text-white btn-type text-sm"
          >
            {t.nav.products}
          </Link>
        </div>
      </>
    );
  }

  const name = lang === 'hi' ? product.nameHi : product.nameEn;
  const desc = lang === 'hi' ? product.descriptionHi : product.descriptionEn;
  const highlights = lang === 'hi' ? product.highlightsHi : product.highlightsEn;

  return (
    <>
      <SeoHead />
      <PageHeaderBanner
        title={name}
        subtitle={product.category}
        breadcrumbLabel={name}
        parentBreadcrumb={{ label: t.nav.products, to: '/products' }}
      />

      <section className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#103D32]/10 aspect-[4/3]">
            <SafeImage
              src={product.image}
              alt={
                lang === 'hi'
                  ? `${name} – भावना वेलनेस सेंटर सहरसा`
                  : `${name} – Bhawna Wellness Center Saharsa`
              }
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            {product.price && (
              <p className="font-display font-extrabold text-3xl text-[#075B60] tabular-nums">
                {product.price}
              </p>
            )}
            <p className="text-base text-[#52665D] leading-relaxed">{desc}</p>

            <ul className="space-y-2.5">
              {highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm text-[#172B25]">
                  <CheckCircle2 className="w-4 h-4 text-[#65B946] mt-0.5 shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <p className="text-sm text-[#52665D] p-4 rounded-xl bg-[#F0F8F3]">
              {lang === 'hi' ? product.servingNoteHi : product.servingNoteEn}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildProductEnquiryUrl(product.nameEn, settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackAnalyticsEvent('whatsapp_click', {
                    location: 'product_detail',
                    product_slug: product.slug,
                  })
                }
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm"
              >
                <WhatsAppIcon className="w-4 h-4 text-white" />
                <span>{t.actions.enquireWhatsApp}</span>
              </a>
              <Link
                to={`/book?service=${encodeURIComponent(product.nameEn)}`}
                className="px-5 py-3.5 rounded-xl border border-[#103D32]/20 text-sm font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3]"
              >
                {t.nav.bookConsultation}
              </Link>
            </div>

            <p className="text-xs text-[#52665D]">
              {lang === 'hi'
                ? settings.independentAssociateNoticeHi
                : settings.independentAssociateNoticeEn}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
