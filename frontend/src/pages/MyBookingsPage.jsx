import {
  Calendar,
  CalendarCheck,
  Clock,
  CreditCard,
  Loader2,
  LogOut,
  Scissors,
  Sparkles,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';
import { BRAND } from '../config/brand';
import { customerApi } from '../services/api';

const STATUS_STYLE = {
  pending: 'border-amber-500/30 bg-amber-50 text-amber-700',
  confirmed: 'border-emerald-500/30 bg-emerald-50 text-emerald-700',
  completed: 'border-sky-500/30 bg-sky-50 text-sky-700',
  cancelled: 'border-red-500/30 bg-red-50 text-red-700',
  rejected: 'border-red-500/30 bg-red-50 text-red-700',
};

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

export default function MyBookingsPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const res = await customerApi.getBookings();
      setBookings(res.data?.data || []);
    } catch {
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const token = localStorage.getItem('maraas_customer_token');
      if (!token) {
        if (mounted) setCheckingAuth(false);
        return;
      }
      try {
        const res = await customerApi.me();
        if (!mounted) return;
        setCustomer(res.data?.user || null);
        await fetchBookings();
      } catch {
        localStorage.removeItem('maraas_customer_token');
        localStorage.removeItem('maraas_customer_user');
      } finally {
        if (mounted) setCheckingAuth(false);
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, [fetchBookings]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSubmittingAuth(true);
    try {
      const res =
        authMode === 'register'
          ? await customerApi.register({ name: name.trim(), email: email.trim(), password })
          : await customerApi.login({ email: email.trim(), password });

      localStorage.setItem('maraas_customer_token', res.data.token);
      localStorage.setItem('maraas_customer_user', JSON.stringify(res.data.user));
      setCustomer(res.data.user);
      setPassword('');
      await fetchBookings();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        Object.values(err.response?.data?.errors || {})[0]?.[0] ||
        'Authentication failed. Please check your details.';
      setAuthError(msg);
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    try {
      await customerApi.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('maraas_customer_token');
    localStorage.removeItem('maraas_customer_user');
    setCustomer(null);
    setBookings([]);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F8] text-[#1A1013]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-courgette text-base text-[#7E1025] sm:text-lg">
              {BRAND.name} Client Lounge
            </p>
            <h1 className="font-heading mt-2 text-3xl font-bold uppercase tracking-[-0.01em] text-[#1A1013] sm:text-5xl">
              MY <span className="font-courgette text-gold-gradient normal-case tracking-normal">Bookings</span>
            </h1>
          </div>

          {customer && (
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/booking"
                className="btn-gold rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em]"
              >
                Book New Appointment
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.15em]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#7E1025]" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {checkingAuth ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#7E1025]" />
          </div>
        ) : !customer ? (
          <div className="mx-auto max-w-md">
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex rounded-full border border-[#7E1025]/20 bg-[#FAF7F8] p-1">
                {['login', 'register'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode);
                      setAuthError('');
                    }}
                    className={`w-1/2 rounded-full py-2 text-xs font-bold uppercase tracking-wider transition-all ${
                      authMode === mode
                        ? 'bg-[#7E1025] text-white shadow-sm'
                        : 'text-[#5B4B50] hover:text-[#1A1013]'
                    }`}
                  >
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                ))}
              </div>

              <h2 className="font-display text-xl font-black uppercase text-[#1A1013]">
                {authMode === 'login' ? 'Access Your Appointments' : 'Create Client Account'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5B4B50]">
                Sign in to view all appointments booked under your account, payment status, and live status updates.
              </p>

              {authError && (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5B4B50]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5B4B50]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5B4B50]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em] disabled:opacity-60"
                >
                  {submittingAuth && <Loader2 className="h-4 w-4 animate-spin" />}
                  {authMode === 'login' ? 'Sign In to My Bookings' : 'Create Account'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass-surface flex flex-wrap items-center justify-between gap-4 rounded-3xl px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="glass-icon flex h-11 w-11 items-center justify-center rounded-full text-[#7E1025]">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1A1013]">{customer.name}</p>
                  <p className="text-xs text-[#5B4B50]">{customer.email}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7E1025]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#7E1025]">
                <CalendarCheck className="h-3.5 w-3.5" />
                {bookings.length} Booking{bookings.length === 1 ? '' : 's'}
              </span>
            </div>

            {loadingBookings ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-[#7E1025]" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="glass-panel rounded-3xl p-10 text-center">
                <Sparkles className="mx-auto h-10 w-10 text-[#7E1025]" />
                <h2 className="mt-4 font-display text-xl font-bold uppercase text-[#1A1013]">
                  No Bookings Found Yet
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#5B4B50]">
                  Appointments you book while signed in will appear right here with live status updates.
                </p>
                <Link
                  to="/booking"
                  className="btn-gold mt-6 inline-flex rounded-full px-7 py-3 text-xs font-bold uppercase tracking-[0.18em]"
                >
                  Book Your First Session
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {bookings.map((apt) => (
                  <article
                    key={apt.id}
                    className="glass-card flex flex-col justify-between rounded-3xl p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#7E1025]/10 pb-3.5">
                        <span className="font-mono text-xs font-bold text-[#7E1025]">
                          Booking #{apt.id} · {apt.reference_code}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            STATUS_STYLE[apt.status] || 'border-zinc-300 bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {apt.status}
                        </span>
                      </div>

                      <div className="mt-4 flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 text-[#7E1025]">
                            <Scissors className="h-4 w-4" />
                            <h3 className="font-display text-lg font-bold text-[#1A1013]">
                              {apt.service?.name || 'Salon Service'}
                            </h3>
                          </div>
                          {apt.barber?.name && (
                            <p className="mt-1 text-xs text-[#5B4B50]">
                              Stylist: <span className="font-semibold text-[#1A1013]">{apt.barber.name}</span>
                            </p>
                          )}
                        </div>
                        <span className="font-display text-lg font-extrabold text-[#7E1025]">
                          ₹{Number(apt.service?.price ?? 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#7E1025]/10 bg-[#FAF7F8] p-3.5 text-xs">
                      <div className="flex items-center gap-2 text-[#5B4B50]">
                        <Calendar className="h-3.5 w-3.5 text-[#7E1025]" />
                        <span className="font-semibold text-[#1A1013]">{apt.appointment_date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[#5B4B50]">
                        <Clock className="h-3.5 w-3.5 text-[#7E1025]" />
                        <span className="font-semibold text-[#1A1013]">
                          {formatTime12Hour(apt.appointment_time)}
                        </span>
                      </div>
                      <div className="col-span-2 flex items-center justify-between border-t border-[#7E1025]/10 pt-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[#5B4B50]">
                          <CreditCard className="h-3.5 w-3.5 text-[#7E1025]" />
                          Payment Status
                        </span>
                        <span className="font-bold text-[#1A1013]">
                          {apt.payment_status || 'Pay at Salon'}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
