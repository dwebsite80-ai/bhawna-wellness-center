import React, { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import { getOptimizedAssetEntry } from '../utils/imageOptimization';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  width?: number;
  height?: number;
  objectPosition?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority = 'auto',
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px',
  width,
  height,
  objectPosition = 'center center',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F0F8F3] to-[#D9EDE1] text-[#103D32] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-8 h-8 text-[#008C76] mb-2" />
        <span className="text-xs font-medium text-[#172B25]/80">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  const optimized = getOptimizedAssetEntry(src);
  const resolvedWidth = width ?? optimized?.width;
  const resolvedHeight = height ?? optimized?.height;

  const imgElement = (
    <img
      src={src}
      alt={alt}
      width={resolvedWidth}
      height={resolvedHeight}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={{ objectPosition }}
    />
  );

  if (optimized) {
    return (
      <picture className="contents">
        <source type="image/webp" srcSet={optimized.webpSrcSet} sizes={sizes} />
        {imgElement}
      </picture>
    );
  }

  return imgElement;
}
