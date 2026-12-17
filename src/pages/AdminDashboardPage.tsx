import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import {
  buildWhatsAppUrl,
  formatTelHref,
  generateAppointmentWhatsAppTemplate,
  generateEnquiryWhatsAppTemplate,
  type AppointmentWhatsAppTemplateKey,
  type EnquiryWhatsAppTemplateKey,
} from '../utils/whatsapp';
import { formatIstDateTime } from '../utils/validation';
import {
  DEFAULT_SEO_SETTINGS,
  isEnvironmentIndexable,
  isTemporaryPreviewHost,
  normalizeGaMeasurementId,
  resolveCanonicalBase,
  STATIC_PUBLIC_ROUTES,
} from '../utils/seo';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import type {
  AdminNotificationItem,
  AppointmentRecord,
  AppointmentStatus,
  BlogPost,
  ContactEnquiry,
  FaqItem,
  MediaAsset,
  NotificationDeliveryLogItem,
  NotificationEnvStatus,
  NotificationSettings,
  NutritionProduct,
  OfferItem,
  ReviewItem,
  SeoEnvStatus,
  SeoSettings,
  ServiceItem,
  SiteData,
  TransformationItem,
  WellnessProgram,
} from '../types/wellness';

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'enquiries'
  | 'notifications'
  | 'services'
  | 'programs'
  | 'products'
  | 'media'
  | 'reviews'
  | 'blog'
  | 'offers-faqs'
  | 'seo'
  | 'homepage-settings';

export function AdminDashboardPage() {
  const { refreshSiteData } = useWellness();

  // Bearer token held strictly in memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [authStatus, setAuthStatus] = useState<'loading' | 'unavailable' | 'login_required'>(
    'loading',
  );
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draftSiteData, setDraftSiteData] = useState<SiteData | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [storageNote, setStorageNote] = useState('');
  const [storageBackend, setStorageBackend] = useState<'supabase' | 'local-fallback'>(
    'local-fallback',
  );
  const [supabaseKeySummary, setSupabaseKeySummary] = useState<{
    configured?: boolean;
    urlPresent?: boolean;
    serviceRolePresent?: boolean;
    anonKeyPresent?: boolean;
    publicReadConfigured?: boolean;
    serviceKeyType?: string;
    anonKeyType?: string;
    keyMismatchWarning?: string;
  } | null>(null);
  const [schemaStatus, setSchemaStatus] = useState<{
    connected: boolean;
    allTablesReady: boolean;
    allBucketsReady: boolean;
    tablesChecked: number;
    tablesReady: number;
    missingTables: string[];
    tableCounts: Record<string, number>;
    isDatabaseEmpty: boolean;
    bucketsPresent: string[];
    missingBuckets: string[];
    diagnosticError?: string;
  } | null>(null);
  const [publicReadStatus, setPublicReadStatus] = useState<{
    configured: boolean;
    ok: boolean;
    error?: string;
  } | null>(null);
  const [preMigrationMode, setPreMigrationMode] = useState(false);
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewFatalError, setOverviewFatalError] = useState('');
  const [overviewDbError, setOverviewDbError] = useState('');
  const [migrationStatus, setMigrationStatus] = useState<{
    markerTableReady: boolean;
    completed: boolean;
    status: string;
    attemptCount?: number;
    completedAt?: string;
    errorMessage?: string;
  } | null>(null);
  const [localBackupSummary, setLocalBackupSummary] = useState<{
    storeExists: boolean;
    storeBytes: number;
    uploadFileCount: number;
    localCounts?: Record<string, number> | null;
  } | null>(null);
  const [dryRunReport, setDryRunReport] = useState<{
    ok: boolean;
    alreadyCompleted: boolean;
    staticAssetsChecked: number;
    staticAssetsVerified: number;
    storageFilesToUpload: string[];
    storageFilesExistingSkipped: string[];
    blockingConflicts: Array<{ scope: string; tableOrTarget: string; message: string }>;
    warnings: Array<{ scope: string; tableOrTarget: string; message: string }>;
    plan: Record<string, { localCount: number; wouldInsert: number; alreadyExistsSkipped: number }>;
  } | null>(null);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [downloadingLiveBackup, setDownloadingLiveBackup] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [apptFilter, setApptFilter] = useState<string>('All');
  const [apptSearch, setApptSearch] = useState<string>('');
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | 'Open' | 'Resolved'>('All');
  const [enquirySearch, setEnquirySearch] = useState<string>('');
  const [pendingDelete, setPendingDelete] = useState<{
    type: 'appointment' | 'enquiry';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Media upload state
  const [uploading, setUploading] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaVisibility, setNewMediaVisibility] = useState<'public' | 'private'>('public');
  const [newMediaMeta, setNewMediaMeta] = useState<{
    storageBucket?: string;
    storagePath?: string;
  }>({});
  const [newMediaCategory, setNewMediaCategory] =
    useState<MediaAsset['category']>('Wellness Center');
  const [newMediaPlacement, setNewMediaPlacement] = useState('Gallery');
  const [newMediaCaptionEn, setNewMediaCaptionEn] = useState('');
  const [newMediaAlt, setNewMediaAlt] = useState('');
  const [aiSuggestNote, setAiSuggestNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Phase 4: Admin Notifications, Email Settings & WhatsApp Composer
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [notificationBellOpen, setNotificationBellOpen] = useState(false);
  const [highlightedRecordId, setHighlightedRecordId] = useState<string>('');
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    ownerEmail: '',
    emailEnabled: false,
    notifyOnBooking: true,
    notifyOnEnquiry: true,
    customerConfirmationEnabled: true,
    lastEmailStatus: 'idle',
    lastEmailError: '',
  });
  const [deliveryLogs, setDeliveryLogs] = useState<NotificationDeliveryLogItem[]>([]);
  const [notificationEnvStatus, setNotificationEnvStatus] =
    useState<NotificationEnvStatus | null>(null);
  const [savingNotifSettings, setSavingNotifSettings] = useState(false);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [testEmailStatusMsg, setTestEmailStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const [waComposer, setWaComposer] = useState<
    | {
        mode: 'appointment';
        appointment: AppointmentRecord;
        template: AppointmentWhatsAppTemplateKey;
        lang: 'en' | 'hi';
        message: string;
      }
    | {
        mode: 'enquiry';
        enquiry: ContactEnquiry;
        template: EnquiryWhatsAppTemplateKey;
        lang: 'en' | 'hi';
        message: string;
      }
    | null
  >(null);
  const [waCopied, setWaCopied] = useState(false);

  // Phase 5: SEO, Local Search, GA4 & Search Console Settings
  const [seoSettings, setSeoSettings] = useState<SeoSettings>(() =>
    structuredClone(DEFAULT_SEO_SETTINGS),
  );
  const [seoSchemaReady, setSeoSchemaReady] = useState<boolean>(true);
  const [savingSeoSettings, setSavingSeoSettings] = useState(false);
  const [selectedSeoRoute, setSelectedSeoRoute] = useState<string>(
    STATIC_PUBLIC_ROUTES[0]?.path || '/',
  );

  const showError = useCallback((msg: string) => {
    setErrorBanner(msg);
  }, []);

  const clearSessionState = useCallback((reason?: string) => {
    setToken('');
    setExpiresAt(null);
    setDraftSiteData(null);
    setAppointments([]);
    setEnquiries([]);
    setNotifications([]);
    setDeliveryLogs([]);
    setNotificationEnvStatus(null);
    setSeoSettings(structuredClone(DEFAULT_SEO_SETTINGS));
    setSeoSchemaReady(true);
    setNotificationBellOpen(false);
    setWaComposer(null);
    setHighlightedRecordId('');
    setPendingDelete(null);
    setSchemaStatus(null);
    setPublicReadStatus(null);
    setDryRunReport(null);
    setOverviewFatalError('');
    setOverviewDbError('');
    if (reason) setAuthError(reason);
  }, []);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = await res.json();
      setAuthStatus(data.configured ? 'login_required' : 'unavailable');
    } catch {
      setAuthError('Unable to reach server authentication endpoint.');
      setAuthStatus('login_required');
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  // Auto-expire session when token TTL passes
  useEffect(() => {
    if (!token || !expiresAt) return;
    const msLeft = expiresAt - Date.now();
    if (msLeft <= 0) {
      clearSessionState('Your admin session expired. Please sign in again.');
      return;
    }
    const timer = window.setTimeout(() => {
      clearSessionState('Your admin session expired. Please sign in again.');
    }, msLeft);
    return () => window.clearTimeout(timer);
  }, [token, expiresAt, clearSessionState]);

  const loadAdminOverview = useCallback(
    async (authToken: string) => {
      setOverviewLoading(true);
      setOverviewFatalError('');
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          clearSessionState('Your admin session is invalid or expired. Please sign in again.');
          return;
        }
        let data: Record<string, unknown> | null = null;
        try {
          data = (await res.json()) as Record<string, unknown>;
        } catch {
          data = null;
        }
        if (!res.ok || !data) {
          const msg =
            (data && typeof data.error === 'string' && data.error) ||
            `Unable to load admin workspace (HTTP ${res.status}).`;
          setOverviewFatalError(msg);
          showError(msg);
          return;
        }
        setDraftSiteData((data.siteData as SiteData | null) || null);
        setAppointments((data.appointments as AppointmentRecord[]) || []);
        setEnquiries((data.enquiries as ContactEnquiry[]) || []);
        setNotifications((data.notifications as AdminNotificationItem[]) || []);
        if (data.notificationSettings) {
          setNotificationSettings(data.notificationSettings as NotificationSettings);
        }
        setDeliveryLogs((data.notificationDeliveryLogs as NotificationDeliveryLogItem[]) || []);
        setNotificationEnvStatus((data.notificationEnvStatus as NotificationEnvStatus) || null);
        if (data.seoSettings) {
          setSeoSettings(data.seoSettings as SeoSettings);
        }
        if (
          data.seoEnvStatus &&
          typeof (data.seoEnvStatus as SeoEnvStatus).schemaReady === 'boolean'
        ) {
          setSeoSchemaReady((data.seoEnvStatus as SeoEnvStatus).schemaReady);
        }
        setStorageNote(typeof data.storageNote === 'string' ? data.storageNote : '');
        setStorageBackend(data.storageBackend === 'supabase' ? 'supabase' : 'local-fallback');
        setSupabaseKeySummary(
          (data.supabaseStatus as typeof supabaseKeySummary) || null,
        );
        setSchemaStatus((data.schemaStatus as typeof schemaStatus) || null);
        setPublicReadStatus((data.publicReadStatus as typeof publicReadStatus) || null);
        setMigrationStatus((data.migrationStatus as typeof migrationStatus) || null);
        setLocalBackupSummary((data.localBackupSummary as typeof localBackupSummary) || null);
        setPreMigrationMode(Boolean(data.preMigrationMode));
        setOverviewDbError(typeof data.overviewError === 'string' ? data.overviewError : '');
      } catch {
        const msg = 'Unable to reach admin server endpoint. Please check the server and retry.';
        setOverviewFatalError(msg);
        showError(msg);
      } finally {
        setOverviewLoading(false);
      }
    },
    [clearSessionState, showError],
  );

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setNotifications(data.notifications || []);
      if (data.settings) setNotificationSettings(data.settings);
      setDeliveryLogs(data.deliveryLogs || []);
      if (data.envStatus) setNotificationEnvStatus(data.envStatus);
    } catch {
      // ignore transient poll error
    }
  }, [token, clearSessionState]);

  const handleToggleNotificationRead = async (id: string, isRead: boolean) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/notifications/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isRead }),
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.notification) {
        showError(data.error || 'Could not update notification status.');
        return;
      }
      setNotifications((prev) => prev.map((n) => (n.id === id ? data.notification : n)));
    } catch {
      showError('Network error while updating notification.');
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/notifications/mark-all-read', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        showError('Unable to mark all notifications as read.');
        return;
      }
      const nowIso = new Date().toISOString();
      setNotifications((prev) => prev.map((n) => (n.isRead ? n : { ...n, isRead: true, readAt: nowIso })));
    } catch {
      showError('Network error while marking notifications as read.');
    }
  };

  const handleNotificationClick = async (item: AdminNotificationItem) => {
    setNotificationBellOpen(false);
    if (!item.isRead) {
      void handleToggleNotificationRead(item.id, true);
    }
    if (item.type === 'appointment') {
      setApptFilter('All');
      setApptSearch('');
      setActiveTab('appointments');
    } else {
      setEnquiryFilter('All');
      setEnquirySearch('');
      setActiveTab('enquiries');
    }
    setHighlightedRecordId(item.referenceId);
    window.setTimeout(() => {
      const el = document.getElementById(`record-${item.referenceId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  };

  const handleSaveNotificationSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || savingNotifSettings) return;
    setSavingNotifSettings(true);
    setErrorBanner('');
    setSaveBanner('');
    try {
      const res = await fetch('/api/admin/notification-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(notificationSettings),
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Could not save notification settings.');
        return;
      }
      setNotificationSettings(data.settings);
      setSaveBanner('Notification settings saved.');
      setTimeout(() => setSaveBanner(''), 3000);
    } catch {
      showError('Network error while saving notification settings.');
    } finally {
      setSavingNotifSettings(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!token || sendingTestEmail) return;
    setSendingTestEmail(true);
    setTestEmailStatusMsg(null);
    setErrorBanner('');
    try {
      const res = await fetch('/api/admin/notifications/test-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ownerEmail: notificationSettings.ownerEmail }),
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (data.settings) {
        setNotificationSettings((prev) => ({
          ...prev,
          lastEmailStatus: data.settings.lastEmailStatus ?? prev.lastEmailStatus,
          lastEmailAt: data.settings.lastEmailAt ?? prev.lastEmailAt,
          lastEmailError: data.settings.lastEmailError ?? prev.lastEmailError,
        }));
      }
      if (data.deliveryLogs) setDeliveryLogs(data.deliveryLogs);
      if (!res.ok || !data.ok) {
        setTestEmailStatusMsg({
          ok: false,
          text: data.error || 'Test email delivery failed.',
        });
        return;
      }
      setTestEmailStatusMsg({
        ok: true,
        text: `Test email sent successfully to ${notificationSettings.ownerEmail}.`,
      });
    } catch {
      setTestEmailStatusMsg({
        ok: false,
        text: 'Network error while sending test email.',
      });
    } finally {
      setSendingTestEmail(false);
    }
  };

  const handleSaveSeoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || savingSeoSettings) return;
    setSavingSeoSettings(true);
    setErrorBanner('');
    setSaveBanner('');
    try {
      const res = await fetch('/api/admin/seo-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(seoSettings),
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Could not save SEO & Google settings.');
        return;
      }
      if (data.seoSettings) {
        setSeoSettings(data.seoSettings as SeoSettings);
      }
      setSeoSchemaReady(true);
      await refreshSiteData();
      setSaveBanner('SEO & Google settings saved and applied.');
      setTimeout(() => setSaveBanner(''), 3500);
    } catch {
      showError('Network error while saving SEO settings.');
    } finally {
      setSavingSeoSettings(false);
    }
  };

  const openAppointmentWhatsAppComposer = (
    apt: AppointmentRecord,
    defaultTemplate: AppointmentWhatsAppTemplateKey = 'confirmation',
    defaultLang: 'en' | 'hi' = 'en',
  ) => {
    if (!draftSiteData) return;
    const msg = generateAppointmentWhatsAppTemplate(
      apt,
      defaultTemplate,
      defaultLang,
      draftSiteData.settings,
    );
    setWaCopied(false);
    setWaComposer({
      mode: 'appointment',
      appointment: apt,
      template: defaultTemplate,
      lang: defaultLang,
      message: msg,
    });
  };

  const openEnquiryWhatsAppComposer = (
    enq: ContactEnquiry,
    defaultTemplate: EnquiryWhatsAppTemplateKey = 'reply',
    defaultLang: 'en' | 'hi' = 'en',
  ) => {
    if (!draftSiteData) return;
    const msg = generateEnquiryWhatsAppTemplate(
      enq,
      defaultTemplate,
      defaultLang,
      draftSiteData.settings,
    );
    setWaCopied(false);
    setWaComposer({
      mode: 'enquiry',
      enquiry: enq,
      template: defaultTemplate,
      lang: defaultLang,
      message: msg,
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loggingIn) return;
    setAuthError('');
    setErrorBanner('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (res.status === 503) {
        setAuthStatus('unavailable');
        setAuthError(data.error || 'Admin login is currently disabled.');
        return;
      }
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid passcode.');
        return;
      }
      setPasscodeInput('');
      setToken(data.token);
      setExpiresAt(typeof data.expiresAt === 'number' ? data.expiresAt : null);
      await loadAdminOverview(data.token);
    } catch {
      setAuthError('Failed to reach login endpoint.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    const activeToken = token;
    clearSessionState();
    if (!activeToken) return;
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
      });
    } catch {
      // client session already cleared
    }
  };

  const saveSiteData = async (nextData: SiteData, message = 'Changes saved and published.') => {
    if (!token) return;
    setSaving(true);
    setSaveBanner('');
    setErrorBanner('');
    try {
      const res = await fetch('/api/admin/site-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextData),
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired while saving. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Failed to save changes.');
        return;
      }
      setDraftSiteData(data.siteData || nextData);
      await refreshSiteData();
      setSaveBanner(message);
      setTimeout(() => setSaveBanner(''), 3500);
    } catch {
      showError('Network error while saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const updateAppointmentStatus = async (
    id: string,
    status: AppointmentStatus,
    schedule?: { preferredDate?: string; preferredTime?: string },
  ) => {
    if (!token) return;
    setErrorBanner('');
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status,
          ...(schedule?.preferredDate ? { preferredDate: schedule.preferredDate } : {}),
          ...(schedule?.preferredTime ? { preferredTime: schedule.preferredTime } : {}),
        }),
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Could not update appointment.');
        return;
      }
      setAppointments((prev) => prev.map((a) => (a.id === id ? data.appointment : a)));
      setNotifications((prev) =>
        prev.map((n) =>
          n.type === 'appointment' && n.referenceId === id
            ? { ...n, recordStatus: data.appointment.status }
            : n,
        ),
      );
      setRescheduleId(null);
      setSaveBanner(`Appointment updated (${status}).`);
      setTimeout(() => setSaveBanner(''), 2500);
    } catch {
      showError('Network error while updating appointment.');
    }
  };

  const handleDownloadCsv = async (type: 'appointments' | 'enquiries') => {
    if (!token) return;
    setErrorBanner('');
    try {
      const res = await fetch(`/api/admin/export/${type}.csv`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired during export. Please sign in again.');
        return;
      }
      if (!res.ok) {
        showError('Unable to export CSV file.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bhawna-wellness-${type}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showError('Failed to download CSV export.');
    }
  };

  const handleDownloadLocalBackup = async () => {
    if (!token || downloadingBackup) return;
    setDownloadingBackup(true);
    setErrorBanner('');
    try {
      const res = await fetch('/api/admin/backup/download', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired during backup download. Please sign in again.');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.error || 'Unable to download local data backup.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bhawna-wellness-local-backup.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSaveBanner('Local data & uploads backup (.zip) downloaded.');
      setTimeout(() => setSaveBanner(''), 3500);
    } catch {
      showError('Failed to download local backup archive.');
    } finally {
      setDownloadingBackup(false);
    }
  };

  const handleDownloadLiveBackup = async () => {
    if (!token || downloadingLiveBackup) return;
    setDownloadingLiveBackup(true);
    setErrorBanner('');
    try {
      const res = await fetch('/api/admin/export/supabase-backup.json', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired during backup download. Please sign in again.');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.error || 'Unable to generate live database backup.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bhawna-wellness-live-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSaveBanner('Live database backup (.json) downloaded.');
      setTimeout(() => setSaveBanner(''), 3500);
    } catch {
      showError('Failed to download live database backup.');
    } finally {
      setDownloadingLiveBackup(false);
    }
  };

  const findMediaReferences = (mediaUrl: string): string[] => {
    if (!draftSiteData || !mediaUrl) return [];
    const refs: string[] = [];
    const { settings } = draftSiteData;
    if (settings.heroImage === mediaUrl) refs.push('Hero Image');
    if (settings.aboutImage === mediaUrl) refs.push('About Image');
    if (settings.breakfastImage === mediaUrl) refs.push('Breakfast Image');
    if (settings.teaImage === mediaUrl) refs.push('Tea Image');
    if (settings.logoUrl === mediaUrl) refs.push('Logo');
    draftSiteData.services.forEach((s) => {
      if (s.image === mediaUrl) refs.push(`Service: ${s.titleEn}`);
    });
    draftSiteData.programs.forEach((p) => {
      if (p.image === mediaUrl) refs.push(`Program: ${p.titleEn}`);
    });
    draftSiteData.products.forEach((p) => {
      if (p.image === mediaUrl) refs.push(`Product: ${p.nameEn}`);
    });
    draftSiteData.blogPosts.forEach((b) => {
      if (b.coverImage === mediaUrl) refs.push(`Blog: ${b.titleEn}`);
    });
    draftSiteData.offers.forEach((o) => {
      if (o.image === mediaUrl) refs.push(`Offer: ${o.titleEn}`);
    });
    draftSiteData.transformations.forEach((t) => {
      if (t.beforeImage === mediaUrl || t.afterImage === mediaUrl) {
        refs.push(`Transformation: ${t.customerName}`);
      }
    });
    return refs;
  };

  const dryRunPassed = Boolean(
    dryRunReport &&
      dryRunReport.ok &&
      Array.isArray(dryRunReport.blockingConflicts) &&
      dryRunReport.blockingConflicts.length === 0,
  );

  const handleRunMigration = async (dryRun = false) => {
    if (!token || migrating) return;
    if (!dryRun && (migrationStatus?.completed || !dryRunPassed)) return;
    setMigrating(true);
    setErrorBanner('');
    setSaveBanner('');
    try {
      const res = await fetch('/api/admin/migrate-to-supabase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dryRun }),
      });
      if (res.status === 401) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        if (data.lockStatus) setMigrationStatus(data.lockStatus);
        if (data.report) setDryRunReport(data.report);
        showError(data.error || 'Migration failed.');
        await loadAdminOverview(token);
        return;
      }
      if (dryRun) {
        setDryRunReport(data);
        setSaveBanner(
          data.ok
            ? 'Dry-run check passed with zero blocking conflicts. You may now run initial migration.'
            : `Dry-run detected ${data.blockingConflicts?.length || 0} conflict(s).`,
        );
        setTimeout(() => setSaveBanner(''), 4500);
      } else {
        setDryRunReport(data);
        await loadAdminOverview(token);
        setSaveBanner('Initial migration completed and locked safely in Supabase.');
        setTimeout(() => setSaveBanner(''), 4500);
      }
    } catch {
      showError('Network error while checking or migrating data to Supabase.');
    } finally {
      setMigrating(false);
    }
  };

  const toggleEnquiryResolved = async (id: string, resolved: boolean) => {
    if (!token) return;
    setErrorBanner('');
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ resolved }),
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Could not update enquiry status.');
        return;
      }
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      setNotifications((prev) =>
        prev.map((n) =>
          n.type === 'enquiry' && n.referenceId === id
            ? { ...n, recordStatus: data.enquiry.resolved ? 'Resolved' : 'Open' }
            : n,
        ),
      );
    } catch {
      showError('Network error while updating enquiry.');
    }
  };

  const confirmPendingDelete = async () => {
    if (!token || !pendingDelete || deleting) return;
    setDeleting(true);
    setErrorBanner('');
    const endpoint =
      pendingDelete.type === 'appointment'
        ? `/api/admin/appointments/${pendingDelete.id}`
        : `/api/admin/enquiries/${pendingDelete.id}`;
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(data.error || 'Failed to delete record.');
        return;
      }
      if (pendingDelete.type === 'appointment') {
        setAppointments((prev) => prev.filter((a) => a.id !== pendingDelete.id));
        setNotifications((prev) =>
          prev.filter((n) => !(n.type === 'appointment' && n.referenceId === pendingDelete.id)),
        );
      } else {
        setEnquiries((prev) => prev.filter((e) => e.id !== pendingDelete.id));
        setNotifications((prev) =>
          prev.filter((n) => !(n.type === 'enquiry' && n.referenceId === pendingDelete.id)),
        );
      }
      setSaveBanner('Record deleted.');
      setTimeout(() => setSaveBanner(''), 2500);
      setPendingDelete(null);
    } catch {
      showError('Network error while deleting record.');
    } finally {
      setDeleting(false);
    }
  };

  const handleImageFileUpload = async (file: File) => {
    if (!token) return;
    setUploading(true);
    setAiSuggestNote('');
    setErrorBanner('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name.replace(/\.[^/.]+$/, ''),
          dataUrl,
          visibility: newMediaVisibility,
        }),
      });
      if (res.status === 401 || res.status === 503) {
        clearSessionState('Session expired during upload. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showError(data.error || 'Upload failed.');
        return;
      }
      setNewMediaUrl(data.url);
      setNewMediaMeta({
        storageBucket: data.storageBucket,
        storagePath: data.storagePath,
      });
    } catch {
      showError('Image upload failed. Please try a smaller JPEG/PNG/WebP image.');
    } finally {
      setUploading(false);
    }
  };

  const handleAiPlacementSuggestion = async () => {
    if (!token || !newMediaUrl) return;
    setAiLoading(true);
    setAiSuggestNote('');
    setErrorBanner('');
    try {
      const res = await fetch('/api/admin/suggest-placement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ imageUrl: newMediaUrl, notes: newMediaCaptionEn }),
      });
      if (res.status === 401 || res.status === 503) {
        if (res.status === 401) {
          clearSessionState('Session expired. Please sign in again.');
          return;
        }
      }
      const data = await res.json();
      if (!res.ok) {
        setAiSuggestNote(data.error || 'AI suggestion unavailable.');
        return;
      }
      const s = data.suggestion || {};
      if (s.category) setNewMediaCategory(s.category);
      if (s.placement) setNewMediaPlacement(s.placement);
      if (s.captionEn) setNewMediaCaptionEn(s.captionEn);
      if (s.altText) setNewMediaAlt(s.altText);
      setAiSuggestNote('Draft suggestion applied — please review and click "Add to Library" to approve.');
    } catch {
      setAiSuggestNote('Could not fetch AI suggestion right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const statusOk = apptFilter === 'All' || a.status === apptFilter;
      const q = apptSearch.trim().toLowerCase();
      const qOk =
        !q ||
        a.fullName.toLowerCase().includes(q) ||
        a.mobileNumber.includes(q) ||
        a.service.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [appointments, apptFilter, apptSearch]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      const statusOk =
        enquiryFilter === 'All' ||
        (enquiryFilter === 'Open' && !e.resolved) ||
        (enquiryFilter === 'Resolved' && e.resolved);
      const q = enquirySearch.trim().toLowerCase();
      const qOk =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.phone.includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [enquiries, enquiryFilter, enquirySearch]);

  if (!token) {
    return (
      <>
        <SeoHead
          noindex
          useCustomOverride
          title="Admin Portal – Bhawna Wellness Center"
          description="Secure management portal for Bhawna Wellness Center."
        />
        <div className="min-h-[75vh] bg-[#F0F8F3] flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#103D32]/15 shadow-lg p-8 space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#103D32] text-[#B4DB65] flex items-center justify-center shrink-0">
                {authStatus === 'unavailable' ? (
                  <ShieldAlert className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </span>
              <div>
                <h1 className="font-display font-bold text-xl text-[#103D32]">
                  {authStatus === 'unavailable'
                    ? 'Admin Portal Locked'
                    : 'Bhawna Wellness Admin'}
                </h1>
                <p className="text-xs text-[#52665D]">
                  {authStatus === 'unavailable'
                    ? 'Server environment security configuration required.'
                    : 'Enter your administrator passcode to continue.'}
                </p>
              </div>
            </div>

            {authStatus === 'loading' ? (
              <p className="text-sm text-[#52665D]">Checking admin authentication status...</p>
            ) : authStatus === 'unavailable' ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2 leading-relaxed">
                  <p className="font-semibold">
                    Public admin registration is permanently disabled for security.
                  </p>
                  <p>
                    To enable Admin Dashboard login, configure{' '}
                    <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">ADMIN_PASSCODE</code>{' '}
                    (min 8 chars) and{' '}
                    <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">ADMIN_SESSION_SECRET</code>{' '}
                    (min 32 chars) in your server environment / Secrets panel, then restart the server.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void checkAuthStatus()}
                  className="w-full py-2.5 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3] cursor-pointer"
                >
                  Re-check Server Status
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1">
                    Admin Passcode
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm"
                  />
                </div>
                {authError && (
                  <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full py-3 rounded-xl bg-[#103D32] hover:bg-[#075B60] disabled:opacity-60 text-white btn-type text-sm cursor-pointer"
                >
                  {loggingIn ? 'Signing In...' : 'Sign In to Dashboard'}
                </button>
              </form>
            )}
          </div>
        </div>
      </>
    );
  }

  const renderPreMigrationWorkspace = () => {
    const canRunMigration =
      !migrating &&
      !migrationStatus?.completed &&
      Boolean(migrationStatus?.markerTableReady) &&
      dryRunPassed;

    const migrationButtonTitle = migrationStatus?.completed
      ? 'Initial migration has already completed and is locked.'
      : !migrationStatus?.markerTableReady
        ? 'Ensure migration_history table exists in Supabase first.'
        : !dryRunPassed
          ? 'Run Dry-Run Check and confirm zero blocking conflicts first.'
          : 'Execute non-destructive initial migration';

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[#103D32]">
              {preMigrationMode
                ? 'Pre-Migration & Supabase Control Workspace'
                : 'Supabase Storage & Migration Status'}
            </h2>
            <p className="text-xs text-[#52665D]">
              Verify connection, inspect schema readiness, back up local data, and run dry-run checks before migrating.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAdminOverview(token)}
              disabled={overviewLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#103D32]/20 bg-white hover:bg-[#F0F8F3] text-xs font-ui font-medium text-[#103D32] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${overviewLoading ? 'animate-spin' : ''}`} />
              <span>{overviewLoading ? 'Checking...' : 'Re-check Status'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadLocalBackup()}
              disabled={downloadingBackup}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#103D32]/20 bg-[#F9FCFA] hover:bg-[#F0F8F3] text-xs font-ui font-medium text-[#103D32] cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {downloadingBackup ? 'Preparing Backup...' : 'Download Local Backup (.zip)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadLiveBackup()}
              disabled={downloadingLiveBackup}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#008C76]/30 bg-[#F0F8F3] hover:bg-[#E1F3E9] text-xs font-ui font-medium text-[#103D32] cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5 text-[#008C76]" />
              <span>
                {downloadingLiveBackup ? 'Exporting DB...' : 'Download Live DB Backup (.json)'}
              </span>
            </button>

            {storageBackend === 'supabase' && (
              <>
                <button
                  type="button"
                  onClick={() => void handleRunMigration(true)}
                  disabled={migrating}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#103D32]/20 bg-white hover:bg-[#F0F8F3] text-xs font-ui font-medium text-[#103D32] cursor-pointer disabled:opacity-60"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{migrating ? 'Checking...' : 'Dry-Run Check'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleRunMigration(false)}
                  disabled={!canRunMigration}
                  title={migrationButtonTitle}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#103D32] hover:bg-[#075B60] text-white text-xs font-ui font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>
                    {migrationStatus?.completed
                      ? 'Initial Migration Completed (Locked)'
                      : migrating
                        ? 'Migrating...'
                        : migrationStatus?.status === 'failed'
                          ? 'Retry Initial Migration'
                          : 'Run Initial Migration'}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {/* 1. Supabase Connection Status */}
          <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1.5">
            <p className="font-semibold text-[#103D32]">Supabase Connection Status</p>
            <p className={schemaStatus?.connected ? 'text-[#075B60] font-medium' : 'text-amber-800 font-medium'}>
              {storageBackend !== 'supabase'
                ? 'Local Fallback Active (Supabase keys not configured)'
                : schemaStatus?.connected
                  ? 'Connected (Server-side secret client active)'
                  : 'Configured — Connection check pending or unreachable'}
            </p>
            {supabaseKeySummary && (
              <p className="text-[#52665D]">
                Secret Key: {supabaseKeySummary.serviceKeyType || 'missing'} · Public Key:{' '}
                {supabaseKeySummary.anonKeyType || 'missing'}
              </p>
            )}
            {publicReadStatus?.configured && (
              <p className={publicReadStatus.ok ? 'text-[#52665D]' : 'text-amber-800'}>
                Public RLS Read:{' '}
                {publicReadStatus.ok
                  ? 'Verified'
                  : `Unavailable (${publicReadStatus.error || 'check policies/grants'})`}
              </p>
            )}
            {supabaseKeySummary?.keyMismatchWarning && (
              <p className="text-red-700 font-medium">{supabaseKeySummary.keyMismatchWarning}</p>
            )}
          </div>

          {/* 2. Database Schema Status */}
          <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1.5">
            <p className="font-semibold text-[#103D32]">Database Schema Status</p>
            {schemaStatus ? (
              <>
                <p className={schemaStatus.allTablesReady ? 'text-[#075B60] font-medium' : 'text-red-700 font-medium'}>
                  Tables: {schemaStatus.tablesReady} / {schemaStatus.tablesChecked} Verified
                  {schemaStatus.isDatabaseEmpty ? ' (Empty — Ready for Migration)' : ''}
                </p>
                <p className={schemaStatus.allBucketsReady ? 'text-[#52665D]' : 'text-red-700'}>
                  Storage Buckets: {schemaStatus.bucketsPresent.length} / 2 Verified
                </p>
                {schemaStatus.missingTables.length > 0 && (
                  <p className="text-red-700">
                    Missing tables: {schemaStatus.missingTables.join(', ')}
                  </p>
                )}
                {schemaStatus.missingBuckets.length > 0 && (
                  <p className="text-red-700">
                    Missing buckets: {schemaStatus.missingBuckets.join(', ')}
                  </p>
                )}
                {schemaStatus.diagnosticError && (
                  <p className="text-red-700">{schemaStatus.diagnosticError}</p>
                )}
              </>
            ) : (
              <p className="text-[#52665D]">Schema diagnostics not active in local fallback mode.</p>
            )}
          </div>

          {/* 3. Migration Status */}
          <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1.5">
            <p className="font-semibold text-[#103D32]">Migration Status</p>
            <p
              className={
                migrationStatus?.completed
                  ? 'text-[#075B60] font-medium'
                  : migrationStatus?.status === 'failed'
                    ? 'text-red-700 font-medium'
                    : 'text-amber-800 font-medium'
              }
            >
              {migrationStatus?.completed
                ? `Completed & Locked${
                    migrationStatus.completedAt
                      ? ` (${formatIstDateTime(migrationStatus.completedAt)})`
                      : ''
                  }`
                : !migrationStatus?.markerTableReady
                  ? 'Lock table (migration_history) missing'
                  : migrationStatus.status === 'failed'
                    ? 'Previous attempt failed — Safe retry ready'
                    : 'Pending Initial Migration'}
            </p>
            {localBackupSummary && (
              <p className="text-[#52665D]">
                Local Backup:{' '}
                {localBackupSummary.storeExists
                  ? `store.json (${Math.round(localBackupSummary.storeBytes / 1024)} KB)`
                  : 'not found'}{' '}
                · Uploads: {localBackupSummary.uploadFileCount}
                {localBackupSummary.localCounts
                  ? ` · Services: ${localBackupSummary.localCounts.services}, Appointments: ${localBackupSummary.localCounts.appointments}`
                  : ''}
              </p>
            )}
            {!migrationStatus?.completed && !dryRunPassed && storageBackend === 'supabase' && (
              <p className="text-[#52665D]">
                Run <strong>Dry-Run Check</strong> first to enable Run Initial Migration.
              </p>
            )}
          </div>
        </div>

        {overviewDbError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Workspace Notice:</strong> {overviewDbError}
          </div>
        )}

        {dryRunReport && (
          <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-[#103D32]">
                {dryRunReport.ok
                  ? 'Pre-Migration Safety & Conflict Report (Passed — 0 Blocking Conflicts)'
                  : 'Pre-Migration Safety & Conflict Report (Action Required)'}
              </p>
              <button
                type="button"
                onClick={() => setDryRunReport(null)}
                className="text-[#52665D] hover:text-[#103D32] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="text-[#52665D]">
              Static Images Verified: {dryRunReport.staticAssetsVerified}/
              {dryRunReport.staticAssetsChecked} · Storage Uploads Pending:{' '}
              {dryRunReport.storageFilesToUpload.length} (Existing Skipped:{' '}
              {dryRunReport.storageFilesExistingSkipped.length})
            </p>
            {dryRunReport.blockingConflicts.length > 0 && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-800 space-y-1">
                <p className="font-semibold">Blocking Conflicts:</p>
                {dryRunReport.blockingConflicts.map((c, idx) => (
                  <p key={idx}>
                    [{c.tableOrTarget}] {c.message}
                  </p>
                ))}
              </div>
            )}
            {dryRunReport.warnings.length > 0 && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
                <p className="font-semibold">Non-Destructive Preservation Notes:</p>
                {dryRunReport.warnings.map((w, idx) => (
                  <p key={idx}>
                    [{w.tableOrTarget}] {w.message}
                  </p>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {Object.entries(dryRunReport.plan).map(([tbl, p]) => (
                <div key={tbl} className="p-2 rounded-lg bg-white border border-[#103D32]/10">
                  <p className="font-medium text-[#103D32] truncate">{tbl}</p>
                  <p className="text-[11px] text-[#52665D] tabular-nums">
                    Insert: {p.wouldInsert} · Skip: {p.alreadyExistsSkipped}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (overviewLoading && !draftSiteData && !schemaStatus && !overviewFatalError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-sm text-[#52665D] px-4">
        <RefreshCw className="w-5 h-5 animate-spin text-[#008C76]" />
        <p>Loading admin workspace...</p>
      </div>
    );
  }

  if (overviewFatalError && !draftSiteData && !schemaStatus) {
    return (
      <div className="min-h-[60vh] bg-[#F4F8F5] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-red-200 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-display font-bold text-lg text-[#103D32]">
                Unable to Load Admin Data From Server
              </h2>
              <p className="text-xs text-red-700">{overviewFatalError}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadAdminOverview(token)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#103D32] text-white text-xs font-ui font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Loading Workspace</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#172B25] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!draftSiteData) {
    return (
      <>
        <SeoHead
          noindex
          useCustomOverride
          title="Pre-Migration Admin Workspace – Bhawna Wellness Center"
          description="Pre-migration diagnostics and backup workspace for Bhawna Wellness Center."
        />
        <div className="min-h-screen bg-[#F4F8F5] py-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="bg-white rounded-2xl border border-[#103D32]/10 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display font-bold text-2xl text-[#103D32]">
                  Bhawna Wellness Pre-Migration Admin Workspace
                </h1>
                <p className="text-xs text-[#52665D] mt-0.5">{storageNote}</p>
              </div>
              <div className="flex items-center gap-2">
                {saveBanner && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-ui font-medium text-[#075B60] bg-[#F0F8F3] px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {saveBanner}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#172B25] hover:bg-[#F0F8F3] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {errorBanner && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorBanner}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorBanner('')}
                  aria-label="Dismiss error"
                  className="p-1 rounded hover:bg-red-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#103D32]/10 p-6">
              {renderPreMigrationWorkspace()}
            </div>
          </div>
        </div>
      </>
    );
  }

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'enquiries', label: 'Enquiries', icon: MessageCircle },
    {
      id: 'notifications',
      label: 'Notification Settings',
      icon: Bell,
      badgeCount: notifications.filter((n) => !n.isRead).length,
    },
    { id: 'services', label: 'Services', icon: Sparkles },
    { id: 'programs', label: 'Programs', icon: Clock },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'media', label: 'Media & Gallery', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews & Journeys', icon: Users },
    { id: 'blog', label: 'Wellness Blog', icon: FileText },
    { id: 'offers-faqs', label: 'Offers & FAQs', icon: Tag },
    { id: 'seo', label: 'SEO & Google', icon: Globe },
    { id: 'homepage-settings', label: 'Homepage & Settings', icon: Settings },
  ];

  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <>
      <SeoHead
        noindex
        useCustomOverride
        title="Admin Dashboard – Bhawna Wellness Center"
        description="Owner management dashboard for Bhawna Wellness Center."
      />
      <div className="min-h-screen bg-[#F4F8F5] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Top Bar */}
          <div className="bg-white rounded-2xl border border-[#103D32]/10 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-2xl text-[#103D32]">
                Bhawna Wellness Admin Dashboard
              </h1>
              <p className="text-xs text-[#52665D] mt-0.5">{storageNote}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {saveBanner && (
                <span className="inline-flex items-center gap-1.5 text-xs font-ui font-medium text-[#075B60] bg-[#F0F8F3] px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {saveBanner}
                </span>
              )}

              {/* Admin Notification Bell + Center Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const nextOpen = !notificationBellOpen;
                    setNotificationBellOpen(nextOpen);
                    if (nextOpen) void refreshNotifications();
                  }}
                  aria-label="Open admin notifications"
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] hover:bg-[#F0F8F3] text-[#103D32] transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#008C76] text-white text-[11px] font-ui font-bold flex items-center justify-center tabular-nums shadow-sm">
                      {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {notificationBellOpen && (
                  <div
                    role="dialog"
                    aria-label="Admin Notification Center"
                    className="absolute right-0 mt-2 w-[340px] sm:w-[400px] bg-white rounded-2xl border border-[#103D32]/15 shadow-2xl z-40 overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-[#103D32] text-white flex items-center justify-between gap-2">
                      <div>
                        <p className="font-display font-bold text-sm">
                          Notification Center
                        </p>
                        <p className="text-[11px] text-[#B4DB65] tabular-nums">
                          {unreadNotificationsCount} unread · {notifications.length} total
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {unreadNotificationsCount > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleMarkAllNotificationsRead()}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-ui font-medium cursor-pointer"
                          >
                            <CheckCheck className="w-3 h-3" />
                            <span>Mark All Read</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setNotificationBellOpen(false)}
                          aria-label="Close notifications"
                          className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {notificationEnvStatus && !notificationEnvStatus.schemaReady && (
                      <div className="px-4 py-2.5 bg-amber-50 border-b border-amber-200 text-[11px] text-amber-900">
                        Run <code className="font-mono">003_notifications_system.sql</code> in Supabase SQL Editor to persist notifications across restarts.
                      </div>
                    )}

                    <div className="max-h-96 overflow-y-auto divide-y divide-[#103D32]/10">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#52665D]">
                          No notifications yet. New consultation bookings and enquiries will appear here automatically.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => void handleNotificationClick(n)}
                            className={`p-3.5 transition-colors cursor-pointer ${
                              n.isRead ? 'bg-white hover:bg-[#F9FCFA]' : 'bg-[#F0F8F3] hover:bg-[#E4F3EA]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {!n.isRead && (
                                    <span className="w-2 h-2 rounded-full bg-[#008C76] shrink-0" />
                                  )}
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-ui font-semibold uppercase tracking-wide ${
                                      n.type === 'appointment'
                                        ? 'bg-[#103D32] text-white'
                                        : 'bg-[#008C76]/15 text-[#075B60]'
                                    }`}
                                  >
                                    {n.type === 'appointment' ? 'Booking' : 'Enquiry'}
                                  </span>
                                  <span className="text-xs font-bold text-[#103D32] truncate">
                                    {n.customerName}
                                  </span>
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#103D32]/15 text-[#52665D]">
                                    {n.recordStatus}
                                  </span>
                                </div>
                                <p className="text-xs text-[#172B25] line-clamp-2">{n.summary}</p>
                                <p className="text-[11px] text-[#52665D]">
                                  {formatIstDateTime(n.createdAt)}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleToggleNotificationRead(n.id, !n.isRead);
                                }}
                                className="shrink-0 px-2 py-1 rounded-lg border border-[#103D32]/15 bg-white hover:bg-[#F0F8F3] text-[10px] font-ui font-medium text-[#103D32] cursor-pointer"
                              >
                                {n.isRead ? 'Mark Unread' : 'Mark Read'}
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="px-4 py-2.5 bg-[#F9FCFA] border-t border-[#103D32]/10 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationBellOpen(false);
                          setActiveTab('notifications');
                        }}
                        className="text-[#008C76] font-ui font-semibold hover:underline cursor-pointer"
                      >
                        Email &amp; Notification Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => void refreshNotifications()}
                        className="text-[#52665D] hover:text-[#103D32] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => void saveSiteData(draftSiteData)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008C76] hover:bg-[#075B60] disabled:opacity-60 text-white btn-type text-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Publish All Changes'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#172B25] hover:bg-[#F0F8F3] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {errorBanner && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner('')}
                aria-label="Dismiss error"
                className="p-1 rounded hover:bg-red-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#103D32]/10 p-3 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-ui font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#103D32] text-white'
                        : 'text-[#172B25] hover:bg-[#F0F8F3]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </span>
                    {typeof tab.badgeCount === 'number' && tab.badgeCount > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                          active ? 'bg-[#B4DB65] text-[#103D32]' : 'bg-[#008C76] text-white'
                        }`}
                      >
                        {tab.badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </aside>

            {/* Main Panel */}
            <div className="lg:col-span-9 bg-white rounded-2xl border border-[#103D32]/10 p-6 space-y-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {renderPreMigrationWorkspace()}

                  <div className="pt-2 border-t border-[#103D32]/10 space-y-4">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Live Center Summary (Actual Records Only)
                    </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Total Appointments', val: appointments.length },
                      { label: 'Pending Requests', val: pendingCount },
                      { label: 'Confirmed Appointments', val: confirmedCount },
                      { label: 'Customer Enquiries', val: enquiries.length },
                      {
                        label: 'Published Services',
                        val: draftSiteData.services.filter((s) => s.published).length,
                      },
                      {
                        label: 'Published Products',
                        val: draftSiteData.products.filter((p) => p.published).length,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="p-4 rounded-xl bg-[#F9FCFA] border border-[#103D32]/10"
                      >
                        <p className="text-xs text-[#52665D]">{stat.label}</p>
                        <p className="font-display font-extrabold text-2xl text-[#103D32] tabular-nums mt-1">
                          {stat.val}
                        </p>
                      </div>
                    ))}
                  </div>
                  </div>
                </div>
              )}

              {activeTab === 'appointments' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Appointment Management
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#52665D] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={apptSearch}
                          onChange={(e) => setApptSearch(e.target.value)}
                          placeholder="Search name, phone..."
                          className="pl-8 pr-3 py-1.5 rounded-lg border border-[#103D32]/15 text-sm"
                        />
                      </div>
                      <select
                        value={apptFilter}
                        onChange={(e) => setApptFilter(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-[#103D32]/15 text-sm"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Rescheduled">Rescheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleDownloadCsv('appointments')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#103D32]/20 bg-[#F9FCFA] hover:bg-[#F0F8F3] text-xs font-ui font-medium text-[#103D32] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>

                  {filteredAppointments.length === 0 ? (
                    <p className="text-sm text-[#52665D] py-8 text-center">
                      No matching consultation requests found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          id={`record-${apt.id}`}
                          className={`p-4 rounded-xl border bg-[#F9FCFA] space-y-3 transition-all ${
                            highlightedRecordId === apt.id
                              ? 'border-[#008C76] ring-2 ring-[#008C76]/30'
                              : 'border-[#103D32]/15'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#52665D]">
                                <span className="font-bold text-[#103D32] text-sm">
                                  {apt.fullName}
                                </span>
                                <span>·</span>
                                <span className="tabular-nums">+91 {apt.mobileNumber}</span>
                                <span>·</span>
                                <span className="font-semibold text-[#075B60]">{apt.status}</span>
                                {apt.bookingRef && (
                                  <>
                                    <span>·</span>
                                    <span className="font-mono text-[11px] text-[#52665D]">
                                      {apt.bookingRef}
                                    </span>
                                  </>
                                )}
                              </div>
                              <p className="text-xs text-[#172B25]">
                                {apt.service} · {apt.preferredDate} · {apt.preferredTime}
                              </p>
                              {apt.message && (
                                <p className="text-xs text-[#52665D]">{apt.message}</p>
                              )}
                              <p className="text-[11px] text-[#52665D] inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>Submitted: {formatIstDateTime(apt.createdAt)}</span>
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={apt.status}
                                onChange={(e) => {
                                  const nextStatus = e.target.value as AppointmentStatus;
                                  if (nextStatus === 'Rescheduled') {
                                    setRescheduleId(apt.id);
                                    setRescheduleDate(apt.preferredDate);
                                    setRescheduleTime(apt.preferredTime);
                                  } else {
                                    void updateAppointmentStatus(apt.id, nextStatus);
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-xs"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Rescheduled">Rescheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>

                              <button
                                type="button"
                                onClick={() => {
                                  if (rescheduleId === apt.id) {
                                    setRescheduleId(null);
                                  } else {
                                    setRescheduleId(apt.id);
                                    setRescheduleDate(apt.preferredDate);
                                    setRescheduleTime(apt.preferredTime);
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-[#103D32] hover:bg-[#F0F8F3] font-ui font-medium text-xs cursor-pointer"
                              >
                                Reschedule
                              </button>

                              <a
                                href={formatTelHref(`+91${apt.mobileNumber}`)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-[#103D32] hover:bg-[#F0F8F3] font-ui font-medium text-xs"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Call</span>
                              </a>

                              <button
                                type="button"
                                onClick={() =>
                                  openAppointmentWhatsAppComposer(
                                    apt,
                                    apt.status === 'Rescheduled' ? 'reschedule' : 'confirmation',
                                    'en',
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-[#103D32] font-ui font-semibold text-xs cursor-pointer"
                              >
                                <WhatsAppIcon className="w-3.5 h-3.5 text-[#103D32]" />
                                <span>WhatsApp</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({
                                    type: 'appointment',
                                    id: apt.id,
                                    label: `${apt.fullName} (+91 ${apt.mobileNumber})`,
                                  })
                                }
                                aria-label="Delete appointment"
                                className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {rescheduleId === apt.id && (
                            <div className="pt-3 border-t border-[#103D32]/10 flex flex-wrap items-center gap-2">
                              <input
                                type="date"
                                value={rescheduleDate}
                                onChange={(e) => setRescheduleDate(e.target.value)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-xs"
                              />
                              <input
                                type="text"
                                value={rescheduleTime}
                                onChange={(e) => setRescheduleTime(e.target.value)}
                                placeholder="Session timing"
                                className="px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-xs min-w-[200px]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  void updateAppointmentStatus(apt.id, 'Rescheduled', {
                                    preferredDate: rescheduleDate,
                                    preferredTime: rescheduleTime,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg bg-[#008C76] text-white text-xs font-ui font-semibold cursor-pointer"
                              >
                                Save New Slot
                              </button>
                              <button
                                type="button"
                                onClick={() => setRescheduleId(null)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'enquiries' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Contact Enquiries
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#52665D] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={enquirySearch}
                          onChange={(e) => setEnquirySearch(e.target.value)}
                          placeholder="Search name, phone, subject..."
                          className="pl-8 pr-3 py-1.5 rounded-lg border border-[#103D32]/15 text-sm"
                        />
                      </div>
                      <select
                        value={enquiryFilter}
                        onChange={(e) =>
                          setEnquiryFilter(e.target.value as 'All' | 'Open' | 'Resolved')
                        }
                        className="px-3 py-1.5 rounded-lg border border-[#103D32]/15 text-sm"
                      >
                        <option value="All">All Enquiries</option>
                        <option value="Open">Open</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void handleDownloadCsv('enquiries')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#103D32]/20 bg-[#F9FCFA] hover:bg-[#F0F8F3] text-xs font-ui font-medium text-[#103D32] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>
                  </div>
                  {filteredEnquiries.length === 0 ? (
                    <p className="text-sm text-[#52665D] py-8 text-center">
                      No matching contact enquiries found.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredEnquiries.map((enq) => (
                        <div
                          key={enq.id}
                          id={`record-${enq.id}`}
                          className={`p-4 rounded-xl border bg-[#F9FCFA] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                            highlightedRecordId === enq.id
                              ? 'border-[#008C76] ring-2 ring-[#008C76]/30'
                              : 'border-[#103D32]/15'
                          }`}
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-[#103D32]">
                              {enq.name} · <span className="tabular-nums">+91 {enq.phone}</span>
                            </p>
                            <p className="text-xs font-medium text-[#075B60]">{enq.subject}</p>
                            <p className="text-xs text-[#52665D]">{enq.message}</p>
                            <p className="text-[11px] text-[#52665D] inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>Submitted: {formatIstDateTime(enq.createdAt)}</span>
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <a
                              href={formatTelHref(`+91${enq.phone}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-[#103D32] hover:bg-[#F0F8F3] font-ui font-medium text-xs"
                            >
                              <Phone className="w-3 h-3" />
                              <span>Call</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => openEnquiryWhatsAppComposer(enq, 'reply', 'en')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20bd5a] text-[#103D32] font-ui font-semibold text-xs cursor-pointer"
                            >
                              <WhatsAppIcon className="w-3.5 h-3.5 text-[#103D32]" />
                              <span>WhatsApp</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void toggleEnquiryResolved(enq.id, !enq.resolved)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium cursor-pointer ${
                                enq.resolved
                                  ? 'bg-[#F0F8F3] text-[#075B60] border border-[#075B60]/20'
                                  : 'bg-[#103D32] text-white'
                              }`}
                            >
                              {enq.resolved ? 'Resolved (Reopen)' : 'Mark Resolved'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  type: 'enquiry',
                                  id: enq.id,
                                  label: `${enq.name} (+91 ${enq.phone})`,
                                })
                              }
                              aria-label="Delete enquiry"
                              className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display font-bold text-xl text-[#103D32]">
                        Notification &amp; Email Settings
                      </h2>
                      <p className="text-xs text-[#52665D] mt-0.5">
                        Configure server-side Resend owner alerts, bilingual booking confirmation copies, and monitor delivery status.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void refreshNotifications()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#103D32]/20 bg-[#F9FCFA] hover:bg-[#F0F8F3] text-xs font-ui font-medium text-[#103D32] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh Logs</span>
                    </button>
                  </div>

                  {notificationEnvStatus && !notificationEnvStatus.schemaReady && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                      <p className="font-semibold">
                        Additional SQL Migration Required in Supabase
                      </p>
                      <p>
                        Execute{' '}
                        <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">
                          supabase/migrations/003_notifications_system.sql
                        </code>{' '}
                        in your Supabase SQL Editor to enable persistent notifications, settings, and email delivery audit logs.
                      </p>
                    </div>
                  )}

                  {/* Server Resend Status Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1">
                      <p className="font-semibold text-[#103D32] flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#008C76]" />
                        <span>Resend Email Service Status</span>
                      </p>
                      <p
                        className={
                          notificationEnvStatus?.resendConfigured
                            ? 'text-[#075B60] font-medium'
                            : 'text-amber-800 font-medium'
                        }
                      >
                        {notificationEnvStatus?.resendConfigured
                          ? 'RESEND_API_KEY configured (server-side only)'
                          : 'RESEND_API_KEY not configured on server'}
                      </p>
                      <p className="text-[#52665D]">
                        Sender:{' '}
                        <span className="font-mono">
                          {notificationEnvStatus?.fromEmailPreview ||
                            'Bhawna Wellness Center <onboarding@resend.dev>'}
                        </span>
                      </p>
                      {notificationEnvStatus?.resendConfigured &&
                        !notificationEnvStatus.fromEmailConfigured && (
                          <p className="text-[11px] text-amber-800">
                            Using Resend testing sender (onboarding@resend.dev). Set RESEND_FROM_EMAIL to a verified domain sender before sending confirmation emails to customers.
                          </p>
                        )}
                    </div>

                    <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1">
                      <p className="font-semibold text-[#103D32]">
                        Last Email Delivery Status
                      </p>
                      <p
                        className={
                          notificationSettings.lastEmailStatus === 'sent'
                            ? 'text-[#075B60] font-semibold'
                            : notificationSettings.lastEmailStatus === 'failed'
                              ? 'text-red-700 font-semibold'
                              : 'text-[#52665D] font-medium'
                        }
                      >
                        Status: {notificationSettings.lastEmailStatus.toUpperCase()}
                        {notificationSettings.lastEmailAt
                          ? ` · ${formatIstDateTime(notificationSettings.lastEmailAt)}`
                          : ''}
                      </p>
                      {notificationSettings.lastEmailError ? (
                        <p className="text-red-700">
                          Last Error: {notificationSettings.lastEmailError}
                        </p>
                      ) : (
                        <p className="text-[#52665D]">
                          Email failures are isolated and never block customer bookings.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Settings Form */}
                  <form
                    onSubmit={handleSaveNotificationSettings}
                    className="p-5 rounded-2xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-ui font-medium text-[#52665D] mb-1.5">
                        Owner Notification Email
                      </label>
                      <input
                        type="email"
                        value={notificationSettings.ownerEmail}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            ownerEmail: e.target.value,
                          })
                        }
                        placeholder="owner@yourdomain.com"
                        className="w-full max-w-md px-3.5 py-2.5 rounded-xl border border-[#103D32]/15 bg-white text-sm"
                      />
                      <p className="text-[11px] text-[#52665D] mt-1">
                        Owner alerts include masked phone numbers and booking references while keeping sensitive notes inside the protected Admin Dashboard.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#103D32]/10 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.emailEnabled}
                          onChange={(e) =>
                            setNotificationSettings({
                              ...notificationSettings,
                              emailEnabled: e.target.checked,
                            })
                          }
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-[#103D32] block text-xs">
                            Enable Email Notifications
                          </span>
                          <span className="text-[11px] text-[#52665D]">
                            Master switch for server-side Resend emails.
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#103D32]/10 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.notifyOnBooking}
                          onChange={(e) =>
                            setNotificationSettings({
                              ...notificationSettings,
                              notifyOnBooking: e.target.checked,
                            })
                          }
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-[#103D32] block text-xs">
                            Notify Owner on New Bookings
                          </span>
                          <span className="text-[11px] text-[#52665D]">
                            Send summary email when a consultation is booked.
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#103D32]/10 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.notifyOnEnquiry}
                          onChange={(e) =>
                            setNotificationSettings({
                              ...notificationSettings,
                              notifyOnEnquiry: e.target.checked,
                            })
                          }
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-[#103D32] block text-xs">
                            Notify Owner on New Enquiries
                          </span>
                          <span className="text-[11px] text-[#52665D]">
                            Send alert email when a contact enquiry is received.
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#103D32]/10 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={notificationSettings.customerConfirmationEnabled}
                          onChange={(e) =>
                            setNotificationSettings({
                              ...notificationSettings,
                              customerConfirmationEnabled: e.target.checked,
                            })
                          }
                          className="mt-0.5"
                        />
                        <span>
                          <span className="font-semibold text-[#103D32] block text-xs">
                            Customer Booking Confirmation Email
                          </span>
                          <span className="text-[11px] text-[#52665D]">
                            Send bilingual (EN/HI) confirmation only when a customer provides a valid email.
                          </span>
                        </span>
                      </label>
                    </div>

                    {testEmailStatusMsg && (
                      <div
                        role="status"
                        className={`p-3 rounded-xl text-xs border ${
                          testEmailStatusMsg.ok
                            ? 'bg-[#F0F8F3] border-[#008C76]/30 text-[#103D32]'
                            : 'bg-red-50 border-red-200 text-red-800'
                        }`}
                      >
                        {testEmailStatusMsg.text}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={savingNotifSettings}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#103D32] hover:bg-[#075B60] disabled:opacity-60 text-white text-xs font-ui font-medium cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>
                          {savingNotifSettings ? 'Saving Settings...' : 'Save Notification Settings'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={sendingTestEmail || !notificationSettings.ownerEmail.trim()}
                        onClick={() => void handleSendTestEmail()}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#008C76] bg-white hover:bg-[#F0F8F3] disabled:opacity-50 text-[#103D32] text-xs font-ui font-medium cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 text-[#008C76]" />
                        <span>
                          {sendingTestEmail ? 'Sending Test...' : 'Send Test Email to Owner'}
                        </span>
                      </button>
                    </div>
                  </form>

                  {/* Recent Email Delivery Log */}
                  <div className="space-y-3">
                    <h3 className="font-display font-bold text-base text-[#103D32]">
                      Recent Email Delivery Audit Log
                    </h3>
                    {deliveryLogs.length === 0 ? (
                      <p className="text-xs text-[#52665D] py-4">
                        No email delivery events recorded yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto border border-[#103D32]/15 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#F9FCFA] text-[#52665D] border-b border-[#103D32]/10">
                            <tr>
                              <th className="py-2.5 px-3 font-medium">Type</th>
                              <th className="py-2.5 px-3 font-medium">Recipient</th>
                              <th className="py-2.5 px-3 font-medium">Status</th>
                              <th className="py-2.5 px-3 font-medium">Time (IST)</th>
                              <th className="py-2.5 px-3 font-medium">Details / Error</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#103D32]/10 bg-white">
                            {deliveryLogs.map((log) => (
                              <tr key={log.id}>
                                <td className="py-2 px-3 font-medium text-[#103D32]">
                                  {log.notificationType}
                                </td>
                                <td className="py-2 px-3 text-[#52665D] font-mono">
                                  {log.recipientMasked || '—'}
                                </td>
                                <td className="py-2 px-3">
                                  <span
                                    className={`px-2 py-0.5 rounded font-semibold ${
                                      log.status === 'sent'
                                        ? 'bg-[#F0F8F3] text-[#075B60]'
                                        : log.status === 'failed'
                                          ? 'bg-red-50 text-red-700'
                                          : 'bg-gray-100 text-gray-600'
                                    }`}
                                  >
                                    {log.status}
                                  </span>
                                </td>
                                <td className="py-2 px-3 text-[#52665D]">
                                  {formatIstDateTime(log.createdAt)}
                                </td>
                                <td className="py-2 px-3 text-[#52665D]">
                                  {log.errorMessage ? (
                                    <span className="text-red-700">{log.errorMessage}</span>
                                  ) : (
                                    log.subject
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'services' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Services Management
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const newSrv: ServiceItem = {
                          id: `srv-${Date.now()}`,
                          slug: `service-${Date.now()}`,
                          titleEn: 'New Wellness Service',
                          titleHi: 'नई वेलनेस सेवा',
                          shortDescEn: 'Service summary',
                          shortDescHi: 'सेवा विवरण',
                          fullDescEn: 'Detailed description',
                          fullDescHi: 'विस्तृत विवरण',
                          objectivesEn: ['Personalized nutrition support'],
                          objectivesHi: ['व्यक्तिगत पोषण सहायता'],
                          suitableForEn: 'All adults',
                          suitableForHi: 'सभी वयस्क',
                          faqs: [],
                          image: draftSiteData.media[0]?.url || '',
                          iconName: 'Activity',
                          published: true,
                          featured: false,
                        };
                        setDraftSiteData({
                          ...draftSiteData,
                          services: [newSrv, ...draftSiteData.services],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#103D32] text-white text-xs font-ui cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Service</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draftSiteData.services.map((srv, idx) => (
                      <div
                        key={srv.id}
                        className="p-4 rounded-xl border border-[#103D32]/15 space-y-3 bg-[#F9FCFA]"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={srv.titleEn}
                            onChange={(e) => {
                              const next = [...draftSiteData.services];
                              next[idx] = { ...srv, titleEn: e.target.value };
                              setDraftSiteData({ ...draftSiteData, services: next });
                            }}
                            placeholder="English Title"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          />
                          <input
                            type="text"
                            value={srv.titleHi}
                            onChange={(e) => {
                              const next = [...draftSiteData.services];
                              next[idx] = { ...srv, titleHi: e.target.value };
                              setDraftSiteData({ ...draftSiteData, services: next });
                            }}
                            placeholder="Hindi Title"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          />
                          <input
                            type="text"
                            value={srv.shortDescEn}
                            onChange={(e) => {
                              const next = [...draftSiteData.services];
                              next[idx] = { ...srv, shortDescEn: e.target.value };
                              setDraftSiteData({ ...draftSiteData, services: next });
                            }}
                            placeholder="Short English Description"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm sm:col-span-2"
                          />
                          <select
                            value={srv.image}
                            onChange={(e) => {
                              const next = [...draftSiteData.services];
                              next[idx] = { ...srv, image: e.target.value };
                              setDraftSiteData({ ...draftSiteData, services: next });
                            }}
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          >
                            {draftSiteData.media.map((m) => (
                              <option key={m.id} value={m.url}>
                                {m.captionEn.slice(0, 48)}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-4 text-xs">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={srv.published}
                                onChange={(e) => {
                                  const next = [...draftSiteData.services];
                                  next[idx] = { ...srv, published: e.target.checked };
                                  setDraftSiteData({ ...draftSiteData, services: next });
                                }}
                              />
                              Published
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={srv.featured}
                                onChange={(e) => {
                                  const next = [...draftSiteData.services];
                                  next[idx] = { ...srv, featured: e.target.checked };
                                  setDraftSiteData({ ...draftSiteData, services: next });
                                }}
                              />
                              Featured
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setDraftSiteData({
                                  ...draftSiteData,
                                  services: draftSiteData.services.filter((s) => s.id !== srv.id),
                                });
                              }}
                              className="text-red-700 hover:underline ml-auto cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'programs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Wellness Programs Management
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const newProg: WellnessProgram = {
                          id: `prog-${Date.now()}`,
                          slug: `program-${Date.now()}`,
                          titleEn: 'New Wellness Program',
                          titleHi: 'नया वेलनेस प्रोग्राम',
                          overviewEn: 'Program overview and daily coaching structure.',
                          overviewHi: 'प्रोग्राम का संक्षिप्त विवरण और मार्गदर्शन।',
                          objectivesEn: ['Balanced nutrition & daily hydration'],
                          objectivesHi: ['संतुलित पोषण और दैनिक हाइड्रेशन'],
                          audienceEn: 'Adults seeking structured lifestyle coaching',
                          audienceHi: 'संरचित जीवनशैली मार्गदर्शन चाहने वाले वयस्क',
                          processEn: ['Wellness Assessment', 'Personalized Nutrition Plan'],
                          processHi: ['वेलनेस जांच', 'व्यक्तिगत पोषण योजना'],
                          durationLabel: '4 – 12 Weeks',
                          priceLabel: '',
                          image: draftSiteData.media[0]?.url || '',
                          published: true,
                        };
                        setDraftSiteData({
                          ...draftSiteData,
                          programs: [newProg, ...draftSiteData.programs],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#103D32] text-white text-xs font-ui cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Program</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {draftSiteData.programs.map((prog, idx) => (
                      <div
                        key={prog.id}
                        className="p-4 rounded-xl border border-[#103D32]/15 space-y-3 bg-[#F9FCFA]"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={prog.titleEn}
                            onChange={(e) => {
                              const next = [...draftSiteData.programs];
                              next[idx] = { ...prog, titleEn: e.target.value };
                              setDraftSiteData({ ...draftSiteData, programs: next });
                            }}
                            placeholder="Program Title (EN)"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          />
                          <input
                            type="text"
                            value={prog.titleHi}
                            onChange={(e) => {
                              const next = [...draftSiteData.programs];
                              next[idx] = { ...prog, titleHi: e.target.value };
                              setDraftSiteData({ ...draftSiteData, programs: next });
                            }}
                            placeholder="Program Title (HI)"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          />
                          <textarea
                            rows={2}
                            value={prog.overviewEn}
                            onChange={(e) => {
                              const next = [...draftSiteData.programs];
                              next[idx] = { ...prog, overviewEn: e.target.value };
                              setDraftSiteData({ ...draftSiteData, programs: next });
                            }}
                            placeholder="Program Overview (EN)"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm sm:col-span-2"
                          />
                          <input
                            type="text"
                            value={prog.durationLabel || ''}
                            onChange={(e) => {
                              const next = [...draftSiteData.programs];
                              next[idx] = { ...prog, durationLabel: e.target.value };
                              setDraftSiteData({ ...draftSiteData, programs: next });
                            }}
                            placeholder="Duration (e.g. 4–12 Weeks)"
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          />
                          <select
                            value={prog.image}
                            onChange={(e) => {
                              const next = [...draftSiteData.programs];
                              next[idx] = { ...prog, image: e.target.value };
                              setDraftSiteData({ ...draftSiteData, programs: next });
                            }}
                            className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                          >
                            {draftSiteData.media.map((m) => (
                              <option key={m.id} value={m.url}>
                                {m.captionEn.slice(0, 48)}
                              </option>
                            ))}
                          </select>
                          <div className="sm:col-span-2 flex items-center justify-between text-xs">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={prog.published}
                                onChange={(e) => {
                                  const next = [...draftSiteData.programs];
                                  next[idx] = { ...prog, published: e.target.checked };
                                  setDraftSiteData({ ...draftSiteData, programs: next });
                                }}
                              />
                              Published
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftSiteData({
                                  ...draftSiteData,
                                  programs: draftSiteData.programs.filter((p) => p.id !== prog.id),
                                })
                              }
                              className="text-red-700 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Products & Offerings Management
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const newProd: NutritionProduct = {
                          id: `prod-${Date.now()}`,
                          slug: `product-${Date.now()}`,
                          nameEn: 'New Nutrition Option',
                          nameHi: 'नया न्यूट्रिशन विकल्प',
                          category: 'Nutrition Support',
                          descriptionEn: 'Verified description',
                          descriptionHi: 'विवरण',
                          highlightsEn: ['Available at Shivpuri Dhala center'],
                          highlightsHi: ['शिवपुरी ढाला केंद्र पर उपलब्ध'],
                          servingNoteEn: 'Enquire on WhatsApp for guidance.',
                          servingNoteHi: 'व्हाट्सएप पर जानकारी लें।',
                          price: '',
                          image: draftSiteData.media[0]?.url || '',
                          published: true,
                        };
                        setDraftSiteData({
                          ...draftSiteData,
                          products: [newProd, ...draftSiteData.products],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#103D32] text-white text-xs font-ui cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Product</span>
                    </button>
                  </div>

                  {draftSiteData.products.map((prod, idx) => (
                    <div
                      key={prod.id}
                      className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      <input
                        type="text"
                        value={prod.nameEn}
                        onChange={(e) => {
                          const next = [...draftSiteData.products];
                          next[idx] = { ...prod, nameEn: e.target.value };
                          setDraftSiteData({ ...draftSiteData, products: next });
                        }}
                        placeholder="Product Name (EN)"
                        className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                      />
                      <input
                        type="text"
                        value={prod.price || ''}
                        onChange={(e) => {
                          const next = [...draftSiteData.products];
                          next[idx] = { ...prod, price: e.target.value };
                          setDraftSiteData({ ...draftSiteData, products: next });
                        }}
                        placeholder="Price (optional e.g. ₹899)"
                        className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                      />
                      <input
                        type="text"
                        value={prod.category}
                        onChange={(e) => {
                          const next = [...draftSiteData.products];
                          next[idx] = { ...prod, category: e.target.value };
                          setDraftSiteData({ ...draftSiteData, products: next });
                        }}
                        placeholder="Category"
                        className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                      />
                      <select
                        value={prod.image}
                        onChange={(e) => {
                          const next = [...draftSiteData.products];
                          next[idx] = { ...prod, image: e.target.value };
                          setDraftSiteData({ ...draftSiteData, products: next });
                        }}
                        className="px-3 py-2 rounded-lg border border-[#103D32]/15 bg-white text-sm"
                      >
                        {draftSiteData.media.map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.captionEn.slice(0, 48)}
                          </option>
                        ))}
                      </select>
                      <div className="sm:col-span-2 flex items-center justify-between text-xs">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prod.published}
                            onChange={(e) => {
                              const next = [...draftSiteData.products];
                              next[idx] = { ...prod, published: e.target.checked };
                              setDraftSiteData({ ...draftSiteData, products: next });
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSiteData({
                              ...draftSiteData,
                              products: draftSiteData.products.filter((p) => p.id !== prod.id),
                            })
                          }
                          className="text-red-700 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'media' && (
                <div className="space-y-6">
                  <h2 className="font-display font-bold text-xl text-[#103D32]">
                    Media & Gallery Library
                  </h2>

                  {/* Upload New Image */}
                  <div className="p-5 rounded-2xl bg-[#F0F8F3] border border-[#103D32]/15 space-y-4">
                    <h3 className="font-display font-bold text-base text-[#103D32]">
                      Upload New Photograph
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-dashed border-[#008C76] text-sm cursor-pointer">
                        <Upload className="w-4 h-4 text-[#008C76]" />
                        <span>{uploading ? 'Uploading...' : 'Select JPEG / PNG / WebP'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleImageFileUpload(f);
                          }}
                        />
                      </label>

                      <select
                        value={newMediaCategory}
                        onChange={(e) =>
                          setNewMediaCategory(e.target.value as MediaAsset['category'])
                        }
                        className="px-3 py-2.5 rounded-xl bg-white border border-[#103D32]/15 text-sm"
                      >
                        <option value="Wellness Center">Wellness Center</option>
                        <option value="Interior">Interior</option>
                        <option value="Healthy Breakfast">Healthy Breakfast</option>
                        <option value="American Tea">American Tea</option>
                        <option value="Nutrition Products">Nutrition Products</option>
                        <option value="Fitness Activities">Fitness Activities</option>
                        <option value="Wellness Events">Wellness Events</option>
                        <option value="Team">Team</option>
                        <option value="Customer Journeys">Customer Journeys</option>
                      </select>

                      <select
                        value={newMediaVisibility}
                        onChange={(e) =>
                          setNewMediaVisibility(e.target.value as 'public' | 'private')
                        }
                        className="px-3 py-2.5 rounded-xl bg-white border border-[#103D32]/15 text-sm sm:col-span-2"
                      >
                        <option value="public">
                          Public Website Bucket (Gallery, Hero, Services, Products, Blog, Offers)
                        </option>
                        <option value="private">
                          Private Protected Bucket (Restricted Customer Transformation Photos)
                        </option>
                      </select>

                      <input
                        type="text"
                        value={newMediaCaptionEn}
                        onChange={(e) => setNewMediaCaptionEn(e.target.value)}
                        placeholder="Caption (English)"
                        className="px-3 py-2.5 rounded-xl bg-white border border-[#103D32]/15 text-sm"
                      />
                      <input
                        type="text"
                        value={newMediaAlt}
                        onChange={(e) => setNewMediaAlt(e.target.value)}
                        placeholder="SEO Alt Text"
                        className="px-3 py-2.5 rounded-xl bg-white border border-[#103D32]/15 text-sm"
                      />
                    </div>

                    {newMediaUrl && (
                      <div className="flex flex-wrap items-center gap-3">
                        <img
                          src={newMediaUrl}
                          alt="Uploaded preview"
                          className="w-24 h-20 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => void handleAiPlacementSuggestion()}
                          disabled={aiLoading}
                          className="px-3.5 py-2 rounded-xl border border-[#103D32]/20 bg-white text-xs font-ui font-medium cursor-pointer"
                        >
                          {aiLoading ? 'Analyzing...' : 'AI Suggest Placement (Optional)'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const asset: MediaAsset = {
                              id: `med-${Date.now()}`,
                              url: newMediaUrl,
                              visibility: newMediaVisibility,
                              storageBucket: newMediaMeta.storageBucket,
                              storagePath: newMediaMeta.storagePath,
                              captionEn: newMediaCaptionEn || 'Center Photo',
                              captionHi: newMediaCaptionEn || 'केंद्र फोटो',
                              altText: newMediaAlt || 'Bhawna Wellness Center Saharsa photo',
                              category: newMediaCategory,
                              placement: newMediaPlacement,
                              aspectRatio: '4:3',
                              published: newMediaVisibility === 'public',
                              order: draftSiteData.media.length + 1,
                            };
                            setDraftSiteData({
                              ...draftSiteData,
                              media: [...draftSiteData.media, asset],
                            });
                            setNewMediaUrl('');
                            setNewMediaMeta({});
                            setNewMediaCaptionEn('');
                            setNewMediaAlt('');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#008C76] text-white text-xs font-ui font-semibold cursor-pointer"
                        >
                          Approve &amp; Add to Library
                        </button>
                      </div>
                    )}
                    {aiSuggestNote && <p className="text-xs text-[#075B60]">{aiSuggestNote}</p>}
                  </div>

                  {/* Existing Library Items */}
                  <div className="space-y-3">
                    {draftSiteData.media.map((m, idx) => (
                      <div
                        key={m.id}
                        className="p-3.5 rounded-xl border border-[#103D32]/15 flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-[#F9FCFA]"
                      >
                        <div className="w-24 h-18 rounded-lg overflow-hidden shrink-0">
                          <SafeImage src={m.url} alt={m.altText} />
                        </div>
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                          <input
                            type="text"
                            value={m.captionEn}
                            onChange={(e) => {
                              const next = [...draftSiteData.media];
                              next[idx] = { ...m, captionEn: e.target.value };
                              setDraftSiteData({ ...draftSiteData, media: next });
                            }}
                            className="px-2.5 py-1.5 rounded-lg border bg-white text-xs"
                          />
                          <input
                            type="text"
                            value={m.altText}
                            onChange={(e) => {
                              const next = [...draftSiteData.media];
                              next[idx] = { ...m, altText: e.target.value };
                              setDraftSiteData({ ...draftSiteData, media: next });
                            }}
                            className="px-2.5 py-1.5 rounded-lg border bg-white text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...draftSiteData.media];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              next.forEach((x, i) => (x.order = i + 1));
                              setDraftSiteData({ ...draftSiteData, media: next });
                            }}
                            className="p-1.5 rounded-lg border bg-white disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === draftSiteData.media.length - 1}
                            onClick={() => {
                              const next = [...draftSiteData.media];
                              [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                              next.forEach((x, i) => (x.order = i + 1));
                              setDraftSiteData({ ...draftSiteData, media: next });
                            }}
                            className="p-1.5 rounded-lg border bg-white disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const refs = findMediaReferences(m.url);
                              if (refs.length > 0) {
                                showError(
                                  `Cannot delete "${m.captionEn}" while it is assigned to: ${refs.slice(0, 3).join(', ')}. Reassign those items first.`,
                                );
                                return;
                              }
                              setDraftSiteData({
                                ...draftSiteData,
                                media: draftSiteData.media.filter((x) => x.id !== m.id),
                              });
                            }}
                            aria-label={`Remove media ${m.captionEn}`}
                            className="p-1.5 rounded-lg text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Genuine Reviews &amp; Permission-Based Journeys
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const rev: ReviewItem = {
                          id: `rev-${Date.now()}`,
                          authorName: 'Member Name',
                          rating: 5,
                          date: new Date().toISOString().slice(0, 10),
                          commentEn: 'Genuine feedback from Saharsa member.',
                          commentHi: 'सहरसा सदस्य की वास्तविक प्रतिक्रिया।',
                          programTag: 'Healthy Breakfast',
                          published: true,
                        };
                        setDraftSiteData({
                          ...draftSiteData,
                          reviews: [rev, ...draftSiteData.reviews],
                        });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#103D32] text-white text-xs font-ui cursor-pointer"
                    >
                      + Add Verified Review
                    </button>
                  </div>

                  {draftSiteData.reviews.map((rev, idx) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      <input
                        type="text"
                        value={rev.authorName}
                        onChange={(e) => {
                          const next = [...draftSiteData.reviews];
                          next[idx] = { ...rev, authorName: e.target.value };
                          setDraftSiteData({ ...draftSiteData, reviews: next });
                        }}
                        className="px-3 py-2 rounded-lg border bg-white text-sm"
                      />
                      <input
                        type="text"
                        value={rev.programTag}
                        onChange={(e) => {
                          const next = [...draftSiteData.reviews];
                          next[idx] = { ...rev, programTag: e.target.value };
                          setDraftSiteData({ ...draftSiteData, reviews: next });
                        }}
                        className="px-3 py-2 rounded-lg border bg-white text-sm"
                      />
                      <textarea
                        value={rev.commentEn}
                        onChange={(e) => {
                          const next = [...draftSiteData.reviews];
                          next[idx] = { ...rev, commentEn: e.target.value };
                          setDraftSiteData({ ...draftSiteData, reviews: next });
                        }}
                        className="px-3 py-2 rounded-lg border bg-white text-sm sm:col-span-2"
                      />
                      <div className="sm:col-span-2 flex justify-between text-xs">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={rev.published}
                            onChange={(e) => {
                              const next = [...draftSiteData.reviews];
                              next[idx] = { ...rev, published: e.target.checked };
                              setDraftSiteData({ ...draftSiteData, reviews: next });
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSiteData({
                              ...draftSiteData,
                              reviews: draftSiteData.reviews.filter((r) => r.id !== rev.id),
                            })
                          }
                          className="text-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-display font-bold text-base text-[#103D32]">
                        Customer Transformations (Permission Required)
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          const item: TransformationItem = {
                            id: `tr-${Date.now()}`,
                            customerName: 'Member Name',
                            focusArea: 'Weight Management',
                            timeframe: '12 Weeks',
                            storyEn: 'Authentic member journey story.',
                            storyHi: 'सदस्य की वास्तविक कहानी।',
                            beforeImage: draftSiteData.media[0]?.url || '',
                            afterImage: draftSiteData.media[1]?.url || '',
                            permissionConfirmed: false,
                            published: false,
                          };
                          setDraftSiteData({
                            ...draftSiteData,
                            transformations: [item, ...draftSiteData.transformations],
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#103D32]/20 text-xs font-ui cursor-pointer"
                      >
                        + Add Transformation Entry
                      </button>
                    </div>
                    {draftSiteData.transformations.map((tr, idx) => (
                      <div
                        key={tr.id}
                        className="p-4 rounded-xl border bg-[#F9FCFA] space-y-2 mb-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={tr.customerName}
                            onChange={(e) => {
                              const next = [...draftSiteData.transformations];
                              next[idx] = { ...tr, customerName: e.target.value };
                              setDraftSiteData({ ...draftSiteData, transformations: next });
                            }}
                            className="px-3 py-1.5 rounded-lg border bg-white text-sm"
                          />
                          <input
                            type="text"
                            value={tr.timeframe}
                            onChange={(e) => {
                              const next = [...draftSiteData.transformations];
                              next[idx] = { ...tr, timeframe: e.target.value };
                              setDraftSiteData({ ...draftSiteData, transformations: next });
                            }}
                            className="px-3 py-1.5 rounded-lg border bg-white text-sm"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                          <div className="flex flex-wrap items-center gap-4">
                            <label className="flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={tr.permissionConfirmed}
                                onChange={(e) => {
                                  const next = [...draftSiteData.transformations];
                                  next[idx] = { ...tr, permissionConfirmed: e.target.checked };
                                  setDraftSiteData({ ...draftSiteData, transformations: next });
                                }}
                              />
                              Written Customer Permission Confirmed
                            </label>
                            <label className="flex items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={tr.published}
                                onChange={(e) => {
                                  const next = [...draftSiteData.transformations];
                                  next[idx] = { ...tr, published: e.target.checked };
                                  setDraftSiteData({ ...draftSiteData, transformations: next });
                                }}
                              />
                              Published
                            </label>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftSiteData({
                                ...draftSiteData,
                                transformations: draftSiteData.transformations.filter(
                                  (x) => x.id !== tr.id,
                                ),
                              })
                            }
                            className="text-red-700 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'blog' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Wellness Blog Management
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        const post: BlogPost = {
                          id: `blog-${Date.now()}`,
                          slug: `article-${Date.now()}`,
                          titleEn: 'New Wellness Article',
                          titleHi: 'नया वेलनेस लेख',
                          excerptEn: 'Short summary',
                          excerptHi: 'संक्षिप्त सारांश',
                          contentEn: ['Write article paragraph here.'],
                          contentHi: ['यहाँ लेख लिखें।'],
                          category: 'Healthy Habits',
                          coverImage: draftSiteData.media[0]?.url || '',
                          publishedAt: new Date().toISOString().slice(0, 10),
                          readMinutes: 3,
                          featured: false,
                          published: false,
                        };
                        setDraftSiteData({
                          ...draftSiteData,
                          blogPosts: [post, ...draftSiteData.blogPosts],
                        });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#103D32] text-white text-xs font-ui cursor-pointer"
                    >
                      + New Article
                    </button>
                  </div>

                  {draftSiteData.blogPosts.map((post, idx) => (
                    <div
                      key={post.id}
                      className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={post.titleEn}
                          onChange={(e) => {
                            const next = [...draftSiteData.blogPosts];
                            next[idx] = { ...post, titleEn: e.target.value };
                            setDraftSiteData({ ...draftSiteData, blogPosts: next });
                          }}
                          className="px-3 py-2 rounded-lg border bg-white text-sm"
                        />
                        <input
                          type="text"
                          value={post.titleHi}
                          onChange={(e) => {
                            const next = [...draftSiteData.blogPosts];
                            next[idx] = { ...post, titleHi: e.target.value };
                            setDraftSiteData({ ...draftSiteData, blogPosts: next });
                          }}
                          className="px-3 py-2 rounded-lg border bg-white text-sm"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={post.excerptEn}
                        onChange={(e) => {
                          const next = [...draftSiteData.blogPosts];
                          next[idx] = { ...post, excerptEn: e.target.value };
                          setDraftSiteData({ ...draftSiteData, blogPosts: next });
                        }}
                        className="w-full px-3 py-2 rounded-lg border bg-white text-sm"
                      />
                      <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={post.published}
                            onChange={(e) => {
                              const next = [...draftSiteData.blogPosts];
                              next[idx] = { ...post, published: e.target.checked };
                              setDraftSiteData({ ...draftSiteData, blogPosts: next });
                            }}
                          />
                          Published
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSiteData({
                              ...draftSiteData,
                              blogPosts: draftSiteData.blogPosts.filter((b) => b.id !== post.id),
                            })
                          }
                          className="text-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'offers-faqs' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="font-display font-bold text-xl text-[#103D32]">
                        Offers Management
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          const offer: OfferItem = {
                            id: `off-${Date.now()}`,
                            titleEn: 'New Center Offer',
                            titleHi: 'नया केंद्र ऑफर',
                            subtitleEn: 'Offer details',
                            subtitleHi: 'विवरण',
                            priceLabel: '₹899/-',
                            detailsEn: ['Available at Shivpuri Dhala center'],
                            detailsHi: ['शिवपुरी ढाला केंद्र पर उपलब्ध'],
                            published: false,
                          };
                          setDraftSiteData({
                            ...draftSiteData,
                            offers: [offer, ...draftSiteData.offers],
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#103D32] text-white text-xs cursor-pointer"
                      >
                        + Add Offer
                      </button>
                    </div>
                    {draftSiteData.offers.map((off, idx) => (
                      <div
                        key={off.id}
                        className="p-4 rounded-xl border bg-[#F9FCFA] grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3"
                      >
                        <input
                          type="text"
                          value={off.titleEn}
                          onChange={(e) => {
                            const next = [...draftSiteData.offers];
                            next[idx] = { ...off, titleEn: e.target.value };
                            setDraftSiteData({ ...draftSiteData, offers: next });
                          }}
                          className="px-3 py-2 rounded-lg border bg-white text-sm"
                        />
                        <input
                          type="text"
                          value={off.priceLabel}
                          onChange={(e) => {
                            const next = [...draftSiteData.offers];
                            next[idx] = { ...off, priceLabel: e.target.value };
                            setDraftSiteData({ ...draftSiteData, offers: next });
                          }}
                          className="px-3 py-2 rounded-lg border bg-white text-sm"
                        />
                        <div className="sm:col-span-2 flex items-center justify-between text-xs">
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={off.published}
                              onChange={(e) => {
                                const next = [...draftSiteData.offers];
                                next[idx] = { ...off, published: e.target.checked };
                                setDraftSiteData({ ...draftSiteData, offers: next });
                              }}
                            />
                            Published
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftSiteData({
                                ...draftSiteData,
                                offers: draftSiteData.offers.filter((o) => o.id !== off.id),
                              })
                            }
                            className="text-red-700 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="font-display font-bold text-xl text-[#103D32]">
                        Editable FAQs
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          const faq: FaqItem = {
                            id: `faq-${Date.now()}`,
                            questionEn: 'New FAQ Question',
                            questionHi: 'नया प्रश्न',
                            answerEn: 'Answer details',
                            answerHi: 'उत्तर विवरण',
                            category: 'General',
                            published: true,
                          };
                          setDraftSiteData({
                            ...draftSiteData,
                            faqs: [...draftSiteData.faqs, faq],
                          });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#103D32] text-white text-xs cursor-pointer"
                      >
                        + Add FAQ
                      </button>
                    </div>
                    {draftSiteData.faqs.map((faq, idx) => (
                      <div key={faq.id} className="p-4 rounded-xl border bg-[#F9FCFA] space-y-2 mb-3">
                        <input
                          type="text"
                          value={faq.questionEn}
                          onChange={(e) => {
                            const next = [...draftSiteData.faqs];
                            next[idx] = { ...faq, questionEn: e.target.value };
                            setDraftSiteData({ ...draftSiteData, faqs: next });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border bg-white text-sm"
                        />
                        <textarea
                          rows={2}
                          value={faq.answerEn}
                          onChange={(e) => {
                            const next = [...draftSiteData.faqs];
                            next[idx] = { ...faq, answerEn: e.target.value };
                            setDraftSiteData({ ...draftSiteData, faqs: next });
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border bg-white text-sm"
                        />
                        <div className="flex items-center justify-between text-xs pt-1">
                          <label className="flex items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={faq.published}
                              onChange={(e) => {
                                const next = [...draftSiteData.faqs];
                                next[idx] = { ...faq, published: e.target.checked };
                                setDraftSiteData({ ...draftSiteData, faqs: next });
                              }}
                            />
                            Published
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftSiteData({
                                ...draftSiteData,
                                faqs: draftSiteData.faqs.filter((f) => f.id !== faq.id),
                              })
                            }
                            className="text-red-700 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'homepage-settings' && (
                <div className="space-y-5">
                  <h2 className="font-display font-bold text-xl text-[#103D32]">
                    Homepage &amp; Business Settings
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Business Name (EN)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.businessName}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, businessName: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Business Name (Hindi)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.hindiName}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, hindiName: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Morning Session Hours</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.morningHours}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, morningHours: e.target.value },
                          })
                        }
                        placeholder="6:30 AM – 9:00 AM"
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Evening Session Hours</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.eveningHours}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, eveningHours: e.target.value },
                          })
                        }
                        placeholder="4:00 PM – 7:00 PM"
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Primary Phone</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.primaryPhone}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, primaryPhone: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Secondary Phone</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.secondaryPhone}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, secondaryPhone: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        WhatsApp Digits (e.g. 918084630340)
                      </label>
                      <input
                        type="text"
                        value={draftSiteData.settings.whatsappNumber}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, whatsappNumber: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Tagline (English)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.taglineEn}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, taglineEn: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Tagline (Hindi)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.taglineHi}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, taglineHi: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">All Ages Note (EN)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.allAgeNoteEn}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, allAgeNoteEn: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Address (English)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.address}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, address: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Address (Hindi)</label>
                      <input
                        type="text"
                        value={draftSiteData.settings.addressHi}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, addressHi: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        Hero Headline (English)
                      </label>
                      <input
                        type="text"
                        value={draftSiteData.settings.heroHeadlineEn}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, heroHeadlineEn: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        Hero Headline (Hindi)
                      </label>
                      <input
                        type="text"
                        value={draftSiteData.settings.heroHeadlineHi}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, heroHeadlineHi: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        Hero Subtext (English)
                      </label>
                      <textarea
                        rows={2}
                        value={draftSiteData.settings.heroSubtextEn}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, heroSubtextEn: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        Hero Subtext (Hindi)
                      </label>
                      <textarea
                        rows={2}
                        value={draftSiteData.settings.heroSubtextHi}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, heroSubtextHi: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#52665D] mb-1">
                        Logo Image URL
                      </label>
                      <input
                        type="text"
                        value={draftSiteData.settings.logoUrl || ''}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, logoUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#52665D] mb-1">
                        Google Maps Directions URL
                      </label>
                      <input
                        type="url"
                        value={draftSiteData.settings.googleMapsUrl}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, googleMapsUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        Instagram URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={draftSiteData.settings.instagramUrl || ''}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, instagramUrl: e.target.value },
                          })
                        }
                        placeholder="https://instagram.com/..."
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">
                        Facebook URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={draftSiteData.settings.facebookUrl || ''}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, facebookUrl: e.target.value },
                          })
                        }
                        placeholder="https://facebook.com/..."
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#52665D] mb-1">
                        YouTube URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={draftSiteData.settings.youtubeUrl || ''}
                        onChange={(e) =>
                          setDraftSiteData({
                            ...draftSiteData,
                            settings: { ...draftSiteData.settings, youtubeUrl: e.target.value },
                          })
                        }
                        placeholder="https://youtube.com/..."
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'seo' && (() => {
                const currentOrigin =
                  typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
                const previewHost = isTemporaryPreviewHost(currentOrigin);
                const liveIndexable = isEnvironmentIndexable(seoSettings, currentOrigin);
                const resolvedBase = resolveCanonicalBase(seoSettings, currentOrigin);
                const selectedRouteDef =
                  STATIC_PUBLIC_ROUTES.find((r) => r.path === selectedSeoRoute) ||
                  STATIC_PUBLIC_ROUTES[0];
                const currentOverride = seoSettings.pageOverrides[selectedRouteDef.path] || {};
                const validGaId = normalizeGaMeasurementId(seoSettings.gaMeasurementId);
                const publishedPublicImages = draftSiteData.media.filter(
                  (m) => m.visibility !== 'private',
                );

                return (
                  <form onSubmit={handleSaveSeoSettings} className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display font-bold text-xl text-[#103D32]">
                          SEO, Local Search &amp; Google Integration
                        </h2>
                        <p className="text-xs text-[#52665D] mt-0.5">
                          Manage Saharsa local SEO defaults, per-page metadata, XML sitemap, Search Console verification, and privacy-safe GA4 analytics.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href="/sitemap.xml"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>sitemap.xml</span>
                        </a>
                        <a
                          href="/robots.txt"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>robots.txt</span>
                        </a>
                        <button
                          type="submit"
                          disabled={savingSeoSettings}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008C76] hover:bg-[#075B60] disabled:opacity-60 text-white text-xs font-ui font-semibold cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{savingSeoSettings ? 'Saving...' : 'Save SEO & Google Settings'}</span>
                        </button>
                      </div>
                    </div>

                    {!seoSchemaReady && storageBackend === 'supabase' && (
                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                        <p className="font-semibold">
                          SEO Database Table Pending (004_seo_analytics.sql)
                        </p>
                        <p>
                          Run{' '}
                          <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">
                            supabase/migrations/004_seo_analytics.sql
                          </code>{' '}
                          in your Supabase SQL Editor to persist SEO, Search Console, and GA4 settings permanently across restarts.
                        </p>
                      </div>
                    )}

                    {/* Live Indexing & Environment Protection Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1">
                        <p className="font-semibold text-[#103D32]">Search Indexing Status</p>
                        <p
                          className={
                            liveIndexable
                              ? 'text-[#075B60] font-semibold'
                              : 'text-amber-800 font-semibold'
                          }
                        >
                          {liveIndexable
                            ? 'Live Indexing Allowed (index, follow)'
                            : 'Preview Protection Active (noindex, nofollow)'}
                        </p>
                        <p className="text-[#52665D]">
                          {previewHost && seoSettings.disallowPreviewHosts
                            ? 'Current temporary preview host is automatically excluded from Google indexing.'
                            : !seoSettings.indexingEnabled
                              ? 'Enable "Allow Search Engine Indexing" below after pointing your custom domain.'
                              : 'Public pages allow crawler indexing; /admin stays strictly noindex.'}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1">
                        <p className="font-semibold text-[#103D32]">Google Analytics 4 (GA4)</p>
                        <p
                          className={
                            seoSettings.gaEnabled && validGaId
                              ? 'text-[#075B60] font-semibold'
                              : 'text-[#52665D] font-semibold'
                          }
                        >
                          {seoSettings.gaEnabled && validGaId
                            ? `Active (${validGaId})`
                            : 'Disabled / Not Configured'}
                        </p>
                        <p className="text-[#52665D]">
                          {seoSettings.gaConsentRequired
                            ? 'Privacy consent banner enabled before tracking fires.'
                            : 'Consent banner optional mode.'}{' '}
                          Zero PII sent; /admin excluded.
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-1">
                        <p className="font-semibold text-[#103D32]">Google Search Console</p>
                        <p
                          className={
                            seoSettings.gscVerificationCode
                              ? 'text-[#075B60] font-semibold'
                              : 'text-[#52665D] font-semibold'
                          }
                        >
                          {seoSettings.gscVerificationCode
                            ? 'Verification Meta Tag Ready'
                            : 'Verification Code Not Entered'}
                        </p>
                        <p className="text-[#52665D]">
                          {seoSettings.gscVerificationCode
                            ? 'Tag is embedded on public HTML. Click Verify inside Google Search Console after deploying your custom domain.'
                            : 'Add your HTML meta tag code from Google Search Console below.'}
                        </p>
                      </div>
                    </div>

                    {/* Domain & Indexing Controls */}
                    <div className="p-5 rounded-2xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-4">
                      <h3 className="font-display font-bold text-base text-[#103D32] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#008C76]" />
                        <span>Domain, Canonical URL &amp; Indexing Protection</span>
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            Canonical Production Domain (HTTPS Origin)
                          </label>
                          <input
                            type="url"
                            value={seoSettings.canonicalDomain}
                            onChange={(e) =>
                              setSeoSettings({ ...seoSettings, canonicalDomain: e.target.value })
                            }
                            placeholder="https://bhawnawellness.in"
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                          <p className="text-[11px] text-[#52665D] mt-1">
                            Effective canonical base:{' '}
                            <span className="font-mono text-[#103D32]">{resolvedBase}</span>
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-1">
                          <label className="flex items-start gap-2.5 text-xs text-[#172B25] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={seoSettings.indexingEnabled}
                              onChange={(e) =>
                                setSeoSettings({
                                  ...seoSettings,
                                  indexingEnabled: e.target.checked,
                                })
                              }
                              className="mt-0.5"
                            />
                            <span>
                              <strong className="text-[#103D32]">
                                Allow Search Engine Indexing (Production Launch)
                              </strong>
                              <span className="block text-[#52665D]">
                                Keep unchecked on staging/preview links; enable once custom domain is live.
                              </span>
                            </span>
                          </label>

                          <label className="flex items-start gap-2.5 text-xs text-[#172B25] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={seoSettings.disallowPreviewHosts}
                              onChange={(e) =>
                                setSeoSettings({
                                  ...seoSettings,
                                  disallowPreviewHosts: e.target.checked,
                                })
                              }
                              className="mt-0.5"
                            />
                            <span>
                              <strong className="text-[#103D32]">
                                Automatically Block Temporary Preview Hosts (.run.app / localhost)
                              </strong>
                              <span className="block text-[#52665D]">
                                Recommended: guarantees temporary preview URLs never get indexed in Google even after production launch.
                              </span>
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Google Analytics 4 & Search Console */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-4">
                        <h3 className="font-display font-bold text-base text-[#103D32] flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-[#008C76]" />
                          <span>Google Analytics 4 (GA4)</span>
                        </h3>

                        <label className="flex items-center gap-2 text-xs font-medium text-[#103D32] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={seoSettings.gaEnabled}
                            onChange={(e) =>
                              setSeoSettings({ ...seoSettings, gaEnabled: e.target.checked })
                            }
                          />
                          <span>Enable GA4 Event &amp; Page View Tracking</span>
                        </label>

                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            GA4 Measurement ID (G-XXXXXXXXXX)
                          </label>
                          <input
                            type="text"
                            value={seoSettings.gaMeasurementId}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                gaMeasurementId: e.target.value.toUpperCase(),
                              })
                            }
                            placeholder="G-XXXXXXXXXX"
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm font-mono"
                          />
                        </div>

                        <label className="flex items-start gap-2 text-xs text-[#172B25] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={seoSettings.gaConsentRequired}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                gaConsentRequired: e.target.checked,
                              })
                            }
                            className="mt-0.5"
                          />
                          <span>
                            Require visitor privacy consent before loading GA4 (Recommended). Tracks page views, bookings, enquiries, WhatsApp, phone, directions, service, and program views with zero personal details.
                          </span>
                        </label>
                      </div>

                      <div className="p-5 rounded-2xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-4">
                        <h3 className="font-display font-bold text-base text-[#103D32] flex items-center gap-2">
                          <Search className="w-4 h-4 text-[#008C76]" />
                          <span>Google Search Console Verification</span>
                        </h3>

                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            HTML Meta Verification Token (or paste full Google &lt;meta&gt; tag)
                          </label>
                          <input
                            type="text"
                            value={seoSettings.gscVerificationCode}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                gscVerificationCode: e.target.value,
                              })
                            }
                            placeholder="Paste token or full <meta name='google-site-verification' ...>"
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm font-mono"
                          />
                        </div>

                        <div className="p-3 rounded-xl bg-white border border-[#103D32]/10 text-xs text-[#52665D] space-y-1">
                          <p className="font-semibold text-[#103D32]">Setup Checklist:</p>
                          <p>1. Point your custom domain and save Canonical Domain above.</p>
                          <p>2. Paste your Search Console verification token and click Save.</p>
                          <p>3. Click Verify in Google Search Console, then submit /sitemap.xml.</p>
                        </div>
                      </div>
                    </div>

                    {/* Global Bilingual SEO & Social Preview */}
                    <div className="p-5 rounded-2xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-4">
                      <h3 className="font-display font-bold text-base text-[#103D32]">
                        Homepage &amp; Default Bilingual Metadata + Social Sharing
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <div className="flex justify-between text-xs text-[#52665D] mb-1">
                            <span>Default Title (English)</span>
                            <span className="tabular-nums">
                              {seoSettings.defaultTitleEn.length}/60
                            </span>
                          </div>
                          <input
                            type="text"
                            maxLength={120}
                            value={seoSettings.defaultTitleEn}
                            onChange={(e) =>
                              setSeoSettings({ ...seoSettings, defaultTitleEn: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-[#52665D] mb-1">
                            <span>Default Title (हिंदी)</span>
                            <span className="tabular-nums">
                              {seoSettings.defaultTitleHi.length}/60
                            </span>
                          </div>
                          <input
                            type="text"
                            maxLength={120}
                            value={seoSettings.defaultTitleHi}
                            onChange={(e) =>
                              setSeoSettings({ ...seoSettings, defaultTitleHi: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-[#52665D] mb-1">
                            <span>Default Meta Description (English)</span>
                            <span className="tabular-nums">
                              {seoSettings.defaultDescriptionEn.length}/160
                            </span>
                          </div>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={seoSettings.defaultDescriptionEn}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                defaultDescriptionEn: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-[#52665D] mb-1">
                            <span>Default Meta Description (हिंदी)</span>
                            <span className="tabular-nums">
                              {seoSettings.defaultDescriptionHi.length}/160
                            </span>
                          </div>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={seoSettings.defaultDescriptionHi}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                defaultDescriptionHi: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            Social Sharing Image (Open Graph / Twitter Card)
                          </label>
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={seoSettings.socialImage}
                              onChange={(e) =>
                                setSeoSettings({ ...seoSettings, socialImage: e.target.value })
                              }
                              placeholder="/assets/aistudio/265_c54d3a65.jpeg"
                              className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                            />
                            {publishedPublicImages.length > 0 && (
                              <select
                                value=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    setSeoSettings({ ...seoSettings, socialImage: e.target.value });
                                  }
                                }}
                                className="w-full px-3 py-1.5 rounded-lg border border-[#103D32]/15 bg-white text-xs text-[#52665D]"
                              >
                                <option value="">Choose from Media Library...</option>
                                {publishedPublicImages.map((m) => (
                                  <option key={m.id} value={m.url}>
                                    {m.category} — {m.captionEn || m.placement || m.url}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>

                        {/* Live Google Search Snippet Preview */}
                        <div className="p-4 rounded-xl bg-white border border-[#103D32]/15 space-y-1">
                          <p className="text-[11px] font-ui font-semibold text-[#075B60] uppercase tracking-wider">
                            Google Search Snippet Preview
                          </p>
                          <p className="text-xs text-[#52665D] truncate">{resolvedBase}/</p>
                          <p className="text-base font-semibold text-[#1a0dab] leading-snug line-clamp-1">
                            {seoSettings.defaultTitleEn}
                          </p>
                          <p className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">
                            {seoSettings.defaultDescriptionEn}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Per-Page SEO Overrides */}
                    <div className="p-5 rounded-2xl border border-[#103D32]/15 bg-[#F9FCFA] space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-display font-bold text-base text-[#103D32]">
                            Per-Page SEO Overrides
                          </h3>
                          <p className="text-xs text-[#52665D]">
                            Customize English/Hindi SEO titles, meta descriptions, or noindex status for individual public pages. Individual service, product, and blog pages auto-generate dynamic SEO from their content.
                          </p>
                        </div>
                        <select
                          value={selectedRouteDef.path}
                          onChange={(e) => setSelectedSeoRoute(e.target.value)}
                          className="px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm font-medium text-[#103D32]"
                        >
                          {STATIC_PUBLIC_ROUTES.map((r) => (
                            <option key={r.path} value={r.path}>
                              {r.labelEn} ({r.path})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            Page Title Override (English)
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={currentOverride.titleEn || ''}
                            placeholder={selectedRouteDef.titleEn}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                pageOverrides: {
                                  ...seoSettings.pageOverrides,
                                  [selectedRouteDef.path]: {
                                    ...currentOverride,
                                    titleEn: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            Page Title Override (हिंदी)
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={currentOverride.titleHi || ''}
                            placeholder={selectedRouteDef.titleHi}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                pageOverrides: {
                                  ...seoSettings.pageOverrides,
                                  [selectedRouteDef.path]: {
                                    ...currentOverride,
                                    titleHi: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            Meta Description Override (English)
                          </label>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={currentOverride.descriptionEn || ''}
                            placeholder={selectedRouteDef.descriptionEn}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                pageOverrides: {
                                  ...seoSettings.pageOverrides,
                                  [selectedRouteDef.path]: {
                                    ...currentOverride,
                                    descriptionEn: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#52665D] mb-1">
                            Meta Description Override (हिंदी)
                          </label>
                          <textarea
                            rows={2}
                            maxLength={320}
                            value={currentOverride.descriptionHi || ''}
                            placeholder={selectedRouteDef.descriptionHi}
                            onChange={(e) =>
                              setSeoSettings({
                                ...seoSettings,
                                pageOverrides: {
                                  ...seoSettings.pageOverrides,
                                  [selectedRouteDef.path]: {
                                    ...currentOverride,
                                    descriptionHi: e.target.value,
                                  },
                                },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[#103D32]/20 bg-white text-sm"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2 text-xs text-[#172B25] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(currentOverride.noindex)}
                          onChange={(e) =>
                            setSeoSettings({
                              ...seoSettings,
                              pageOverrides: {
                                ...seoSettings.pageOverrides,
                                [selectedRouteDef.path]: {
                                  ...currentOverride,
                                  noindex: e.target.checked,
                                },
                              },
                            })
                          }
                        />
                        <span>
                          Exclude <strong>{selectedRouteDef.path}</strong> from search indexing &amp; XML sitemap (noindex)
                        </span>
                      </label>
                    </div>
                  </form>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Bilingual WhatsApp Message Composer Modal */}
      {waComposer && draftSiteData && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="WhatsApp Message Composer"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="max-w-lg w-full bg-white rounded-2xl border border-[#103D32]/15 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#103D32] text-white flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-base">
                  WhatsApp Message Composer
                </h3>
                <p className="text-xs text-[#B4DB65]">
                  {waComposer.mode === 'appointment'
                    ? `${waComposer.appointment.fullName} (+91 ${waComposer.appointment.mobileNumber})`
                    : `${waComposer.enquiry.name} (+91 ${waComposer.enquiry.phone})`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWaComposer(null)}
                aria-label="Close WhatsApp composer"
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Language & Template Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {waComposer.mode === 'appointment'
                    ? (
                        [
                          { id: 'confirmation', label: 'Confirmation' },
                          { id: 'reschedule', label: 'Reschedule' },
                          { id: 'followup', label: 'Follow-Up' },
                        ] as const
                      ).map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            const nextMsg = generateAppointmentWhatsAppTemplate(
                              waComposer.appointment,
                              tpl.id,
                              waComposer.lang,
                              draftSiteData.settings,
                            );
                            setWaComposer({
                              ...waComposer,
                              template: tpl.id,
                              message: nextMsg,
                            });
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-ui font-medium cursor-pointer ${
                            waComposer.template === tpl.id
                              ? 'bg-[#103D32] text-white'
                              : 'bg-[#F0F8F3] text-[#103D32] hover:bg-[#E1F3E9]'
                          }`}
                        >
                          {tpl.label}
                        </button>
                      ))
                    : (
                        [
                          { id: 'reply', label: 'Enquiry Reply' },
                          { id: 'consultation_invite', label: 'Consultation Invite' },
                        ] as const
                      ).map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            const nextMsg = generateEnquiryWhatsAppTemplate(
                              waComposer.enquiry,
                              tpl.id,
                              waComposer.lang,
                              draftSiteData.settings,
                            );
                            setWaComposer({
                              ...waComposer,
                              template: tpl.id,
                              message: nextMsg,
                            });
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-ui font-medium cursor-pointer ${
                            waComposer.template === tpl.id
                              ? 'bg-[#103D32] text-white'
                              : 'bg-[#F0F8F3] text-[#103D32] hover:bg-[#E1F3E9]'
                          }`}
                        >
                          {tpl.label}
                        </button>
                      ))}
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-[#103D32]/15 p-0.5 bg-[#F9FCFA]">
                  {(['en', 'hi'] as const).map((lng) => (
                    <button
                      key={lng}
                      type="button"
                      onClick={() => {
                        const nextMsg =
                          waComposer.mode === 'appointment'
                            ? generateAppointmentWhatsAppTemplate(
                                waComposer.appointment,
                                waComposer.template,
                                lng,
                                draftSiteData.settings,
                              )
                            : generateEnquiryWhatsAppTemplate(
                                waComposer.enquiry,
                                waComposer.template,
                                lng,
                                draftSiteData.settings,
                              );
                        setWaComposer({
                          ...waComposer,
                          lang: lng,
                          message: nextMsg,
                        });
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-ui font-semibold cursor-pointer ${
                        waComposer.lang === lng
                          ? 'bg-[#008C76] text-white'
                          : 'text-[#52665D] hover:text-[#103D32]'
                      }`}
                    >
                      {lng === 'en' ? 'English' : 'हिंदी'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-ui font-medium text-[#52665D] mb-1">
                  Editable WhatsApp Message
                </label>
                <textarea
                  rows={7}
                  value={waComposer.message}
                  onChange={(e) =>
                    setWaComposer({ ...waComposer, message: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#103D32]/20 bg-[#F9FCFA] text-sm leading-relaxed focus:outline-2 focus:outline-[#008C76]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(waComposer.message);
                      setWaCopied(true);
                      setTimeout(() => setWaCopied(false), 2000);
                    } catch {
                      // ignore clipboard blocked
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#103D32] hover:bg-[#F0F8F3] cursor-pointer"
                >
                  {waCopied ? (
                    <Check className="w-3.5 h-3.5 text-[#008C76]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{waCopied ? 'Copied' : 'Copy Message'}</span>
                </button>

                <a
                  href={buildWhatsAppUrl(
                    waComposer.message,
                    `91${
                      waComposer.mode === 'appointment'
                        ? waComposer.appointment.mobileNumber
                        : waComposer.enquiry.phone
                    }`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#103D32] text-xs font-ui font-bold"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#103D32]" />
                  <span>Open in WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog (in-page modal, never window.confirm) */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="max-w-sm w-full bg-white rounded-2xl border border-[#103D32]/15 shadow-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-lg text-[#103D32]">
              Confirm Deletion
            </h3>
            <p className="text-sm text-[#52665D]">
              Are you sure you want to permanently delete this{' '}
              {pendingDelete.type === 'appointment' ? 'appointment' : 'enquiry'} for{' '}
              <strong className="text-[#103D32]">{pendingDelete.label}</strong>?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#172B25] hover:bg-[#F0F8F3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmPendingDelete()}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-ui font-semibold cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
