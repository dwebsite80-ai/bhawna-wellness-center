-- Bhawna Wellness Center - Phase 5: Advanced SEO, Local SEO, Analytics & Google Integration
-- Additive, non-destructive SQL migration. Preserves all existing tables, customer data, and migration locks.
-- Execute in Supabase Dashboard -> SQL Editor -> New query.

-- 1. SEO & Google Integration Settings (singleton 'default' row)
CREATE TABLE IF NOT EXISTS public.seo_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  default_title_en TEXT NOT NULL DEFAULT 'Bhawna Wellness Center Saharsa – Nutrition & Fitness',
  default_title_hi TEXT NOT NULL DEFAULT 'भावना वेलनेस सेंटर सहरसा – पोषण एवं फिटनेस मार्गदर्शन',
  default_description_en TEXT NOT NULL DEFAULT 'Personalized nutrition guidance, weight management, healthy breakfast, American Tea, BMI checkup, and fitness support at Bhawna Wellness Center, Shivpuri Dhala, Saharsa.',
  default_description_hi TEXT NOT NULL DEFAULT 'शिवपुरी ढाला, सहरसा में भावना वेलनेस सेंटर पर व्यक्तिगत पोषण मार्गदर्शन, वजन प्रबंधन, हेल्दी ब्रेकफास्ट, अमेरिकन टी और फिटनेस सहयोग।',
  social_image TEXT NOT NULL DEFAULT '/assets/aistudio/265_c54d3a65.jpeg',
  canonical_domain TEXT NOT NULL DEFAULT '',
  ga_measurement_id TEXT NOT NULL DEFAULT '',
  ga_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ga_consent_required BOOLEAN NOT NULL DEFAULT TRUE,
  gsc_verification_code TEXT NOT NULL DEFAULT '',
  indexing_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  disallow_preview_hosts BOOLEAN NOT NULL DEFAULT TRUE,
  page_overrides JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep updated_at synced automatically
DROP TRIGGER IF EXISTS trg_seo_settings_updated_at ON public.seo_settings;
CREATE TRIGGER trg_seo_settings_updated_at
  BEFORE UPDATE ON public.seo_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Enable strict Row Level Security (RLS)
ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;

-- Public read-only access for non-secret SEO & public verification metadata;
-- ZERO public INSERT, UPDATE, or DELETE policies (server-side service_role only writes).
DROP POLICY IF EXISTS "Public read seo_settings" ON public.seo_settings;
CREATE POLICY "Public read seo_settings"
  ON public.seo_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Explicit least-privilege table grants
GRANT SELECT ON public.seo_settings TO anon, authenticated;
GRANT ALL ON public.seo_settings TO service_role;

-- Seed default singleton row safely without overwriting existing admin edits
INSERT INTO public.seo_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;
