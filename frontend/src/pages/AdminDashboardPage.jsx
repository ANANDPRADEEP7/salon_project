import {
  Bell,
  CalendarCheck,
  Check,
  CheckCheck,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Scissors,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandCrest from '../components/common/BrandCrest';
import { BRAND } from '../config/brand';
import { adminApi } from '../services/api';
import { createAdminEcho } from '../services/echo';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'services', label: 'Services & Prices', icon: Scissors },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'settings', label: 'Alert Settings', icon: Settings },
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

  // Notifications & Delivery Logs & Settings
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);
  const [notificationFilter, setNotificationFilter] = useState('all');
  const [deliveryLogs, setDeliveryLogs] = useState([]);
  const [retryingLogId, setRetryingLogId] = useState(null);
  const [notificationSettings, setNotificationSettings] = useState({
    admin_notification_email: '',
    notify_dashboard_enabled: true,
    notify_email_enabled: false,
    notify_sound_enabled: true,
  });
  const [envStatus, setEnvStatus] = useState({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [liveAlert, setLiveAlert] = useState(null);
  const bellRef = useRef(null);
  const knownNotifIdsRef = useRef(null);
  const liveAlertTimerRef = useRef(null);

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

  const playNotificationChime = useCallback(() => {
    if (!notificationSettings.notify_sound_enabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playTone = (freq, startOffset, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.16, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration);
      };

      playTone(880, 0, 0.14);
      playTone(1174.66, 0.13, 0.22);
      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 600);
    } catch {
      // Ignore if browser blocks audio before user interaction
    }
  }, [notificationSettings.notify_sound_enabled]);

  const triggerLiveAlert = useCallback(
    (payload) => {
      if (!payload) return;
      setLiveAlert(payload);
      playNotificationChime();
      if (liveAlertTimerRef.current) {
        clearTimeout(liveAlertTimerRef.current);
      }
      liveAlertTimerRef.current = setTimeout(() => {
        setLiveAlert(null);
      }, 8000);
    },
    [playNotificationChime]
  );

  const loadNotificationsData = useCallback(async () => {
    try {
      const [notifRes, logsRes] = await Promise.all([
        adminApi.getNotifications(notificationFilter === 'unread'),
        adminApi.getDeliveryLogs(),
      ]);
      const list = notifRes.data?.data?.notifications || [];
      setNotifications(list);
      setUnreadCount(notifRes.data?.data?.unread_count ?? 0);
      setDeliveryLogs(logsRes.data?.data || []);

      if (knownNotifIdsRef.current === null) {
        knownNotifIdsRef.current = new Set(list.map((n) => n.id));
      } else {
        const newestUnread = list.find(
          (n) => !n.read_at && !knownNotifIdsRef.current.has(n.id)
        );
        list.forEach((n) => knownNotifIdsRef.current.add(n.id));
        if (newestUnread?.data) {
          triggerLiveAlert(newestUnread.data);
          loadAllData();
        }
      }
    } catch {
      // keep existing UI state on transient poll failure
    }
  }, [notificationFilter, triggerLiveAlert, loadAllData]);

  const loadNotificationSettings = useCallback(async () => {
    try {
      const res = await adminApi.getNotificationSettings();
      if (res.data?.data?.settings) {
        setNotificationSettings(res.data.data.settings);
      }
      if (res.data?.data?.env_status) {
        setEnvStatus(res.data.data.env_status);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!authChecking) {
      loadNotificationsData();
      loadNotificationSettings();
    }
  }, [authChecking, loadNotificationsData, loadNotificationSettings]);

  // Real-time Laravel Reverb subscription + graceful 15s fallback sync
  useEffect(() => {
    if (authChecking) return undefined;

    const echo = createAdminEcho();
    let channel = null;

    if (echo) {
      channel = echo.private('admin.notifications');
      channel.notification((payload) => {
        const notifId = payload.id || `live-${Date.now()}`;
        if (knownNotifIdsRef.current) {
          knownNotifIdsRef.current.add(notifId);
        }
        const nextItem = {
          id: notifId,
          type: payload.type || 'appointment.created',
          data: payload,
          read_at: null,
          created_at: payload.created_at || new Date().toISOString(),
        };
        setNotifications((prev) => [nextItem, ...prev.filter((n) => n.id !== nextItem.id)]);
        setUnreadCount((c) => c + 1);
        triggerLiveAlert(payload);
        loadAllData();
        loadNotificationsData();
      });
    }

    const interval = setInterval(() => {
      loadNotificationsData();
    }, 15000);

    return () => {
      clearInterval(interval);
      if (echo) {
        echo.leave('admin.notifications');
        echo.disconnect();
      }
    };
  }, [authChecking, loadAllData, loadNotificationsData, triggerLiveAlert]);

  // Close bell dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleMarkNotificationRead = async (id) => {
    const res = await adminApi.markNotificationRead(id);
    setUnreadCount(res.data?.unread_count ?? 0);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
  };

  const handleMarkAllNotificationsRead = async () => {
    await adminApi.markAllNotificationsRead();
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
    notify('All notifications marked as read.');
  };

  const handleRetryDelivery = async (logId) => {
    setRetryingLogId(logId);
    try {
      const res = await adminApi.retryDeliveryLog(logId);
      notify(res.data?.message || 'Retry queued.');
      await loadNotificationsData();
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to retry notification.');
    } finally {
      setRetryingLogId(null);
    }
  };

  const handleSaveNotificationSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await adminApi.updateNotificationSettings(notificationSettings);
      if (res.data?.data) {
        setNotificationSettings(res.data.data);
      }
      notify('Notification settings saved.');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to save notification settings.');
    } finally {
      setSavingSettings(false);
    }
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
            {/* Real-Time Notification Bell */}
            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((o) => !o)}
                aria-label="Admin Notifications"
                className="btn-glass relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#7E1025]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#7E1025] px-1 text-[10px] font-extrabold text-white shadow-sm">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 z-50 mt-3 w-[min(92vw,390px)] overflow-hidden rounded-3xl border border-[#7E1025]/20 bg-white shadow-[0_24px_60px_-16px_rgba(126,16,37,0.28)]">
                  <div className="flex items-center justify-between border-b border-[#7E1025]/10 bg-[#FAF7F8] px-5 py-3.5">
                    <div>
                      <p className="font-display text-xs font-black uppercase tracking-wider text-[#1A1013]">
                        Booking Alerts
                      </p>
                      <p className="text-[11px] text-[#5B4B50]">
                        {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllNotificationsRead}
                        className="inline-flex items-center gap-1 rounded-full border border-[#7E1025]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#7E1025] hover:bg-[#7E1025]/10"
                      >
                        <CheckCheck className="h-3 w-3" />
                        Mark All Read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 divide-y divide-[#7E1025]/10 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-5 py-8 text-center text-xs text-[#5B4B50]">
                        No booking notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 8).map((item) => {
                        const d = item.data || {};
                        const isUnread = !item.read_at;
                        return (
                          <div
                            key={item.id}
                            className={`px-5 py-3.5 transition-colors ${
                              isUnread ? 'bg-[#7E1025]/[0.04]' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#1A1013]">
                                  {d.customer_name || 'Customer'}{' '}
                                  <span className="font-normal text-[#5B4B50]">
                                    ({d.customer_phone || 'N/A'})
                                  </span>
                                </p>
                                <p className="mt-0.5 text-xs font-semibold text-[#7E1025]">
                                  {d.service_name || 'Service'}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#5B4B50]">
                                  {d.appointment_date} at{' '}
                                  {d.appointment_time_formatted || formatTime12Hour(d.appointment_time)}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${
                                  STATUS_BADGE[d.status] || 'border-zinc-300 text-zinc-700'
                                }`}
                              >
                                {d.status || 'confirmed'}
                              </span>
                            </div>

                            {isUnread && (
                              <button
                                type="button"
                                onClick={() => handleMarkNotificationRead(item.id)}
                                className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#7E1025] hover:underline"
                              >
                                <Check className="h-3 w-3" />
                                Mark as Read
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="border-t border-[#7E1025]/10 bg-[#FAF7F8] px-5 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setBellOpen(false);
                        setActiveTab('notifications');
                      }}
                      className="text-xs font-bold uppercase tracking-wider text-[#7E1025] hover:underline"
                    >
                      View Notification History
                    </button>
                  </div>
                </div>
              )}
            </div>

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

      {/* WhatsApp-Style Instant New Booking Alert Popup */}
      {liveAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-4 right-4 z-50 mx-auto max-w-sm overflow-hidden rounded-3xl border border-[#7E1025]/25 bg-white shadow-[0_24px_60px_-14px_rgba(126,16,37,0.38)] sm:left-auto sm:right-6"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#7E1025] to-[#5C0A1A] px-4 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">
                New Booking Received
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLiveAlert(null)}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-1.5 p-4 text-xs">
            <p className="text-sm font-bold text-[#1A1013]">
              {liveAlert.customer_name || 'New Customer'}
            </p>
            <p className="font-semibold text-[#7E1025]">
              {liveAlert.service_name || 'Salon Service'}
            </p>
            <p className="text-[#5B4B50]">
              {liveAlert.appointment_date} at{' '}
              {liveAlert.appointment_time_formatted ||
                formatTime12Hour(liveAlert.appointment_time)}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setLiveAlert(null);
                  setActiveTab('notifications');
                }}
                className="text-[11px] font-bold uppercase tracking-wider text-[#7E1025] hover:underline"
              >
                View in Notifications &rarr;
              </button>
            </div>
          </div>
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

        {/* NOTIFICATIONS HISTORY & DELIVERY LOGS TAB */}
        {activeTab === 'notifications' && (
          <div className="space-y-8">
            {/* Notification History */}
            <div className="rounded-3xl border border-[#7E1025]/15 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#7E1025]/10 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#7E1025]">
                    Real-Time Booking Feed
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-black uppercase text-[#1A1013]">
                    Notification History
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['all', 'unread'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setNotificationFilter(f)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                        notificationFilter === f
                          ? 'border-[#7E1025] bg-[#7E1025] text-white'
                          : 'border-[#7E1025]/20 bg-[#FAF7F8] text-[#5B4B50] hover:text-[#1A1013]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllNotificationsRead}
                      className="btn-gold inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark All as Read
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {notifications.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#5B4B50]">
                    No notifications found.
                  </p>
                ) : (
                  notifications.map((item) => {
                    const d = item.data || {};
                    const isUnread = !item.read_at;
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                          isUnread
                            ? 'border-[#7E1025]/35 bg-[#7E1025]/[0.04]'
                            : 'border-[#7E1025]/10 bg-[#FAF7F8]/50'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-xs font-bold text-[#7E1025]">
                              {d.reference_code || `#${d.appointment_id}`}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                STATUS_BADGE[d.status] || 'border-zinc-300 text-zinc-700'
                              }`}
                            >
                              {d.status || 'confirmed'}
                            </span>
                            {isUnread && (
                              <span className="rounded-full bg-[#7E1025] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                                Unread
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[#1A1013]">
                            {d.customer_name} · <span className="text-[#7E1025]">{d.service_name}</span>
                          </p>
                          <p className="text-xs text-[#5B4B50]">
                            Phone: {d.customer_phone} · {d.appointment_date} at{' '}
                            {d.appointment_time_formatted || formatTime12Hour(d.appointment_time)}
                          </p>
                        </div>

                        {isUnread && (
                          <button
                            type="button"
                            onClick={() => handleMarkNotificationRead(item.id)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#7E1025]/25 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#7E1025] hover:bg-[#7E1025] hover:text-white"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Mark as Read
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Optional Email Delivery Logs */}
            <div className="overflow-hidden rounded-3xl border border-[#7E1025]/15 bg-white">
              <div className="flex items-center justify-between border-b border-[#7E1025]/10 px-6 py-4">
                <div>
                  <h3 className="font-display text-lg font-bold uppercase text-[#1A1013]">
                    Email Delivery Logs
                  </h3>
                  <p className="text-xs text-[#5B4B50]">
                    Optional email alert status, error diagnostics, and manual retry.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadNotificationsData}
                  className="btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
              </div>

              {deliveryLogs.length === 0 ? (
                <p className="px-6 py-10 text-center text-sm text-[#5B4B50]">
                  No email delivery attempts recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="border-b border-[#7E1025]/15 bg-[#FAF7F8] text-[11px] font-bold uppercase tracking-wider text-[#7E1025]">
                      <tr>
                        <th className="px-5 py-3">Channel</th>
                        <th className="px-5 py-3">Booking</th>
                        <th className="px-5 py-3">Recipient</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Attempts</th>
                        <th className="px-5 py-3">Details / Error</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#7E1025]/10">
                      {deliveryLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-[#FAF7F8]/60">
                          <td className="px-5 py-3.5 font-semibold uppercase text-xs">
                            <span className="inline-flex items-center gap-1.5 text-[#1A1013]">
                              {log.channel === 'email' ? (
                                <Mail className="h-3.5 w-3.5 text-[#7E1025]" />
                              ) : (
                                <MessageSquare className="h-3.5 w-3.5 text-emerald-700" />
                              )}
                              {log.channel}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs">
                            <span className="font-mono font-bold text-[#7E1025]">
                              #{log.appointment_id}
                            </span>{' '}
                            <span className="text-[#5B4B50]">
                              {log.appointment?.customer_name || ''}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#5B4B50]">{log.recipient}</td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                log.status === 'sent'
                                  ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700'
                                  : log.status === 'failed'
                                    ? 'border-red-500/30 bg-red-500/15 text-red-700'
                                    : 'border-amber-500/30 bg-amber-500/15 text-amber-700'
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#5B4B50]">{log.attempts}</td>
                          <td className="max-w-xs truncate px-5 py-3.5 text-xs text-[#5B4B50]">
                            {log.error_message || (log.sent_at ? 'Delivered' : 'Queued')}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {log.status !== 'sent' && (
                              <button
                                type="button"
                                disabled={retryingLogId === log.id}
                                onClick={() => handleRetryDelivery(log.id)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#7E1025]/25 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7E1025] hover:bg-[#7E1025] hover:text-white disabled:opacity-50"
                              >
                                <RefreshCw
                                  className={`h-3 w-3 ${
                                    retryingLogId === log.id ? 'animate-spin' : ''
                                  }`}
                                />
                                Retry
                              </button>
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

        {/* ALERT SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveNotificationSettings}
              className="space-y-5 rounded-3xl border border-[#7E1025]/15 bg-white p-6 lg:col-span-8"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#7E1025]">
                  Notification Preferences
                </p>
                <h2 className="mt-1 font-display text-2xl font-black uppercase text-[#1A1013]">
                  Dashboard &amp; Email Alert Settings
                </h2>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5B4B50]">
                  Admin Notification Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="admin@maraasmen.com"
                  value={notificationSettings.admin_notification_email || ''}
                  onChange={(e) =>
                    setNotificationSettings((s) => ({
                      ...s,
                      admin_notification_email: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { key: 'notify_dashboard_enabled', label: 'Dashboard Bell Alerts' },
                  { key: 'notify_sound_enabled', label: 'Notification Sound' },
                  { key: 'notify_email_enabled', label: 'Email Alerts (Optional)' },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#7E1025]/15 bg-[#FAF7F8] px-4 py-3 text-xs font-bold text-[#1A1013]"
                  >
                    <span>{toggle.label}</span>
                    <input
                      type="checkbox"
                      checked={Boolean(notificationSettings[toggle.key])}
                      onChange={(e) =>
                        setNotificationSettings((s) => ({
                          ...s,
                          [toggle.key]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#7E1025]"
                    />
                  </label>
                ))}
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="btn-gold inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] disabled:opacity-60"
              >
                {savingSettings && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Notification Settings
              </button>
            </form>

            {/* Real-Time & Optional Mail Status */}
            <div className="h-fit space-y-4 rounded-3xl border border-[#7E1025]/15 bg-white p-6 lg:col-span-4">
              <h3 className="font-display text-lg font-bold uppercase text-[#1A1013]">
                System Alert Status
              </h3>
              <p className="text-xs leading-relaxed text-[#5B4B50]">
                Instant dashboard notifications work automatically via Laravel Reverb and MySQL database notifications. SMTP email is optional.
              </p>

              <div className="space-y-2.5 text-xs">
                {[
                  { key: 'reverb_configured', label: 'Laravel Reverb Broadcasting' },
                  { key: 'mail_configured', label: 'SMTP Mail Server (Optional)' },
                ].map((item) => {
                  const ok = Boolean(envStatus[item.key]);
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between rounded-xl border border-[#7E1025]/10 bg-[#FAF7F8] px-3.5 py-2.5"
                    >
                      <span className="font-semibold text-[#1A1013]">{item.label}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          ok
                            ? 'bg-emerald-500/15 text-emerald-700'
                            : 'bg-amber-500/15 text-amber-700'
                        }`}
                      >
                        {ok ? 'Configured' : 'Optional / Local'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

