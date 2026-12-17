import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  maxItems?: number;
}

export function GallerySection({ maxItems }: GallerySectionProps) {
  const { lang, t, siteData } = useWellness();
  const { media } = siteData;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const categories = useMemo(() => {
    const populated = Array.from(new Set(media.map((m) => m.category)));
    return ['All', ...populated];
  }, [media]);

  const filtered = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? media
        : media.filter((m) => m.category === selectedCategory);
    return maxItems ? list.slice(0, maxItems) : list;
  }, [media, selectedCategory, maxItems]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + filtered.length) % filtered.length,
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  if (media.length === 0) return null;

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section className="py-16 lg:py-20 bg-[#F9FCFA] border-b border-[#103D32]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-ui font-medium text-[#008C76] mb-1.5">
              {lang === 'hi' ? 'फोटो गैलरी' : 'Photo Gallery'}
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#103D32] tracking-tight">
              {t.sections.galleryHeading}
            </h2>
          </div>
          <p className="text-sm text-[#52665D] max-w-md">{t.sections.gallerySub}</p>
        </div>

        {/* Populated Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setLightboxIdx(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-ui font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#103D32] text-white'
                  : 'bg-white border border-[#103D32]/15 text-[#172B25] hover:bg-[#F0F8F3]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-style grid preserving natural image proportions */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((item, idx) => (
            <div
              key={item.id}
              className="break-inside-avoid group relative rounded-2xl overflow-hidden bg-white border border-[#103D32]/10 shadow-sm"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#008C76]"
              >
                <div
                  className={`overflow-hidden ${
                    item.aspectRatio === '3:4' ? 'aspect-[3/4]' : 'aspect-[4/3]'
                  }`}
                >
                  <SafeImage
                    src={item.url}
                    alt={item.altText}
                    objectPosition="center top"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                  />
                </div>
                <div className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-ui text-[#008C76] mb-1">{item.category}</p>
                    <p className="text-sm font-medium text-[#172B25] leading-snug">
                      {lang === 'hi' ? item.captionHi : item.captionEn}
                    </p>
                  </div>
                  <Expand className="w-4 h-4 text-[#52665D] shrink-0 mt-1" />
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Fullscreen Lightbox with Swipe & Keyboard Navigation */}
      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX === null) return;
              const diff = e.changedTouches[0].clientX - touchStartX;
              if (diff > 50) {
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
              } else if (diff < -50) {
                setLightboxIdx((lightboxIdx + 1) % filtered.length);
              }
              setTouchStartX(null);
            }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Image Lightbox"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
              }
              aria-label="Previous image"
              className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full flex flex-col items-center gap-4">
              <SafeImage
                src={activePhoto.url}
                alt={activePhoto.altText}
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 900px"
                className="max-h-[75vh] w-auto rounded-xl object-contain"
              />
              <div className="text-center text-white max-w-2xl">
                <p className="text-xs text-[#B4DB65] font-ui mb-1">
                  {activePhoto.category} · {lightboxIdx + 1} / {filtered.length}
                </p>
                <p className="text-sm sm:text-base">
                  {lang === 'hi' ? activePhoto.captionHi : activePhoto.captionEn}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
              aria-label="Next image"
              className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
