-- Bhawna Wellness Center - Phase 6: Performance & Query Index Optimization
-- Additive, non-destructive SQL migration. Preserves all tables, RLS policies, customer data, and migration locks.
-- Execute in Supabase Dashboard -> SQL Editor -> New query.

-- 1. Published testimonials sorted by review_date DESC (used on public homepage & reviews queries)
CREATE INDEX IF NOT EXISTS idx_testimonials_pub_date
  ON public.testimonials (published, review_date DESC);

-- 2. Published & consented customer transformations sorted by created_at DESC
CREATE INDEX IF NOT EXISTS idx_transformations_pub_consent_created
  ON public.customer_transformations (published, permission_confirmed, created_at DESC);

-- 3. Published products sorted directly by sort_order (complements category_id composite index)
CREATE INDEX IF NOT EXISTS idx_products_pub_sort
  ON public.products (published, sort_order);

-- 4. Fast service lookup by English/Hindi title during consultation booking FK matching
CREATE INDEX IF NOT EXISTS idx_services_title_en
  ON public.services (title_en);
CREATE INDEX IF NOT EXISTS idx_services_title_hi
  ON public.services (title_hi);

-- 5. Foreign-key index on appointments.service_id for faster relational joins & cascade checks
CREATE INDEX IF NOT EXISTS idx_appointments_service_id
  ON public.appointments (service_id)
  WHERE service_id IS NOT NULL;
