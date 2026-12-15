-- Bhawna Wellness Center - Persistent Migration Completion Marker & Lock Table
-- Run this idempotent script in Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- BEFORE executing the initial data migration.

CREATE TABLE IF NOT EXISTS public.migration_history (
  migration_key TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed', 'failed')),
  attempt_count INTEGER NOT NULL DEFAULT 1 CHECK (attempt_count >= 1),
  source_checksum TEXT NOT NULL DEFAULT '',
  error_message TEXT NOT NULL DEFAULT '',
  report JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_migration_history_updated_at ON public.migration_history;
CREATE TRIGGER trg_migration_history_updated_at
  BEFORE UPDATE ON public.migration_history
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Strict Row Level Security: zero public/anon/authenticated access.
-- Accessible strictly on the Express server via SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.migration_history ENABLE ROW LEVEL SECURITY;
