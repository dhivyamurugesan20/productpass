import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDashboardPathForRole } from '../../utils/formatters';
import { PRODUCT_IMAGES } from '../../data/seedData';
import type { UserRole } from '../../types';

const ROLE_OPTIONS: { role: UserRole; label: string; desc: string }[] = [
  { role: 'customer', label: 'Customer', desc: 'Verify items & manage warranties' },
  { role: 'manufacturer', label: 'Manufacturer', desc: 'Register products & QR labels' },
  { role: 'service', label: 'Service Center', desc: 'Log diagnostics & repair records' },
  { role: 'admin', label: 'Administrator', desc: 'Manage registry & governance' },
];

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const res = register({
      name,
      email,
      password,
      role,
      organization: role === 'customer' ? undefined : organization,
    });

    if (!res.ok || !res.user) {
      setError(res.error || 'Registration failed.');
      return;
    }

    showToast('Account created', `Welcome to ProductPass, ${res.user.name}.`, 'success');
    navigate(getDashboardPathForRole(res.user.role));
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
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
              src={PRODUCT_IMAGES.camera}
              alt="Hardware registered on ProductPass"
              referrerPolicy="no-referrer"
              className="w-full h-52 object-cover"
            />
          </div>
          <h2 className="text-2xl font-bold tracking-tight font-display leading-snug">
            Join manufacturers, repair labs, and owners on a shared identity registry.
          </h2>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            Choose the role matching your workflow—you can switch demo roles anytime from the
            workspace menu.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © 2026 ProductPass Digital Product Identity Platform
        </p>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 bg-slate-50/40">
        <div className="max-w-lg w-full mx-auto">
          <div className="lg:hidden flex items-center justify-between mb-8">
            <Link to="/" className="text-xl font-bold tracking-[-0.03em] text-slate-950 font-display">
              ProductPass
            </Link>
            <Link to="/" className="text-xs font-medium text-slate-600">
              Back home
            </Link>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950 font-display">
            Create account
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Select your platform role and set up your workspace credentials.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
              >
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Account Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => setRole(opt.role)}
                    className={`text-left p-3.5 rounded-xl border cursor-pointer ${
                      role === opt.role
                        ? 'border-indigo-600 bg-indigo-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold ${
                        role === opt.role ? 'text-indigo-950' : 'text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="register-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full name
                </label>
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="register-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email address
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            {role !== 'customer' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Organization / Facility Name
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder={
                    role === 'manufacturer' ? 'e.g. Nordic Compute Hardware' : 'e.g. ApexCare Lab'
                  }
                  className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="register-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full h-11 pl-3.5 pr-11 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="register-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm password
                </label>
                <input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 text-sm font-semibold text-white bg-slate-950 rounded-xl hover:bg-slate-800 cursor-pointer"
            >
              Create Account
            </button>
          </form>

          <p className="text-xs text-slate-500 mt-7 text-center">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
