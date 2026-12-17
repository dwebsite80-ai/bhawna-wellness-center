-- Bhawna Wellness Center - Phase 4: Notification & Communication System Migration
-- Additive, non-destructive SQL migration. Preserves all existing tables and customer data.
-- Execute in Supabase Dashboard -> SQL Editor -> New query.

-- 1. Optional customer email column on appointments (additive, defaults to empty string)
ALTER TABLE public.appointments
  ADD COLUMN IF NOT EXISTS customer_email TEXT NOT NULL DEFAULT '';

-- 2. Notification Settings (singleton 'default' row — private admin-only configuration)
CREATE TABLE IF NOT EXISTS public.notification_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  owner_email TEXT NOT NULL DEFAULT '',
  email_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  notify_on_booking BOOLEAN NOT NULL DEFAULT TRUE,
  notify_on_enquiry BOOLEAN NOT NULL DEFAULT TRUE,
  customer_confirmation_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  last_email_status TEXT NOT NULL DEFAULT 'idle' CHECK (last_email_status IN ('idle', 'sent', 'failed', 'skipped')),
  last_email_at TIMESTAMPTZ,
  last_email_error TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Persistent Admin Notifications (appointments & enquiries)
CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id TEXT PRIMARY KEY,
  event_key TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('appointment', 'enquiry')),
  reference_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  summary TEXT NOT NULL,
  record_status TEXT NOT NULL DEFAULT 'Pending',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Email & Notification Delivery Audit / Deduplication Logs
CREATE TABLE IF NOT EXISTS public.notification_delivery_logs (
  id TEXT PRIMARY KEY,
  dedupe_key TEXT NOT NULL UNIQUE,
  channel TEXT NOT NULL DEFAULT 'email' CHECK (channel IN ('email')),
  notification_type TEXT NOT NULL CHECK (notification_type IN ('owner_booking', 'owner_enquiry', 'customer_booking_confirmation', 'test_email')),
  reference_id TEXT NOT NULL DEFAULT '',
  recipient_masked TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
  provider_message_id TEXT NOT NULL DEFAULT '',
  error_message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast Admin Notification Center sorting & unread counts
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read_created
  ON public.admin_notifications (is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_type_ref
  ON public.admin_notifications (type, reference_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_created
  ON public.notification_delivery_logs (created_at DESC);

-- Reuse shared set_updated_at() trigger on Phase 4 tables
DROP TRIGGER IF EXISTS trg_notification_settings_updated_at ON public.notification_settings;
CREATE TRIGGER trg_notification_settings_updated_at
  BEFORE UPDATE ON public.notification_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_admin_notifications_updated_at ON public.admin_notifications;
CREATE TRIGGER trg_admin_notifications_updated_at
  BEFORE UPDATE ON public.admin_notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Strict Row Level Security (RLS): ZERO public anon/authenticated access.
-- All reads/writes occur exclusively via server-side Express routes using SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_delivery_logs ENABLE ROW LEVEL SECURITY;

-- Ensure singleton default settings row exists without overwriting existing owner configuration
INSERT INTO public.notification_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;
