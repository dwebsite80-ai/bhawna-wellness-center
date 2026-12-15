-- Bhawna Wellness Center - Phase 2 Supabase PostgreSQL Schema, RLS Policies & Storage Setup
-- Run this idempotent script in Supabase SQL Editor (Dashboard -> SQL Editor -> New query).

-- 1. Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 2. Business Settings (singleton 'default')
CREATE TABLE IF NOT EXISTS public.business_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  business_name TEXT NOT NULL,
  hindi_name TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  tagline_en TEXT NOT NULL,
  tagline_hi TEXT NOT NULL,
  secondary_tagline_en TEXT NOT NULL,
  secondary_tagline_hi TEXT NOT NULL,
  address TEXT NOT NULL,
  address_hi TEXT NOT NULL,
  primary_phone TEXT NOT NULL,
  secondary_phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  morning_hours TEXT NOT NULL,
  evening_hours TEXT NOT NULL,
  all_age_note_en TEXT NOT NULL,
  all_age_note_hi TEXT NOT NULL,
  google_maps_url TEXT NOT NULL,
  google_business_profile_url TEXT NOT NULL DEFAULT '',
  instagram_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  youtube_url TEXT NOT NULL DEFAULT '',
  hero_headline_en TEXT NOT NULL,
  hero_headline_hi TEXT NOT NULL,
  hero_subtext_en TEXT NOT NULL,
  hero_subtext_hi TEXT NOT NULL,
  hero_image TEXT NOT NULL,
  about_image TEXT NOT NULL,
  breakfast_image TEXT NOT NULL,
  tea_image TEXT NOT NULL,
  independent_associate_notice_en TEXT NOT NULL,
  independent_associate_notice_hi TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Services
CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  short_desc_en TEXT NOT NULL,
  short_desc_hi TEXT NOT NULL,
  full_desc_en TEXT NOT NULL,
  full_desc_hi TEXT NOT NULL,
  objectives_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  objectives_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  suitable_for_en TEXT NOT NULL,
  suitable_for_hi TEXT NOT NULL,
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  image TEXT NOT NULL DEFAULT '',
  icon_name TEXT NOT NULL DEFAULT 'Activity',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Wellness Programs
CREATE TABLE IF NOT EXISTS public.wellness_programs (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  overview_en TEXT NOT NULL,
  overview_hi TEXT NOT NULL,
  objectives_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  objectives_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  audience_en TEXT NOT NULL,
  audience_hi TEXT NOT NULL,
  process_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  process_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_label TEXT NOT NULL DEFAULT '',
  price_label TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Product Categories
CREATE TABLE IF NOT EXISTS public.product_categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL UNIQUE,
  name_hi TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Products (linked to product_categories)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category_id TEXT REFERENCES public.product_categories(id) ON UPDATE CASCADE ON DELETE SET NULL,
  category TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_hi TEXT NOT NULL,
  highlights_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  serving_note_en TEXT NOT NULL,
  serving_note_hi TEXT NOT NULL,
  price TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Media Library
CREATE TABLE IF NOT EXISTS public.media_library (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  storage_bucket TEXT NOT NULL DEFAULT '',
  storage_path TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  caption_en TEXT NOT NULL,
  caption_hi TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  category TEXT NOT NULL,
  placement TEXT NOT NULL,
  aspect_ratio TEXT NOT NULL DEFAULT '4:3' CHECK (aspect_ratio IN ('4:3', '3:4', '16:9', '1:1')),
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Gallery (relational table synced to media_library)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id TEXT PRIMARY KEY,
  media_id TEXT UNIQUE REFERENCES public.media_library(id) ON DELETE CASCADE,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  category TEXT NOT NULL,
  placement TEXT NOT NULL DEFAULT 'Gallery',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Testimonials / Verified Customer Reviews
CREATE TABLE IF NOT EXISTS public.testimonials (
  id TEXT PRIMARY KEY,
  author_name TEXT NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_date DATE NOT NULL,
  comment_en TEXT NOT NULL,
  comment_hi TEXT NOT NULL,
  program_tag TEXT NOT NULL,
  photo_url TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Customer Transformations (strict consent required before public visibility)
CREATE TABLE IF NOT EXISTS public.customer_transformations (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  focus_area TEXT NOT NULL,
  timeframe TEXT NOT NULL,
  story_en TEXT NOT NULL,
  story_hi TEXT NOT NULL,
  before_image TEXT NOT NULL DEFAULT '',
  after_image TEXT NOT NULL DEFAULT '',
  permission_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Blog Posts
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  excerpt_en TEXT NOT NULL,
  excerpt_hi TEXT NOT NULL,
  content_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  content_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  cover_image TEXT NOT NULL DEFAULT '',
  published_at DATE NOT NULL,
  read_minutes INTEGER NOT NULL DEFAULT 3 CHECK (read_minutes > 0),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. FAQs
CREATE TABLE IF NOT EXISTS public.faqs (
  id TEXT PRIMARY KEY,
  question_en TEXT NOT NULL,
  question_hi TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  answer_hi TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Offers
CREATE TABLE IF NOT EXISTS public.offers (
  id TEXT PRIMARY KEY,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  subtitle_hi TEXT NOT NULL,
  price_label TEXT NOT NULL,
  details_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  details_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  valid_until TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Consultation Appointments (PRIVATE PII - zero public access)
CREATE TABLE IF NOT EXISTS public.appointments (
  id TEXT PRIMARY KEY,
  booking_ref TEXT UNIQUE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  mobile_number TEXT NOT NULL CHECK (mobile_number ~ '^[6-9][0-9]{9}$'),
  service_id TEXT REFERENCES public.services(id) ON UPDATE CASCADE ON DELETE SET NULL,
  service TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  consent BOOLEAN NOT NULL CHECK (consent = TRUE),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Contact Enquiries (PRIVATE PII - zero public access)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  phone TEXT NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
  subject TEXT NOT NULL DEFAULT 'General Enquiry',
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 3),
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast queries & filtering
CREATE INDEX IF NOT EXISTS idx_appointments_created_at ON public.appointments (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_status_date ON public.appointments (status, preferred_date DESC);
CREATE INDEX IF NOT EXISTS idx_appointments_mobile ON public.appointments (mobile_number);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_resolved ON public.enquiries (resolved, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_services_pub_order ON public.services (published, sort_order);
CREATE INDEX IF NOT EXISTS idx_programs_pub_order ON public.wellness_programs (published, sort_order);
CREATE INDEX IF NOT EXISTS idx_products_pub_order ON public.products (published, category_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_media_pub_order ON public.media_library (published, visibility, sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_pub_order ON public.gallery_items (published, sort_order);
CREATE INDEX IF NOT EXISTS idx_blog_pub_date ON public.blog_posts (published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_faqs_pub_order ON public.faqs (published, sort_order);
CREATE INDEX IF NOT EXISTS idx_offers_pub_order ON public.offers (published, sort_order);

-- Triggers for updated_at across all tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'business_settings', 'services', 'wellness_programs', 'product_categories',
    'products', 'media_library', 'gallery_items', 'testimonials',
    'customer_transformations', 'blog_posts', 'faqs', 'offers',
    'appointments', 'enquiries'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- Enable Row Level Security (RLS) on ALL tables
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellness_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_transformations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Public READ-ONLY policies ONLY for published non-PII catalog/content tables.
-- All writes (and ALL access to appointments, enquiries, and unpublished/private records)
-- are enforced strictly on the Express server via SUPABASE_SERVICE_ROLE_KEY.

DROP POLICY IF EXISTS "Public read business_settings" ON public.business_settings;
CREATE POLICY "Public read business_settings" ON public.business_settings
  FOR SELECT TO anon, authenticated USING (id = 'default');

DROP POLICY IF EXISTS "Public read published services" ON public.services;
CREATE POLICY "Public read published services" ON public.services
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read published programs" ON public.wellness_programs;
CREATE POLICY "Public read published programs" ON public.wellness_programs
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read product categories" ON public.product_categories;
CREATE POLICY "Public read product categories" ON public.product_categories
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "Public read published products" ON public.products;
CREATE POLICY "Public read published products" ON public.products
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read published public media" ON public.media_library;
CREATE POLICY "Public read published public media" ON public.media_library
  FOR SELECT TO anon, authenticated USING (published = TRUE AND visibility = 'public');

DROP POLICY IF EXISTS "Public read published gallery" ON public.gallery_items;
CREATE POLICY "Public read published gallery" ON public.gallery_items
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read published testimonials" ON public.testimonials;
CREATE POLICY "Public read published testimonials" ON public.testimonials
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read permitted transformations" ON public.customer_transformations;
CREATE POLICY "Public read permitted transformations" ON public.customer_transformations
  FOR SELECT TO anon, authenticated USING (published = TRUE AND permission_confirmed = TRUE);

DROP POLICY IF EXISTS "Public read published blog_posts" ON public.blog_posts;
CREATE POLICY "Public read published blog_posts" ON public.blog_posts
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read published faqs" ON public.faqs;
CREATE POLICY "Public read published faqs" ON public.faqs
  FOR SELECT TO anon, authenticated USING (published = TRUE);

DROP POLICY IF EXISTS "Public read published offers" ON public.offers;
CREATE POLICY "Public read published offers" ON public.offers
  FOR SELECT TO anon, authenticated USING (published = TRUE);

-- Explicit zero-public-access posture on appointments and enquiries:
-- RLS enabled + zero SELECT/INSERT/UPDATE/DELETE policies for anon/authenticated.

-- Storage Buckets:
-- 1) Public website media (logo, hero, gallery, services, products, blogs, banners)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wellness-public-media',
  'wellness-public-media',
  TRUE,
  4194304,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2) Private bucket for sensitive customer transformation images prior to consent/admin signed preview
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wellness-private-media',
  'wellness-private-media',
  FALSE,
  4194304,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS policies: public read only for wellness-public-media; no anonymous uploads/deletes.
DROP POLICY IF EXISTS "Public read wellness public media" ON storage.objects;
CREATE POLICY "Public read wellness public media" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'wellness-public-media');
