import { ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandCrest from '../components/common/BrandCrest';
import { BRAND } from '../config/brand';
import { adminApi } from '../services/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('expired') === '1') {
      return 'Your admin session expired. Please sign in again.';
    }
    return '';
  });

  useEffect(() => {
    const token = localStorage.getItem('refinery_admin_token');
    if (token) {
      navigate('/admin', { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminApi.login({ email, password });
      localStorage.setItem('refinery_admin_token', res.data.token);
      localStorage.setItem('refinery_admin_user', JSON.stringify(res.data.user));
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials or server unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#FAF7F8] px-4 py-12 text-[#1A1013]">
      <div className="pointer-events-none absolute inset-0 gold-halo-bg opacity-80" />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#7E1025]/20 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(126,16,37,0.22)]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#5B4B50] transition-colors hover:text-[#7E1025]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Website
        </Link>

        <div className="mt-6 flex flex-col items-center text-center">
          <BrandCrest className="h-14 w-16" />
          <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.32em] text-[#7E1025]">
            {BRAND.subName} · {BRAND.tagline}
          </p>
          <h1 className="mt-1 font-display text-2xl font-black uppercase tracking-[0.22em] text-[#1A1013]">
            {BRAND.name} ADMIN
          </h1>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          {error && (
            <div className="rounded-xl border border-[#7E1025]/35 bg-[#FDF5F7] p-3.5 text-sm text-[#7E1025]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E1025]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@maraasmen.com"
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] py-3.5 pl-11 pr-4 text-sm text-[#1A1013] placeholder:text-[#9E8B91] outline-none focus:border-[#7E1025] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#7E1025]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E1025]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[#7E1025]/20 bg-[#FAF7F8] py-3.5 pl-11 pr-4 text-sm text-[#1A1013] placeholder:text-[#9E8B91] outline-none focus:border-[#7E1025] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-bold uppercase tracking-[0.2em] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Access Dashboard
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
