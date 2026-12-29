import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../../utils/formatters';

interface PublicNavbarProps {
  variant?: 'light' | 'dark';
}

export function PublicNavbar({ variant = 'light' }: PublicNavbarProps) {
  const { user } = useAuth();
  const isDark = variant === 'dark';

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-md border-b ${
        isDark
          ? 'bg-[#050a14]/85 border-white/10 text-white'
          : 'bg-white/90 border-slate-200/80 text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <Link
          to="/"
          className={`text-[18px] font-bold tracking-[-0.03em] font-display whitespace-nowrap shrink-0 ${
            isDark ? 'text-white' : 'text-slate-950'
          }`}
        >
          ProductPass
        </Link>

        {/* Zone 2: 4 single-line links */}
        <nav
          className={`hidden md:flex items-center gap-8 text-[13px] font-medium ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <a
            href="/#passport-preview"
            className={`whitespace-nowrap shrink-0 ${isDark ? 'hover:text-white' : 'hover:text-slate-950'}`}
          >
            Platform
          </a>
          <a
            href="/#capabilities"
            className={`whitespace-nowrap shrink-0 ${isDark ? 'hover:text-white' : 'hover:text-slate-950'}`}
          >
            Capabilities
          </a>
          <a
            href="/#lifecycle"
            className={`whitespace-nowrap shrink-0 ${isDark ? 'hover:text-white' : 'hover:text-slate-950'}`}
          >
            Lifecycle
          </a>
          <Link
            to="/verify/PP-2026-1001"
            className={`whitespace-nowrap shrink-0 ${isDark ? 'hover:text-white' : 'hover:text-slate-950'}`}
          >
            Verify
          </Link>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <Link
              to={getDashboardPathForRole(user.role)}
              className={`h-9 px-4 inline-flex items-center gap-1.5 text-[13px] font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-white text-slate-950 hover:bg-slate-100'
                  : 'bg-slate-950 text-white hover:bg-slate-800'
              }`}
            >
              Open Console
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              to="/login"
              className={`h-9 px-4 inline-flex items-center gap-1.5 text-[13px] font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-white text-slate-950 hover:bg-slate-100'
                  : 'bg-slate-950 text-white hover:bg-slate-800'
              }`}
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-[#050a14] text-slate-400 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <Link to="/" className="text-xl font-bold tracking-[-0.03em] text-white font-display">
            ProductPass
          </Link>
          <p className="text-sm text-slate-400 mt-3 max-w-sm leading-relaxed">
            Digital product identity infrastructure connecting manufacturers, authorized service
            labs, and owners across every serialized hardware lifecycle.
          </p>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xs font-semibold text-white mb-4">Platform</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href="/#passport-preview" className="hover:text-white">
                Identity Passport
              </a>
            </li>
            <li>
              <a href="/#capabilities" className="hover:text-white">
                Capabilities
              </a>
            </li>
            <li>
              <a href="/#lifecycle" className="hover:text-white">
                How It Works
              </a>
            </li>
            <li>
              <Link to="/verify/PP-2026-1001" className="hover:text-white">
                Public Verification
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-semibold text-white mb-4">Workspaces</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/login" className="hover:text-white">
                Administrator Console
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white">
                Manufacturer Portal
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white">
                Service Center Queue
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white">
                Customer Registry
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h3 className="text-xs font-semibold text-white mb-4">Account</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/login" className="hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-white">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/forgot-password" className="hover:text-white">
                Reset Password
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© 2026 ProductPass Digital Product Identity Platform</span>
          <span>Local persistence enabled · Architecture ready for enterprise API deployment</span>
        </div>
      </div>
    </footer>
  );
}
