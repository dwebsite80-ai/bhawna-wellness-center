import React, { useState } from 'react';
import { ExternalLink, SlidersHorizontal, Star } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import type { TransformationItem } from '../types/wellness';
import { SafeImage } from './SafeImage';

function BeforeAfterSlider({ item, lang }: { item: TransformationItem; lang: 'en' | 'hi' }) {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <div className="bg-white rounded-2xl border border-[#103D32]/10 overflow-hidden">
      <div className="relative aspect-[4/3] select-none overflow-hidden bg-[#103D32]">
        <SafeImage
          src={item.afterImage}
          alt={
            lang === 'hi'
              ? `${item.customerName} की वेलनेस यात्रा के बाद की तस्वीर`
              : `${item.customerName} after wellness journey`
          }
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          <SafeImage
            src={item.beforeImage}
            alt={
              lang === 'hi'
                ? `${item.customerName} की वेलनेस यात्रा से पहले की तस्वीर`
                : `${item.customerName} before wellness journey`
            }
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        />
        <input
          type="range"
          min={5}
          max={95}
          value={sliderPos}
          onChange={(e) => setSliderPos(Number(e.target.value))}
          aria-label={`Compare before and after photos for ${item.customerName}`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-ui">
          {lang === 'hi' ? 'पहले' : 'Before'}
        </div>
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#008C76] text-white text-xs font-ui">
          {lang === 'hi' ? 'बाद में' : 'After'}
        </div>
      </div>

      <div className="p-5 space-y-2">
        <div className="flex items-center justify-between text-xs text-[#52665D]">
          <span>{item.focusArea}</span>
          <span>{item.timeframe}</span>
        </div>
        <h3 className="font-display font-bold text-lg text-[#103D32]">{item.customerName}</h3>
        <p className="text-sm text-[#52665D] leading-relaxed">
          {lang === 'hi' ? item.storyHi : item.storyEn}
        </p>
      </div>
    </div>
  );
}

export function TransformationsReviewsSection() {
  const { lang, siteData } = useWellness();
  const { transformations, reviews, settings } = siteData;

  const googleProfileHref = (
    settings.googleBusinessProfileUrl ||
    settings.googleMapsUrl ||
    ''
  ).trim();
  const hasTransformations = transformations.length > 0;
  const hasReviews = reviews.length > 0;

  if (!hasTransformations && !hasReviews) {
    // Only show a clean Google Review invitation bar (no fabricated reviews or transformations)
    return (
      <section className="py-12 bg-white border-b border-[#103D32]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-[#F0F8F3] border border-[#103D32]/10 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#103D32]">
                {lang === 'hi'
                  ? 'सहरसा वेलनेस समुदाय की समीक्षाएं'
                  : 'Visited Bhawna Wellness Center in Saharsa?'}
              </h2>
              <p className="text-sm text-[#52665D] mt-1">
                {lang === 'hi'
                  ? 'हम केवल सत्यापित ग्राहक अनुभव प्रकाशित करते हैं। आप गूगल पर अपना अनुभव साझा कर सकते हैं।'
                  : 'We publish only genuine, verified member feedback. Share your visit experience on our Google Business Profile.'}
              </p>
            </div>
            {googleProfileHref && (
              <a
                href={googleProfileHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#103D32] hover:bg-[#075B60] text-white btn-type text-sm shrink-0 transition-colors"
              >
                <span>{lang === 'hi' ? 'गूगल पर समीक्षा लिखें' : 'Write a Review on Google'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 lg:py-20 bg-white border-b border-[#103D32]/10 space-y-14">
      {hasTransformations && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <p className="inline-flex items-center gap-1.5 text-sm font-ui font-medium text-[#008C76] mb-1.5">
              <SlidersHorizontal className="w-4 h-4" />
              <span>{lang === 'hi' ? 'सदस्यों की वास्तविक यात्राएं' : 'Real People. Real Wellness Journeys.'}</span>
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32]">
              {lang === 'hi' ? 'ग्राहक बदलाव और अनुभव' : 'Customer Transformations'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {transformations.map((item) => (
              <BeforeAfterSlider key={item.id} item={item} lang={lang} />
            ))}
          </div>
        </div>
      )}

      {hasReviews && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display font-bold text-3xl text-[#103D32]">
                {lang === 'hi' ? 'ग्राहक समीक्षाएं' : 'Genuine Customer Reviews'}
              </h2>
            </div>
            {googleProfileHref && (
              <a
                href={googleProfileHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-ui font-semibold text-[#075B60] hover:text-[#008C76]"
              >
                <span>{lang === 'hi' ? 'गूगल प्रोफ़ाइल देखें' : 'View on Google'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="p-6 rounded-2xl bg-[#F9FCFA] border border-[#103D32]/10 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-[#172B25]">
                    {lang === 'hi' ? rev.commentHi : rev.commentEn}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#103D32]/10 flex items-center justify-between text-xs text-[#52665D]">
                  <span className="font-semibold text-[#103D32]">{rev.authorName}</span>
                  <span>
                    {rev.programTag} · {rev.date}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
