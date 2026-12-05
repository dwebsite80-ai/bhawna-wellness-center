import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Save,
  Settings,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useWellness } from '../context/WellnessContext';
import { SeoHead } from '../components/SeoHead';
import { SafeImage } from '../components/SafeImage';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import type {
  AppointmentRecord,
  AppointmentStatus,
  BlogPost,
  ContactEnquiry,
  FaqItem,
  MediaAsset,
  NutritionProduct,
  OfferItem,
  ReviewItem,
  ServiceItem,
  SiteData,
  TransformationItem,
} from '../types/wellness';

type AdminTab =
  | 'overview'
  | 'appointments'
  | 'enquiries'
  | 'services'
  | 'products'
  | 'media'
  | 'reviews'
  | 'blog'
  | 'offers-faqs'
  | 'homepage-settings';

export function AdminDashboardPage() {
  const { refreshSiteData } = useWellness();

  // Bearer token held strictly in memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<'loading' | 'setup_required' | 'login_required'>(
    'loading',
  );
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [draftSiteData, setDraftSiteData] = useState<SiteData | null>(null);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [storageNote, setStorageNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState('');
  const [apptFilter, setApptFilter] = useState<string>('All');
  const [apptSearch, setApptSearch] = useState<string>('');

  // Media upload state
  const [uploading, setUploading] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaCategory, setNewMediaCategory] =
    useState<MediaAsset['category']>('Wellness Center');
  const [newMediaPlacement, setNewMediaPlacement] = useState('Gallery');
  const [newMediaCaptionEn, setNewMediaCaptionEn] = useState('');
  const [newMediaAlt, setNewMediaAlt] = useState('');
  const [aiSuggestNote, setAiSuggestNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = await res.json();
      setAuthStatus(data.configured ? 'login_required' : 'setup_required');
    } catch {
      setAuthError('Unable to reach server authentication endpoint.');
      setAuthStatus('login_required');
    }
  }, []);

  useEffect(() => {
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const loadAdminOverview = useCallback(async (authToken: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      setToken('');
      setAuthStatus('login_required');
      return;
    }
    if (!res.ok) throw new Error('Failed to load admin data');
    const data = await res.json();
    setDraftSiteData(data.siteData);
    setAppointments(data.appointments || []);
    setEnquiries(data.enquiries || []);
    setStorageNote(data.storageNote || '');
  }, []);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setToken(data.token);
      await loadAdminOverview(data.token);
    } catch {
      setAuthError('Failed to connect to setup endpoint.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid passcode.');
        return;
      }
      setPasscodeInput('');
      setToken(data.token);
      await loadAdminOverview(data.token);
    } catch {
      setAuthError('Failed to reach login endpoint.');
    }
  };

  const saveSiteData = async (nextData: SiteData, message = 'Changes saved and published.') => {
    if (!token) return;
    setSaving(true);
    setSaveBanner('');
    try {
      const res = await fetch('/api/admin/site-data', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextData),
      });
      if (!res.ok) {
        const err = await res.json();
        setSaveBanner(err.error || 'Failed to save changes.');
        return;
      }
      setDraftSiteData(nextData);
      await refreshSiteData();
      setSaveBanner(message);
      setTimeout(() => setSaveBanner(''), 3500);
    } finally {
      setSaving(false);
    }
  };

  const updateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    if (!token) return;
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setAppointments((prev) => prev.map((a) => (a.id === id ? data.appointment : a)));
    }
  };

  const deleteAppointment = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const toggleEnquiryResolved = async (id: string, resolved: boolean) => {
    if (!token) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ resolved }),
    });
    if (res.ok) {
      const data = await res.json();
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
    }
  };

  const handleImageFileUpload = async (file: File) => {
    if (!token) return;
    setUploading(true);
    setAiSuggestNote('');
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
        body: JSON.stringify({ filename: file.name.replace(/\.[^/.]+$/, ''), dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveBanner(data.error || 'Upload failed.');
        return;
      }
      setNewMediaUrl(data.url);
    } finally {
      setUploading(false);
    }
  };

  const handleAiPlacementSuggestion = async () => {
    if (!token || !newMediaUrl) return;
    setAiLoading(true);
    setAiSuggestNote('');
    try {
      const res = await fetch('/api/admin/suggest-placement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ imageUrl: newMediaUrl, notes: newMediaCaptionEn }),
      });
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

  if (!token) {
    return (
      <>
        <SeoHead
          title="Admin Portal – Bhawna Wellness Center"
          description="Secure management portal for Bhawna Wellness Center."
        />
        <div className="min-h-[75vh] bg-[#F0F8F3] flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#103D32]/15 shadow-lg p-8 space-y-6">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl bg-[#103D32] text-[#B4DB65] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </span>
              <div>
                <h1 className="font-display font-bold text-xl text-[#103D32]">
                  {authStatus === 'setup_required'
                    ? 'First-Run Admin Setup'
                    : 'Bhawna Wellness Admin'}
                </h1>
                <p className="text-xs text-[#52665D]">
                  {authStatus === 'setup_required'
                    ? 'Create your owner passcode (hashed on server via scrypt).'
                    : 'Enter your administrator passcode to continue.'}
                </p>
              </div>
            </div>

            {authStatus === 'loading' ? (
              <p className="text-sm text-[#52665D]">Checking admin authentication status...</p>
            ) : authStatus === 'setup_required' ? (
              <form onSubmit={handleSetup} className="space-y-4">
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1">
                    New Admin Passcode (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1">
                    Confirm Passcode
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm"
                  />
                </div>
                {authError && <p className="text-xs text-red-700">{authError}</p>}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-sm cursor-pointer"
                >
                  Claim Admin Access
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-ui font-medium text-[#52665D] mb-1">
                    Admin Passcode
                  </label>
                  <input
                    type="password"
                    required
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#103D32]/20 text-sm"
                  />
                </div>
                {authError && <p className="text-xs text-red-700">{authError}</p>}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#103D32] hover:bg-[#075B60] text-white btn-type text-sm cursor-pointer"
                >
                  Sign In to Dashboard
                </button>
              </form>
            )}
          </div>
        </div>
      </>
    );
  }

  if (!draftSiteData) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#52665D]">
        Loading admin workspace...
      </div>
    );
  }

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'enquiries', label: 'Enquiries', icon: MessageCircle },
    { id: 'services', label: 'Services', icon: Sparkles },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'media', label: 'Media & Gallery', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews & Journeys', icon: Users },
    { id: 'blog', label: 'Wellness Blog', icon: FileText },
    { id: 'offers-faqs', label: 'Offers & FAQs', icon: Tag },
    { id: 'homepage-settings', label: 'Homepage & Settings', icon: Settings },
  ];

  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;

  return (
    <>
      <SeoHead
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
            <div className="flex items-center gap-3">
              {saveBanner && (
                <span className="inline-flex items-center gap-1.5 text-xs font-ui font-medium text-[#075B60] bg-[#F0F8F3] px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {saveBanner}
                </span>
              )}
              <button
                type="button"
                onClick={() => void saveSiteData(draftSiteData)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#008C76] hover:bg-[#075B60] text-white btn-type text-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Publish All Changes'}</span>
              </button>
              <button
                type="button"
                onClick={() => setToken('')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#103D32]/20 text-xs font-ui font-medium text-[#172B25] hover:bg-[#F0F8F3] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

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
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-ui font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#103D32] text-white'
                        : 'text-[#172B25] hover:bg-[#F0F8F3]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </aside>

            {/* Main Panel */}
            <div className="lg:col-span-9 bg-white rounded-2xl border border-[#103D32]/10 p-6 space-y-6">
              {activeTab === 'overview' && (
                <div className="space-y-6">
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
              )}

              {activeTab === 'appointments' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-xl text-[#103D32]">
                      Appointment Management
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="search"
                        value={apptSearch}
                        onChange={(e) => setApptSearch(e.target.value)}
                        placeholder="Search name, phone..."
                        className="px-3 py-1.5 rounded-lg border border-[#103D32]/15 text-sm"
                      />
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
                    </div>
                  </div>

                  {filteredAppointments.length === 0 ? (
                    <p className="text-sm text-[#52665D] py-8 text-center">
                      No consultation requests recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {filteredAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#52665D]">
                              <span className="font-bold text-[#103D32] text-sm">
                                {apt.fullName}
                              </span>
                              <span>·</span>
                              <span className="tabular-nums">+91 {apt.mobileNumber}</span>
                              <span>·</span>
                              <span className="font-semibold text-[#075B60]">{apt.status}</span>
                            </div>
                            <p className="text-xs text-[#172B25]">
                              {apt.service} · {apt.preferredDate} · {apt.preferredTime}
                            </p>
                            {apt.message && (
                              <p className="text-xs text-[#52665D]">{apt.message}</p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={apt.status}
                              onChange={(e) =>
                                void updateAppointmentStatus(
                                  apt.id,
                                  e.target.value as AppointmentStatus,
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-[#103D32]/20 bg-white text-xs"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Rescheduled">Rescheduled</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>

                            <a
                              href={buildWhatsAppUrl(
                                `Hello ${apt.fullName}, this is Bhawna Wellness Center (Saharsa) regarding your consultation for ${apt.service} on ${apt.preferredDate}.`,
                                `91${apt.mobileNumber}`,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-[#25D366] text-[#103D32] font-ui font-semibold text-xs"
                            >
                              WhatsApp
                            </a>

                            <button
                              type="button"
                              onClick={() => void deleteAppointment(apt.id)}
                              aria-label="Delete appointment"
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

              {activeTab === 'enquiries' && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-xl text-[#103D32]">
                    Contact Enquiries
                  </h2>
                  {enquiries.length === 0 ? (
                    <p className="text-sm text-[#52665D] py-8 text-center">
                      No contact enquiries yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {enquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="p-4 rounded-xl border border-[#103D32]/15 bg-[#F9FCFA] flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-[#103D32]">
                              {enq.name} · +91 {enq.phone}
                            </p>
                            <p className="text-xs font-medium text-[#075B60]">{enq.subject}</p>
                            <p className="text-xs text-[#52665D]">{enq.message}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void toggleEnquiryResolved(enq.id, !enq.resolved)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium cursor-pointer ${
                              enq.resolved
                                ? 'bg-[#F0F8F3] text-[#075B60]'
                                : 'bg-[#103D32] text-white'
                            }`}
                          >
                            {enq.resolved ? 'Resolved' : 'Mark Resolved'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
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
                              captionEn: newMediaCaptionEn || 'Center Photo',
                              captionHi: newMediaCaptionEn || 'केंद्र फोटो',
                              altText: newMediaAlt || 'Bhawna Wellness Center Saharsa photo',
                              category: newMediaCategory,
                              placement: newMediaPlacement,
                              aspectRatio: '4:3',
                              published: true,
                              order: draftSiteData.media.length + 1,
                            };
                            setDraftSiteData({
                              ...draftSiteData,
                              media: [...draftSiteData.media, asset],
                            });
                            setNewMediaUrl('');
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
                            onClick={() =>
                              setDraftSiteData({
                                ...draftSiteData,
                                media: draftSiteData.media.filter((x) => x.id !== m.id),
                              })
                            }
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
                        <div className="flex items-center gap-4 text-xs">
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
                        <div className="sm:col-span-2 flex justify-between text-xs">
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
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'homepage-settings' && (
                <div className="space-y-4">
                  <h2 className="font-display font-bold text-xl text-[#103D32]">
                    Homepage &amp; Business Settings
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#52665D] mb-1">Business Name</label>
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
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#52665D] mb-1">Address</label>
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
                    <div className="sm:col-span-2">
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
                        Google Maps Profile URL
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
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
