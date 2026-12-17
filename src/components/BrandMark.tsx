import React from 'react';
import { getOptimizedAssetEntry } from '../utils/imageOptimization';

interface BrandMarkProps {
  className?: string;
  src?: string;
  variant?: 'light' | 'dark';
}

export const DEFAULT_LOGO_PATH =
  '/assets/aistudio/Symmetrical_Leaf_Wellness_Emblem_819f7e1b.png';

export function BrandMark({
  className = 'w-10 h-10',
  src = DEFAULT_LOGO_PATH,
  variant = 'light',
}: BrandMarkProps) {
  const effectiveSrc = src || DEFAULT_LOGO_PATH;
  const optimized = getOptimizedAssetEntry(effectiveSrc);

  return (
    <span
      className={`inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 ${
        variant === 'dark'
          ? 'bg-white p-1 shadow-sm'
          : 'bg-white p-0.5 border border-[#103D32]/10'
      } ${className}`}
    >
      {optimized ? (
        <picture className="w-full h-full flex items-center justify-center">
          <source type="image/webp" srcSet={optimized.webpSrcSet} sizes="48px" />
          <img
            src={effectiveSrc}
            alt="Bhawna Wellness Center Logo"
            width={44}
            height={40}
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </picture>
      ) : (
        <img
          src={effectiveSrc}
          alt="Bhawna Wellness Center Logo"
          width={44}
          height={40}
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      )}
    </span>
  );
}
