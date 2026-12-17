export interface OptimizedAssetEntry {
  original: string;
  width: number;
  height: number;
  webpSrcSet: string;
  webpLarge: string;
  webpThumb: string;
}

const OPTIMIZED_ASSETS_MAP: Record<string, OptimizedAssetEntry> = {
  '/assets/aistudio/Symmetrical_Leaf_Wellness_Emblem_819f7e1b.png': {
    original: '/assets/aistudio/Symmetrical_Leaf_Wellness_Emblem_819f7e1b.png',
    width: 1323,
    height: 1189,
    webpSrcSet:
      '/assets/optimized/Symmetrical_Leaf_Wellness_Emblem_819f7e1b-256w.webp 256w, /assets/optimized/Symmetrical_Leaf_Wellness_Emblem_819f7e1b-512w.webp 512w',
    webpLarge: '/assets/optimized/Symmetrical_Leaf_Wellness_Emblem_819f7e1b-512w.webp',
    webpThumb: '/assets/optimized/Symmetrical_Leaf_Wellness_Emblem_819f7e1b-256w.webp',
  },
  '/assets/aistudio/265_c54d3a65.jpeg': {
    original: '/assets/aistudio/265_c54d3a65.jpeg',
    width: 1440,
    height: 1075,
    webpSrcSet:
      '/assets/optimized/265_c54d3a65-640w.webp 640w, /assets/optimized/265_c54d3a65-1200w.webp 1200w',
    webpLarge: '/assets/optimized/265_c54d3a65-1200w.webp',
    webpThumb: '/assets/optimized/265_c54d3a65-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021.jpeg',
    width: 1600,
    height: 1194,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.450_521f4021-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6.jpeg',
    width: 1600,
    height: 1197,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.45_c387a6f6-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864.jpeg',
    width: 1440,
    height: 1073,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012566_1e543864-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15.jpeg',
    width: 1600,
    height: 1194,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.41.46012_bf084c15-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064.jpeg',
    width: 1600,
    height: 1194,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.020_5ddb7064-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf.jpeg',
    width: 1600,
    height: 1197,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.025996_31d549cf-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff.jpeg',
    width: 1600,
    height: 1195,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.48.1112_8609d1ff-640w.webp',
  },
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793.jpeg': {
    original: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793.jpeg',
    width: 1083,
    height: 1437,
    webpSrcSet:
      '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793-640w.webp 640w, /assets/optimized/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793-1200w.webp 1200w',
    webpLarge: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793-1200w.webp',
    webpThumb: '/assets/optimized/WhatsApp_Image_2026-11-26_at_07.52.12125_d956b793-640w.webp',
  },
};

export function getOptimizedAssetEntry(src: string | undefined): OptimizedAssetEntry | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (OPTIMIZED_ASSETS_MAP[trimmed]) return OPTIMIZED_ASSETS_MAP[trimmed];
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (OPTIMIZED_ASSETS_MAP[parsed.pathname]) {
      return OPTIMIZED_ASSETS_MAP[parsed.pathname];
    }
  } catch {
    // ignore malformed URL
  }
  return null;
}
