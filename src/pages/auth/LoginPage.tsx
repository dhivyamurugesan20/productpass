import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_ACCOUNTS, PRODUCT_IMAGES } from '../../data/seedData';
import { getDashboardPathForRole } from '../../utils/formatters';
import type { UserRole } from '../../types';

export function LoginPage() {
  const { login, loginAsRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    const res = login(email, password);
    if (!res.ok || !res.user) {
      setError(res.error || 'Unable to sign in.');
      return;
    }
    showToast('Welcome back', `Signed in as ${res.user.name}.`, 'success');
    navigate(getDashboardPathForRole(res.user.role));
  };

  const handleDemoLogin = (role: UserRole) => {
    const matched = loginAsRole(role);
    if (matched) {
      showToast(
        'Demo session active',
        `Viewing ${matched.name} (${matched.role}) workspace.`,
        'info'
      );
      navigate(getDashboardPathForRole(matched.role));
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#050a14] text-white flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 bg-arch-grid-dark opacity-70 pointer-events-none" />
        <div className="absolute inset-0 hero-radial-glow pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-[-0.03em] font-display text-white">
            ProductPass
          </Link>
          <Link
            to="/"
            className="text-xs font-medium text-slate-400 hover:text-white inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        <div className="relative z-10 my-10">
          <div className="rounded-2xl overflow-hidden border border-white/12 bg-slate-900 shadow-2xl mb-8">
            <img
              src={PRODUCT_IMAGES.hero}
              alt="Precision hardware managed by ProductPass"
              referrerPolicy="no-referrer"
              className="w-full h-52 object-cover"
            />
          </div>
          <h2 className="text-2xl font-bold tracking-tight font-display leading-snug">
            One identity ledger for every serialized product you build, own, or service.
          </h2>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            Issue printable QR codes, verify authenticity publicly without exposing owners, and
            track repairs across authorized service labs.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Local demo registry preloaded with 20 verified products</span>
        </div>
      </div>

      {/* Right Sign-In & Demo Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 bg-slate-50/40">
        <div className="max-w-lg w-full mx-auto">
          <div className="lg:hidden flex items-center justify-between mb-8">
            <Link to="/" className="text-xl font-bold tracking-[-0.03em] text-slate-950 font-display">
              ProductPass
            </Link>
            <Link to="/" className="text-xs font-medium text-slate-600 hover:text-slate-900">
              Back home
            </Link>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950 font-display">Sign in</h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Enter your account credentials or launch a preconfigured role workspace below.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 pl-3.5 pr-11 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 text-sm font-semibold text-white bg-slate-950 rounded-xl hover:bg-slate-800 cursor-pointer mt-2"
            >
              Sign In
            </button>
          </form>

          {/* One-click Demo Role Switcher */}
          <div className="mt-9 pt-7 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-slate-900">One-click Demo Workspaces</h2>
              <span className="text-[11px] font-mono text-slate-500">pwd: password123</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.role}
                  type="button"
                  onClick={() => handleDemoLogin(acct.role)}
                  className="text-left p-3.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">{acct.label}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{acct.email}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-8">
            New to ProductPass?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
