import {
  CalendarCheck,
  Check,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  Scissors,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandCrest from '../components/common/BrandCrest';
import { BRAND } from '../config/brand';
import { adminApi } from '../services/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { id: 'services', label: 'Services & Prices', icon: Scissors },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
];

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

  // Quick Price / Add Forms
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '60',
    duration_minutes: '45',
    image_url: '/images/services/classic-haircut.jpg',
    category: 'Haircut',
  });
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

  const handleCreateService = async (e) => {
    e.preventDefault();
    if (!newService.name.trim() || !newService.description.trim()) return;
    await adminApi.createService({
      ...newService,
      price: Number(newService.price),
      duration_minutes: Number(newService.duration_minutes),
    });
    setNewService({
      name: '',
      description: '',
      price: '60',
      duration_minutes: '45',
      image_url: '/images/services/classic-haircut.jpg',
      category: 'Haircut',
    });
    notify('New service created.');
    await loadAllData();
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
      <header className="sticky top-0 z-30 border-b border-[#7E1025]/20 bg-white/95 backdrop-blur-xl">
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
              className="inline-flex items-center gap-1.5 rounded-full border border-[#7E1025]/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#1A1013] hover:border-[#7E1025] hover:text-[#7E1025]"
            >
              View Live Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-[#FDF5F7] px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#7E1025] hover:bg-[#7E1025] hover:text-white"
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
                    ? 'bg-[#7E1025] text-white'
                    : 'border border-[#7E1025]/15 bg-[#FAF7F8] text-[#5B4B50] hover:border-[#7E1025]/40 hover:text-[#7E1025]'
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
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl border border-[#7E1025]/50 bg-white px-5 py-3 text-sm font-medium text-[#7E1025] shadow-2xl">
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
                          {apt.appointment_date} · {apt.appointment_time}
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
                        {apt.appointment_date} at {apt.appointment_time}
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
                    <img
                      src={svc.image_url}
                      alt={svc.name}
                      className="h-16 w-16 rounded-2xl object-cover"
                    />
                    <div>
                      <h3 className="font-display text-base font-bold uppercase">{svc.name}</h3>
                      <p className="text-xs text-[#5B4B50]">
                        {svc.category} · {svc.duration_minutes} mins ·{' '}
                        <span className={svc.is_active ? 'text-emerald-600' : 'text-zinc-500'}>
                          {svc.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </p>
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
              <input
                type="text"
                required
                placeholder="Image URL (/images/services/...)"
                value={newService.image_url}
                onChange={(e) => setNewService((s) => ({ ...s, image_url: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <textarea
                rows={3}
                required
                placeholder="Description"
                value={newService.description}
                onChange={(e) => setNewService((s) => ({ ...s, description: e.target.value }))}
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] px-3.5 py-2.5 text-sm outline-none focus:border-[#7E1025]"
              />
              <button
                type="submit"
                className="btn-gold w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em]"
              >
                Create Service
              </button>
            </form>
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

