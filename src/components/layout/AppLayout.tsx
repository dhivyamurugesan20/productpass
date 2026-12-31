import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  QrCode,
  ShieldCheck,
  ArrowLeftRight,
  Wrench,
  History,
  Bell,
  Users,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  ChevronDown,
  ScanLine,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { getDashboardPathForRole, getRoleLabel } from '../../utils/formatters';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import { QRScannerModal } from '../qr/QRScannerModal';
import type { UserRole } from '../../types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

function getNavItems(role: UserRole): NavItem[] {
  const dashPath = getDashboardPathForRole(role);
  if (role === 'admin') {
    return [
      { to: dashPath, label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/products', label: 'Product Registry', icon: Package },
      { to: '/products/register', label: 'Register Product', icon: PlusCircle },
      { to: '/warranties', label: 'Warranties', icon: ShieldCheck },
      { to: '/service/manage', label: 'Service Tickets', icon: Wrench },
      { to: '/service-history', label: 'Service History', icon: History },
      { to: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
      { to: '/admin/users', label: 'Users & Categories', icon: Users },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/profile', label: 'Settings', icon: Settings },
    ];
  }
  if (role === 'manufacturer') {
    return [
      { to: dashPath, label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/products/register', label: 'Register Product', icon: PlusCircle },
      { to: '/products', label: 'Catalog', icon: Package },
      { to: '/warranties', label: 'Warranties', icon: ShieldCheck },
      { to: '/service-history', label: 'Service History', icon: History },
      { to: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/profile', label: 'Settings', icon: Settings },
    ];
  }
  if (role === 'service') {
    return [
      { to: dashPath, label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/service/manage', label: 'Service Queue', icon: Wrench },
      { to: '/products', label: 'Product Lookup', icon: Package },
      { to: '/service-history', label: 'Repair History', icon: History },
      { to: '/warranties', label: 'Warranty Check', icon: ShieldCheck },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/profile', label: 'Settings', icon: Settings },
    ];
  }
  return [
    { to: dashPath, label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/my-products', label: 'My Products', icon: Package },
    { to: '/transfers', label: 'Transfers', icon: ArrowLeftRight },
    { to: '/warranties', label: 'Warranties', icon: ShieldCheck },
    { to: '/service-history', label: 'Service History', icon: History },
    { to: '/verify', label: 'Verify Identity', icon: QrCode },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Settings', icon: Settings },
  ];
}

export function AppLayout() {
  const { user, logout, loginAsRole } = useAuth();
  const { products } = useData();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navItems = useMemo(() => (user ? getNavItems(user.role) : []), [user]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.serialNumber.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleRoleSwitch = (role: UserRole) => {
    const switched = loginAsRole(role);
    setProfileOpen(false);
    if (switched) {
      navigate(getDashboardPathForRole(role));
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#070e1d] text-slate-300 border-r border-slate-800/80">
      <div className="h-[68px] px-5 flex items-center justify-between border-b border-white/8 shrink-0">
        <Link
          to={getDashboardPathForRole(user.role)}
          onClick={() => setMobileOpen(false)}
          className="text-[18px] font-bold tracking-[-0.03em] text-white font-display whitespace-nowrap"
        >
          ProductPass
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white p-1 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300/90 hover:text-white hover:bg-white/7'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/8 shrink-0">
        <div className="px-3.5 py-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <p className="text-xs font-semibold text-white truncate">{user.name}</p>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">{getRoleLabel(user.role)}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[68px] bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0 max-w-lg">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1" ref={searchRef}>
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchMatches[0]) {
                    navigate(`/products/${searchMatches[0].id}`);
                    setSearchFocused(false);
                    setSearchQuery('');
                  }
                }}
                placeholder="Search products, IDs, or serial numbers..."
                className="w-full h-9 pl-9 pr-3 text-[13px] bg-slate-100/80 border border-slate-200/80 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
                  {searchMatches.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-500">
                      No matching products found.
                    </div>
                  ) : (
                    searchMatches.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          navigate(`/products/${p.id}`);
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-3 border-b border-slate-100 last:border-b-0 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono truncate">
                            {p.id} · {p.serialNumber}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">{p.category}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 cursor-pointer whitespace-nowrap"
            >
              <ScanLine className="w-3.5 h-3.5 text-indigo-600" />
              Scan QR
            </button>

            <NotificationDropdown />

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="h-9 pl-1.5 pr-2.5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
              >
                <span className="w-6 h-6 rounded-md bg-slate-950 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <span className="hidden md:block text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    <p className="text-[11px] font-semibold text-indigo-600 mt-1">
                      {getRoleLabel(user.role)}
                    </p>
                  </div>

                  <div className="p-2 border-b border-slate-200">
                    <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                      Switch Demo Role
                    </p>
                    {(['admin', 'manufacturer', 'customer', 'service'] as UserRole[]).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleSwitch(role)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                          user.role === role
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {getRoleLabel(role)}
                      </button>
                    ))}
                  </div>

                  <div className="p-2">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <QRScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}
