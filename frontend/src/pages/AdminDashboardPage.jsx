import {
  CalendarCheck,
  Check,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  Scissors,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandCrest from '../components/common/BrandCrest';
import { BRAND } from '../config/brand';
import { adminApi } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'services', label: 'Services & Prices', icon: Scissors },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
];

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentIsoWeekString() {
  const now = new Date();
  const tmp = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getCurrentMonthString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function formatTime12Hour(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return '';
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  if (Number.isNaN(hours)) return timeStr;
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${period}`;
}

const STATUS_BADGE = {
  pending: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  confirmed: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
  completed: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  rejected: 'bg-red-500/15 text-red-300 border-red-500/30',
  cancelled: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  unread: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  read: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  replied: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState('');

  const [overview, setOverview] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [appointmentFilter, setAppointmentFilter] = useState('');
  const [services, setServices] = useState([]);
  const [gallery, setGallery] = useState([]);

  // Appointment Reports state
  const [reportPeriod, setReportPeriod] = useState('daily');
  const [reportDate, setReportDate] = useState(getTodayDateString);
  const [reportWeek, setReportWeek] = useState(getCurrentIsoWeekString);
  const [reportMonth, setReportMonth] = useState(getCurrentMonthString);
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Quick Price / Add Forms
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '60',
    duration_minutes: '45',
    category: 'Haircut',
  });
  const [newServiceImage, setNewServiceImage] = useState(null);
  const [newServicePreview, setNewServicePreview] = useState('');
  const [creatingService, setCreatingService] = useState(false);
  const [serviceFormError, setServiceFormError] = useState('');
  const [uploadingServiceId, setUploadingServiceId] = useState(null);
  const [servicePreviewDrafts, setServicePreviewDrafts] = useState({});
  const newServiceFileRef = useRef(null);
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Salon Interior',
    caption: '',
    image_url: '/images/gallery/maraas-1.jpg',
  });
  const [priceDrafts, setPriceDrafts] = useState({});

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAllData = useCallback(async () => {
    try {
      const [ovRes, aptRes, svcRes, galRes] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getAppointments(appointmentFilter),
        adminApi.getServices(),
        adminApi.getGallery(),
      ]);

      setOverview(ovRes.data);
      setAppointments(aptRes.data?.data || []);

      const svcList = svcRes.data?.data || [];
      setServices(svcList);
      const drafts = {};
      svcList.forEach((s) => {
        drafts[s.id] = String(s.price);
      });
      setPriceDrafts(drafts);

      setGallery(galRes.data?.data || []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login', { replace: true });
      }
    }
  }, [appointmentFilter, navigate]);

  const loadReportData = useCallback(async () => {
    setReportLoading(true);
    setReportError('');
    try {
      const params = { period: reportPeriod };
      if (reportPeriod === 'daily') params.date = reportDate;
      if (reportPeriod === 'weekly') params.week = reportWeek;
      if (reportPeriod === 'monthly') params.month = reportMonth;

      const res = await adminApi.getAppointmentReports(params);
      setReportData(res.data?.data || null);
    } catch (err) {
      setReportError(err.response?.data?.message || 'Failed to load appointment report.');
    } finally {
      setReportLoading(false);
    }
  }, [reportPeriod, reportDate, reportWeek, reportMonth]);

  useEffect(() => {
    if (!authChecking && activeTab === 'reports') {
      loadReportData();
    }
  }, [authChecking, activeTab, loadReportData]);

  const handleDownloadReportPdf = async () => {
    setDownloadingPdf(true);
    setReportError('');
    try {
      const params = { period: reportPeriod };
      if (reportPeriod === 'daily') params.date = reportDate;
      if (reportPeriod === 'weekly') params.week = reportWeek;
      if (reportPeriod === 'monthly') params.month = reportMonth;

      const res = await adminApi.downloadAppointmentReportPdf(params);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const suffix =
        reportPeriod === 'daily'
          ? `daily-${reportDate}`
          : reportPeriod === 'weekly'
            ? `weekly-${reportWeek}`
            : `monthly-${reportMonth}`;
      link.download = `maraas-appointments-${suffix}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      notify('Appointment report PDF downloaded.');
    } catch (err) {
      setReportError(err.response?.data?.message || 'Failed to download PDF report.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const verifyAuth = async () => {
      const token = localStorage.getItem('refinery_admin_token');
      if (!token) {
        navigate('/admin/login', { replace: true });
        return;
      }
      try {
        const res = await adminApi.me();
        if (!mounted) return;
        setAdminUser(res.data.user);
        setAuthChecking(false);
        await loadAllData();
      } catch {
        localStorage.removeItem('refinery_admin_token');
        localStorage.removeItem('refinery_admin_user');
        navigate('/admin/login', { replace: true });
      }
    };
    verifyAuth();
    return () => {
      mounted = false;
    };
  }, [navigate, loadAllData]);

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('refinery_admin_token');
    localStorage.removeItem('refinery_admin_user');
    navigate('/admin/login', { replace: true });
  };

  const handleAppointmentStatus = async (id, status) => {
    await adminApi.updateAppointmentStatus(id, status);
    notify(`Appointment marked as ${status}.`);
    await loadAllData();
  };

  const handleToggleAutoApprove = async () => {
    const nextValue = !(overview?.stats?.auto_approve_bookings ?? true);
    const res = await adminApi.updateSettings({ auto_approve_bookings: nextValue });
    notify(res.data?.message || `Auto-approve ${nextValue ? 'enabled' : 'disabled'}.`);
    await loadAllData();
  };

  const handleApproveAllPending = async () => {
    const res = await adminApi.approvePendingAppointments();
    notify(res.data?.message || 'Pending appointments approved.');
    await loadAllData();
  };

  const handleDeleteAppointment = async (id) => {
    await adminApi.deleteAppointment(id);
    notify('Appointment deleted.');
    await loadAllData();
  };

  const handleSaveServicePrice = async (service) => {
    const nextPrice = Number(priceDrafts[service.id]);
    if (Number.isNaN(nextPrice) || nextPrice <= 0) return;
    await adminApi.updateService(service.id, { price: nextPrice });
    notify(`Updated price for ${service.name} to ₹${nextPrice}.`);
    await loadAllData();
  };

  const handleToggleServiceActive = async (service) => {
    await adminApi.updateService(service.id, { is_active: !service.is_active });
    notify(`${service.name} ${!service.is_active ? 'activated' : 'paused'}.`);
    await loadAllData();
  };

  useEffect(() => {
    return () => {
      if (newServicePreview) {
        URL.revokeObjectURL(newServicePreview);
      }
    };
  }, [newServicePreview]);

  const handleSelectNewServiceImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setServiceFormError('Please select a valid image file (JPG, PNG, WEBP, or AVIF).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setServiceFormError('Image size must be 5 MB or less.');
      return;
    }
    setServiceFormError('');
    if (newServicePreview) {
      URL.revokeObjectURL(newServicePreview);
    }
    setNewServiceImage(file);
    setNewServicePreview(URL.createObjectURL(file));
  };

  const handleClearNewServiceImage = () => {
    if (newServicePreview) {
      URL.revokeObjectURL(newServicePreview);
    }
    setNewServiceImage(null);
    setNewServicePreview('');
    if (newServiceFileRef.current) {
      newServiceFileRef.current.value = '';
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!newService.name.trim() || !newService.description.trim()) return;
    if (!newServiceImage) {
      setServiceFormError('Please upload a service image from your device.');
      return;
    }

    setServiceFormError('');
    setCreatingService(true);
    try {
      const formData = new FormData();
      formData.append('name', newService.name.trim());
      formData.append('description', newService.description.trim());
      formData.append('price', String(Number(newService.price)));
      formData.append('duration_minutes', String(Number(newService.duration_minutes)));
      formData.append('category', newService.category.trim() || 'Grooming');
      formData.append('image', newServiceImage);

      await adminApi.createService(formData);
      setNewService({
        name: '',
        description: '',
        price: '60',
        duration_minutes: '45',
        category: 'Haircut',
      });
      handleClearNewServiceImage();
      notify('New service created.');
      await loadAllData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to create service. Please try again.';
      setServiceFormError(msg);
    } finally {
      setCreatingService(false);
    }
  };

  const handleUpdateServiceImage = async (service, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify('Image size must be 5 MB or less.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setServicePreviewDrafts((prev) => ({ ...prev, [service.id]: previewUrl }));
    setUploadingServiceId(service.id);

    try {
      const formData = new FormData();
      formData.append('image', file);
      await adminApi.updateService(service.id, formData);
      notify(`Updated image for ${service.name}.`);
      await loadAllData();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Failed to upload image.';
      notify(msg);
    } finally {
      setUploadingServiceId(null);
      setServicePreviewDrafts((prev) => {
        const next = { ...prev };
        delete next[service.id];
        return next;
      });
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleDeleteService = async (id) => {
    await adminApi.deleteService(id);
    notify('Service removed.');
    await loadAllData();
  };

  const handleCreateGallery = async (e) => {
    e.preventDefault();
    if (!newGallery.title.trim()) return;
    await adminApi.createGalleryImage(newGallery);
    setNewGallery({
      title: '',
      category: 'Salon Interior',
      caption: '',
      image_url: '/images/gallery/maraas-1.jpg',
    });
    notify('Gallery image added.');
    await loadAllData();
  };

  const handleDeleteGallery = async (id) => {
    await adminApi.deleteGalleryImage(id);
    notify('Gallery image deleted.');
    await loadAllData();
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F8]">
        <Loader2 className="h-9 w-9 animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F8] text-[#1A1013]">
      {/* Top Admin Header */}
      <header className="glass-header sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandCrest className="h-9 w-9" />
            <div>
              <span className="block font-display text-sm font-black uppercase tracking-[0.22em]">
                {BRAND.name} CONCIERGE
              </span>
              <span className="block text-[10px] uppercase tracking-[0.26em] text-[#7E1025]">
                Signed in as {adminUser?.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                  active
                    ? 'btn-gold'
                    : 'btn-glass'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="glass-modal fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-3 text-sm font-medium text-[#7E1025]">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-6">
                <div className="flex items-center justify-between text-[#7E1025]">
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Total Bookings</span>
                  <CalendarCheck className="h-5 w-5" />
                </div>
                <p className="mt-3 font-display text-3xl font-black">{overview.stats.total_appointments}</p>
                <p className="mt-1 text-xs text-[#5B4B50]">
                  {overview.stats.confirmed_appointments} confirmed · {overview.stats.completed_appointments} completed
                </p>
              </div>

              <div className="rounded-3xl border border-amber-500/25 bg-white p-6">
                <div className="flex items-center justify-between text-amber-700">
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Pending Approvals</span>
                  <Clock className="h-5 w-5" />
                </div>
                <p className="mt-3 font-display text-3xl font-black">{overview.stats.pending_appointments}</p>
                <p className="mt-1 text-xs text-[#5B4B50]">Awaiting chair confirmation</p>
              </div>

              <div className="rounded-3xl border border-[#7E1025]/30 bg-white p-6">
                <div className="flex items-center justify-between text-[#7E1025]">
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Confirmed Value</span>
                  <IndianRupee className="h-5 w-5" />
                </div>
                <p className="mt-3 font-display text-3xl font-black">
                  ₹{Number(overview.stats.projected_revenue).toFixed(0)}
                </p>
                <p className="mt-1 text-xs text-[#5B4B50]">Confirmed &amp; completed services</p>
              </div>

              <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-6">
                <div className="flex items-center justify-between text-[#7E1025]">
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">Active Services</span>
                  <Scissors className="h-5 w-5" />
                </div>
                <p className="mt-3 font-display text-3xl font-black">{overview.stats.active_services}</p>
                <p className="mt-1 text-xs text-[#5B4B50]">
                  Available in grooming menu
                </p>
              </div>
            </div>

            {/* Recent Appointments */}
            <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold uppercase tracking-wider">
                  Recent Appointments
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('appointments')}
                  className="text-xs font-bold uppercase tracking-[0.18em] text-[#7E1025] hover:text-[#7E1025]"
                >
                  Manage All
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#7E1025]/15 text-xs uppercase tracking-wider text-[#5B4B50]">
                      <th className="py-3 pr-4">Ref</th>
                      <th className="py-3 pr-4">Client</th>
                      <th className="py-3 pr-4">Phone</th>
                      <th className="py-3 pr-4">Service</th>
                      <th className="py-3 pr-4">Schedule</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#7E1025]/10">
                    {(overview.recent_appointments || []).map((apt) => (
                      <tr key={apt.id}>
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#7E1025]">{apt.reference_code}</td>
                        <td className="py-3.5 pr-4 font-medium">{apt.customer_name}</td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#5B4B50]">{apt.customer_phone}</td>
                        <td className="py-3.5 pr-4 text-[#5B4B50]">{apt.service?.name}</td>
                        <td className="py-3.5 pr-4 text-[#5B4B50]">
                          {apt.appointment_date} · {formatTime12Hour(apt.appointment_time)}
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                              STATUS_BADGE[apt.status] || ''
                            }`}
                          >
                            {apt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* APPOINTMENTS TAB */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-black uppercase">Manage Appointments</h2>
                <p className="mt-1 text-xs text-[#5B4B50]">
                  {overview?.stats?.auto_approve_bookings
                    ? 'Auto-Approve is ON — all new customer bookings are confirmed automatically.'
                    : 'Manual mode — new bookings stay pending until approved.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleAutoApprove}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                    overview?.stats?.auto_approve_bookings
                      ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-700'
                      : 'border-[#7E1025]/20 bg-[#FAF7F8] text-[#5B4B50] hover:border-[#7E1025]/50'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      overview?.stats?.auto_approve_bookings ? 'bg-emerald-400' : 'bg-zinc-500'
                    }`}
                  />
                  Auto-Approve: {overview?.stats?.auto_approve_bookings ? 'ON' : 'OFF'}
                </button>

                {(overview?.stats?.pending_appointments ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={handleApproveAllPending}
                    className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve All Pending ({overview.stats.pending_appointments})
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {['', 'pending', 'confirmed', 'completed', 'rejected', 'cancelled'].map((status) => (
                <button
                  key={status || 'all'}
                  type="button"
                  onClick={() => setAppointmentFilter(status)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
                    appointmentFilter === status
                      ? 'bg-[#7E1025] text-white'
                      : 'border border-[#7E1025]/15 bg-[#FAF7F8] text-[#5B4B50]'
                  }`}
                >
                  {status || 'All'}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-[#7E1025]/15 bg-white p-6 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs font-bold text-[#7E1025]">
                        {apt.reference_code}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          STATUS_BADGE[apt.status] || ''
                        }`}
                      >
                        {apt.status}
                      </span>
                      <span className="text-xs text-[#5B4B50]">
                        {apt.appointment_date} at {formatTime12Hour(apt.appointment_time)}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#1A1013]">
                      {apt.customer_name} · <span className="text-[#7E1025]">{apt.service?.name}</span>
                    </h3>
                    <p className="text-xs text-[#5B4B50]">
                      {apt.customer_phone}
                    </p>
                    {apt.notes && <p className="text-xs italic text-[#5B4B50]">Notes: {apt.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAppointmentStatus(apt.id, 'confirmed')}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-900/50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAppointmentStatus(apt.id, 'completed')}
                      className="rounded-full border border-sky-500/40 bg-sky-950/30 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-900/50"
                    >
                      Complete
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAppointmentStatus(apt.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-full border border-red-500/40 bg-red-950/30 px-3.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-900/50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAppointment(apt.id)}
                      className="rounded-full border border-[#7E1025]/15 p-2 text-[#5B4B50] hover:border-red-500/50 hover:text-red-300"
                      aria-label="Delete appointment"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES & PRICING TAB */}
        {activeTab === 'services' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <h2 className="font-display text-2xl font-black uppercase">Services &amp; Pricing</h2>
              {services.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-[#7E1025]/15 bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#7E1025]/15 bg-[#FAF7F8]">
                      <img
                        src={servicePreviewDrafts[svc.id] || svc.image_url}
                        alt={svc.name}
                        className="h-full w-full object-cover"
                      />
                      {uploadingServiceId === svc.id && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold uppercase">{svc.name}</h3>
                      <p className="text-xs text-[#5B4B50]">
                        {svc.category} · {svc.duration_minutes} mins ·{' '}
                        <span className={svc.is_active ? 'text-emerald-600' : 'text-zinc-500'}>
                          {svc.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </p>
                      <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#7E1025] transition-colors hover:text-[#5C0A1A]">
                        <Upload className="h-3 w-3" />
                        <span>{uploadingServiceId === svc.id ? 'Uploading...' : 'Change Image'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          disabled={uploadingServiceId === svc.id}
                          onChange={(e) => handleUpdateServiceImage(svc, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3 py-1.5">
                      <span className="text-xs text-[#7E1025]">₹</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={priceDrafts[svc.id] ?? svc.price}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({ ...prev, [svc.id]: e.target.value }))
                        }
                        className="w-16 bg-transparent px-1.5 text-sm font-bold text-[#1A1013] outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveServicePrice(svc)}
                      className="btn-gold rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider"
                    >
                      Save Price
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleServiceActive(svc)}
                      className="rounded-full border border-[#7E1025]/20 px-3.5 py-2 text-xs font-semibold text-[#1A1013] hover:border-[#7E1025]"
                    >
                      {svc.is_active ? 'Pause' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc.id)}
                      className="rounded-full border border-[#7E1025]/15 p-2 text-[#5B4B50] hover:border-red-500/50 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCreateService}
              className="h-fit space-y-4 rounded-3xl border border-[#7E1025]/25 bg-white p-6 lg:col-span-4"
            >
              <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase">
                <Plus className="h-4 w-4 text-[#7E1025]" />
                Add Service
              </h3>
              <input
                type="text"
                required
                placeholder="Service Name"
                value={newService.name}
                onChange={(e) => setNewService((s) => ({ ...s, name: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  placeholder="Price (₹)"
                  value={newService.price}
                  onChange={(e) => setNewService((s) => ({ ...s, price: e.target.value }))}
                  className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
                />
                <input
                  type="number"
                  required
                  placeholder="Minutes"
                  value={newService.duration_minutes}
                  onChange={(e) =>
                    setNewService((s) => ({ ...s, duration_minutes: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
                />
              </div>
              <input
                type="text"
                placeholder="Category (e.g. Haircut)"
                value={newService.category}
                onChange={(e) => setNewService((s) => ({ ...s, category: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5B4B50]">
                  Upload Image
                </label>
                {newServicePreview ? (
                  <div className="relative overflow-hidden rounded-2xl border border-[#7E1025]/25 bg-[#FAF7F8]">
                    <img
                      src={newServicePreview}
                      alt="Selected service preview"
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="flex items-center justify-between gap-2 border-t border-[#7E1025]/15 bg-white/90 px-3 py-2 text-xs">
                      <span className="truncate font-medium text-[#1A1013]">
                        {newServiceImage?.name}
                      </span>
                      <button
                        type="button"
                        onClick={handleClearNewServiceImage}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#7E1025]/20 px-2.5 py-1 text-[11px] font-semibold text-[#7E1025] hover:bg-[#7E1025]/10"
                      >
                        <X className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#7E1025]/35 bg-[#FAF7F8] px-4 py-6 text-center transition-colors hover:border-[#7E1025] hover:bg-[#7E1025]/[0.03]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7E1025]/10 text-[#7E1025]">
                      <Upload className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1A1013]">
                        Choose Image from Device
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B4B50]">
                        JPG, PNG, WEBP or AVIF (max 5 MB)
                      </p>
                    </div>
                    <input
                      ref={newServiceFileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleSelectNewServiceImage}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
              <textarea
                rows={3}
                required
                placeholder="Description"
                value={newService.description}
                onChange={(e) => setNewService((s) => ({ ...s, description: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              {serviceFormError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {serviceFormError}
                </p>
              )}
              <button
                type="submit"
                disabled={creatingService}
                className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em] disabled:opacity-60"
              >
                {creatingService ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading &amp; Creating...
                  </>
                ) : (
                  'Create Service'
                )}
              </button>
            </form>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#7E1025]/15 bg-white p-6 lg:flex-row lg:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#7E1025]">
                  Analytics &amp; Export
                </p>
                <h2 className="mt-1 font-display text-2xl font-black uppercase text-[#1A1013]">
                  Appointment Reports
                </h2>
                {reportData?.period_label && (
                  <p className="mt-1 text-xs font-semibold text-[#5B4B50]">
                    Showing: <span className="text-[#7E1025]">{reportData.period_label}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-end gap-3">
                {/* Period Switcher */}
                <div className="flex rounded-full border border-[#7E1025]/20 bg-[#FAF7F8] p-1">
                  {['daily', 'weekly', 'monthly'].map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setReportPeriod(period)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                        reportPeriod === period
                          ? 'bg-[#7E1025] text-white shadow-sm'
                          : 'text-[#5B4B50] hover:text-[#1A1013]'
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>

                {/* Date / Week / Month Picker */}
                {reportPeriod === 'daily' && (
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5B4B50]">
                      Select Date
                    </label>
                    <input
                      type="date"
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      className="rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2 text-xs font-semibold text-[#1A1013] outline-none focus:border-[#7E1025]"
                    />
                  </div>
                )}

                {reportPeriod === 'weekly' && (
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5B4B50]">
                      Select Week
                    </label>
                    <input
                      type="week"
                      value={reportWeek}
                      onChange={(e) => setReportWeek(e.target.value)}
                      className="rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2 text-xs font-semibold text-[#1A1013] outline-none focus:border-[#7E1025]"
                    />
                  </div>
                )}

                {reportPeriod === 'monthly' && (
                  <div>
                    <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#5B4B50]">
                      Select Month
                    </label>
                    <input
                      type="month"
                      value={reportMonth}
                      onChange={(e) => setReportMonth(e.target.value)}
                      className="rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2 text-xs font-semibold text-[#1A1013] outline-none focus:border-[#7E1025]"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDownloadReportPdf}
                  disabled={downloadingPdf || reportLoading}
                  className="btn-gold inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-60"
                >
                  {downloadingPdf ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  {downloadingPdf ? 'Generating PDF...' : 'Download PDF'}
                </button>
              </div>
            </div>

            {reportError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {reportError}
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B4B50]">
                  Total Appointments
                </p>
                <p className="mt-2 font-display text-3xl font-black text-[#1A1013]">
                  {reportLoading ? '—' : (reportData?.summary?.total_appointments ?? 0)}
                </p>
              </div>

              <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B4B50]">
                  Completed
                </p>
                <p className="mt-2 font-display text-3xl font-black text-sky-700">
                  {reportLoading ? '—' : (reportData?.summary?.completed_appointments ?? 0)}
                </p>
              </div>

              <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B4B50]">
                  Pending
                </p>
                <p className="mt-2 font-display text-3xl font-black text-amber-700">
                  {reportLoading ? '—' : (reportData?.summary?.pending_appointments ?? 0)}
                </p>
              </div>

              <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B4B50]">
                  Cancelled
                </p>
                <p className="mt-2 font-display text-3xl font-black text-red-700">
                  {reportLoading ? '—' : (reportData?.summary?.cancelled_appointments ?? 0)}
                </p>
              </div>

              <div className="rounded-3xl border border-[#7E1025]/25 bg-gradient-to-br from-[#7E1025] to-[#5C0A1A] p-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Total Revenue
                </p>
                <p className="mt-2 font-display text-3xl font-black">
                  {reportLoading
                    ? '—'
                    : `₹${Number(reportData?.summary?.total_revenue ?? 0).toLocaleString('en-IN')}`}
                </p>
              </div>
            </div>

            {/* Appointment Details Table */}
            <div className="overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-white">
              <div className="flex items-center justify-between border-b border-[#7E1025]/10 px-6 py-4">
                <h3 className="font-display text-base font-bold uppercase text-[#1A1013]">
                  Appointment Details
                </h3>
                <span className="text-xs font-semibold text-[#5B4B50]">
                  {reportData?.appointments?.length ?? 0} records
                </span>
              </div>

              {reportLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-[#5B4B50]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#7E1025]" />
                  Loading appointment report...
                </div>
              ) : (reportData?.appointments?.length ?? 0) === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-[#5B4B50]">
                  No appointments found for the selected reporting period.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="border-b border-[#7E1025]/15 bg-[#FAF7F8] text-[11px] font-bold uppercase tracking-wider text-[#7E1025]">
                      <tr>
                        <th className="px-5 py-3.5">Appointment ID</th>
                        <th className="px-5 py-3.5">Customer Name</th>
                        <th className="px-5 py-3.5">Phone Number</th>
                        <th className="px-5 py-3.5">Service Name</th>
                        <th className="px-5 py-3.5">Date</th>
                        <th className="px-5 py-3.5">Time</th>
                        <th className="px-5 py-3.5 text-right">Service Price</th>
                        <th className="px-5 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#7E1025]/10">
                      {reportData.appointments.map((apt) => (
                        <tr key={apt.id} className="transition-colors hover:bg-[#FAF7F8]/70">
                          <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#7E1025]">
                            #{apt.id}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#1A1013]">
                            {apt.customer_name}
                          </td>
                          <td className="px-5 py-3.5 text-[#5B4B50]">{apt.customer_phone}</td>
                          <td className="px-5 py-3.5 text-[#1A1013]">{apt.service_name}</td>
                          <td className="px-5 py-3.5 text-[#5B4B50]">{apt.appointment_date}</td>
                          <td className="px-5 py-3.5 text-[#5B4B50]">
                            {formatTime12Hour(apt.appointment_time)}
                          </td>
                          <td className="px-5 py-3.5 text-right font-bold text-[#1A1013]">
                            ₹{Number(apt.service_price).toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                STATUS_BADGE[apt.status] ||
                                'border-zinc-300 bg-zinc-100 text-zinc-700'
                              }`}
                            >
                              {apt.status}
                            </span>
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

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-white"
                >
                  <img src={item.image_url} alt={item.title} className="h-44 w-full object-cover" />
                  <div className="flex items-center justify-between p-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7E1025]">
                        {item.category}
                      </p>
                      <h3 className="font-display text-sm font-bold">{item.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteGallery(item.id)}
                      className="rounded-full border border-[#7E1025]/15 p-2 text-[#5B4B50] hover:border-red-500/50 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleCreateGallery}
              className="h-fit space-y-4 rounded-3xl border border-[#7E1025]/25 bg-white p-6 lg:col-span-4"
            >
              <h3 className="flex items-center gap-2 font-display text-lg font-bold uppercase">
                <Plus className="h-4 w-4 text-[#7E1025]" />
                Add Gallery Photo
              </h3>
              <input
                type="text"
                required
                placeholder="Title"
                value={newGallery.title}
                onChange={(e) => setNewGallery((g) => ({ ...g, title: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <input
                type="text"
                required
                placeholder="Category"
                value={newGallery.category}
                onChange={(e) => setNewGallery((g) => ({ ...g, category: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <input
                type="text"
                required
                placeholder="Image URL"
                value={newGallery.image_url}
                onChange={(e) => setNewGallery((g) => ({ ...g, image_url: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <textarea
                rows={2}
                placeholder="Caption"
                value={newGallery.caption}
                onChange={(e) => setNewGallery((g) => ({ ...g, caption: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <button
                type="submit"
                className="btn-gold w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em]"
              >
                Add to Gallery
              </button>
            </form>
          </div>
        )}

      </main>
    </div>
  );
}

