import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  ArrowUpRight,
  QrCode,
  ShieldCheck,
  Wrench,
  ArrowLeftRight,
  Search,
  Building2,
  UserCheck,
  LayoutGrid,
  CheckCircle2,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import { PublicNavbar, PublicFooter } from '../../components/layout/PublicLayout';
import { PRODUCT_IMAGES } from '../../data/seedData';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  formatDate,
  getDashboardPathForRole,
  getVerificationUrl,
  maskSerialNumber,
} from '../../utils/formatters';
import { getDaysUntil, getWarrantyProgress, getWarrantyState } from '../../utils/warranty';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';

const SHOWCASE_IDS = ['PP-2026-1001', 'PP-2026-1004', 'PP-2026-1005', 'PP-2026-1020'];

const PARTNER_BRANDS = [
  'Nordic Compute',
  'Kinetix Optics',
  'Sonus Acoustics',
  'Breva Appliances',
  'Vectra Mobile',
];

export function LandingPage() {
  const { products, serviceRecords } = useData();
  const { user, loginAsRole } = useAuth();
  const navigate = useNavigate();

  const [activeId, setActiveId] = useState(SHOWCASE_IDS[0]);
  const [lookupId, setLookupId] = useState('');

  const showcaseProducts = SHOWCASE_IDS.map((id) => products.find((p) => p.id === id)).filter(
    Boolean
  ) as typeof products;
  const activeProduct =
    products.find((p) => p.id === activeId) || showcaseProducts[0] || products[0];

  const activeWarrantyState = activeProduct
    ? getWarrantyState(activeProduct.warrantyEndDate)
    : 'Active';
  const activeWarrantyDays = activeProduct ? getDaysUntil(activeProduct.warrantyEndDate) : 0;
  const activeWarrantyPct = activeProduct
    ? getWarrantyProgress(activeProduct.warrantyStartDate, activeProduct.warrantyEndDate)
    : 0;
  const activeServiceCount = activeProduct
    ? serviceRecords.filter((s) => s.productId === activeProduct.id).length
    : 0;

  const totalScans = products.reduce((sum, p) => sum + p.verificationCount, 0);
  const activeWarrantiesCount = products.filter(
    (p) => getWarrantyState(p.warrantyEndDate) !== 'Expired'
  ).length;

  const handleHeroVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim();
    navigate(cleaned ? `/verify/${encodeURIComponent(cleaned)}?method=manual` : '/verify/PP-2026-1001');
  };

  const openRoleDemo = (role: 'admin' | 'manufacturer' | 'customer' | 'service') => {
    const u = loginAsRole(role);
    if (u) navigate(getDashboardPathForRole(role));
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <PublicNavbar variant="dark" />

      <main className="flex-1">
        {/* DARK ARCHITECTURAL HERO */}
        <section className="relative bg-[#050a14] text-white overflow-hidden">
          <div className="absolute inset-0 bg-arch-grid-dark pointer-events-none" />
          <div className="absolute inset-0 hero-radial-glow pointer-events-none" />

          <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-22 lg:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Narrative */}
              <div className="lg:col-span-6">
                <p className="text-[13px] font-medium text-indigo-300 mb-5">
                  Digital Product Identity Infrastructure
                </p>
                <h1 className="text-[clamp(2.5rem,4.6vw,4rem)] font-bold tracking-[-0.035em] leading-[1.06] text-white font-display">
                  Every Product Has a Story. Give It a Digital Identity.
                </h1>
                <p className="mt-6 text-[16px] sm:text-[17px] text-slate-300 leading-[1.65] max-w-xl">
                  Track, verify, and manage every product throughout its lifecycle with a unique
                  digital identity, QR verification endpoint, warranty schedule, and transfer ledger.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <Link
                    to={user ? getDashboardPathForRole(user.role) : '/register'}
                    className="h-12 px-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 whitespace-nowrap"
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/verify/PP-2026-1001"
                    className="h-12 px-6 inline-flex items-center gap-2 text-sm font-semibold text-white bg-white/8 border border-white/20 rounded-lg hover:bg-white/14 whitespace-nowrap"
                  >
                    <QrCode className="w-4 h-4 text-indigo-300" />
                    Verify a Product
                  </Link>
                </div>

                {/* Quick inline lookup */}
                <form
                  onSubmit={handleHeroVerify}
                  className="mt-9 max-w-md flex items-center gap-2 p-1.5 rounded-xl bg-white/6 border border-white/12 backdrop-blur"
                >
                  <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
                  <input
                    type="text"
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    placeholder="Enter ID or serial (e.g. PP-2026-1001)"
                    className="flex-1 bg-transparent text-xs font-mono text-white placeholder:text-slate-400 focus:outline-none px-1 h-8"
                  />
                  <button
                    type="submit"
                    className="h-8 px-3.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    Check
                  </button>
                </form>
              </div>

              {/* Right Hardware & Passport Visual */}
              <div className="lg:col-span-6 relative">
                <div className="rounded-2xl overflow-hidden border border-white/12 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.8)] bg-slate-900">
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={PRODUCT_IMAGES.hero}
                      alt="Precision machined hardware showcasing ProductPass digital product identity"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050a14] via-[#050a14]/20 to-transparent" />
                  </div>

                  {/* Embedded Passport Readout Strip */}
                  <div className="bg-[#0b1324] border-t border-white/10 p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="bg-white p-1.5 rounded-lg shrink-0">
                        <QRCodeSVG
                          value={getVerificationUrl('PP-2026-1001')}
                          size={48}
                          level="M"
                          fgColor="#050a14"
                          bgColor="#ffffff"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono text-indigo-300">PP-2026-1001</p>
                        <p className="text-sm font-semibold text-white truncate">
                          NordicBook Pro 14 M4
                        </p>
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          Nordic Compute · SN {maskSerialNumber('NCBP4X910284')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </div>
                      <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                        Warranty to Feb 2028
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Partner Brands & Key Counts */}
            <div className="mt-16 pt-8 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <span className="text-xs text-slate-500">Registered manufacturers</span>
                {PARTNER_BRANDS.map((brand) => (
                  <span
                    key={brand}
                    className="text-sm font-semibold tracking-tight text-slate-300 font-display"
                  >
                    {brand}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-8 text-xs shrink-0">
                <div>
                  <span className="text-lg font-bold text-white tabular-nums font-display">
                    {products.length}
                  </span>
                  <span className="text-slate-400 ml-2">units indexed</span>
                </div>
                <div>
                  <span className="text-lg font-bold text-white tabular-nums font-display">
                    {totalScans}
                  </span>
                  <span className="text-slate-400 ml-2">verifications</span>
                </div>
                <div>
                  <span className="text-lg font-bold text-white tabular-nums font-display">
                    {activeWarrantiesCount}
                  </span>
                  <span className="text-slate-400 ml-2">warranties active</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE PRODUCT PASSPORT WORKBENCH */}
        <section id="passport-preview" className="bg-slate-50 border-b border-slate-200 bg-arch-grid-light">
          <div className="max-w-7xl mx-auto px-6 py-24">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold text-indigo-600 mb-2">Interactive Registry</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 font-display">
                Inspect a live digital product passport
              </h2>
              <p className="text-[15px] text-slate-600 mt-3 leading-relaxed">
                Select any serialized record below to preview how ProductPass presents authenticity,
                warranty coverage, and service metadata without exposing private owner data.
              </p>
            </div>

            {/* Segmented Product Selector */}
            <div className="flex flex-wrap gap-2 mb-6">
              {showcaseProducts.map((p) => {
                const isSelected = p.id === activeProduct?.id;
                const isFlagged = p.registrationStatus === 'Flagged';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveId(p.id)}
                    className={`h-10 px-4 rounded-lg text-xs font-semibold cursor-pointer border whitespace-nowrap ${
                      isSelected
                        ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-mono mr-2 opacity-70">{p.id.slice(-4)}</span>
                    {p.name}
                    {isFlagged && (
                      <span
                        className={`ml-2 text-[11px] font-medium ${
                          isSelected ? 'text-rose-300' : 'text-rose-600'
                        }`}
                      >
                        Flagged
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Showcase Passport Card */}
            {activeProduct && (
              <div className="surface-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                {/* Media Column */}
                <div className="lg:col-span-5 bg-slate-100 relative min-h-[280px] flex flex-col">
                  <ProductImage
                    src={activeProduct.imageUrl}
                    alt={activeProduct.name}
                    category={activeProduct.category}
                    className="w-full h-full min-h-[280px] lg:min-h-full"
                  />
                </div>

                {/* Spec Column */}
                <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4 flex-wrap pb-5 border-b border-slate-200">
                      <div>
                        <p className="text-xs text-slate-500">
                          {activeProduct.brand} · {activeProduct.category} ·{' '}
                          <span className="font-mono">{activeProduct.modelNumber}</span>
                        </p>
                        <h3 className="text-2xl font-bold text-slate-950 mt-1 font-display">
                          {activeProduct.name}
                        </h3>
                      </div>

                      {activeProduct.registrationStatus === 'Flagged' ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
                          <ShieldAlert className="w-4 h-4" />
                          Suspicious Identity
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4" />
                          Verified Product
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 mt-5 leading-relaxed">
                      {activeProduct.description}
                    </p>

                    <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-5 text-xs">
                      <div>
                        <dt className="text-slate-500">Identity ID</dt>
                        <dd className="font-mono font-semibold text-slate-950 mt-1">
                          {activeProduct.id}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Serial (Masked)</dt>
                        <dd className="font-mono text-slate-900 mt-1">
                          {maskSerialNumber(activeProduct.serialNumber)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Manufactured</dt>
                        <dd className="font-medium text-slate-900 tabular-nums mt-1">
                          {formatDate(activeProduct.manufacturingDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Service Logs</dt>
                        <dd className="font-medium text-slate-900 tabular-nums mt-1">
                          {activeServiceCount} {activeServiceCount === 1 ? 'record' : 'records'}
                        </dd>
                      </div>
                    </dl>

                    {/* Warranty Meter */}
                    <div className="mt-6 pt-5 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <StatusBadge status={activeWarrantyState} />
                        <span className="text-slate-500 tabular-nums">
                          {activeWarrantyDays < 0
                            ? `Ended ${formatDate(activeProduct.warrantyEndDate)}`
                            : `${activeWarrantyDays} days left · ends ${formatDate(
                                activeProduct.warrantyEndDate
                              )}`}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            activeWarrantyState === 'Expired'
                              ? 'bg-rose-500'
                              : activeWarrantyState === 'Expiring Soon'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${activeWarrantyPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="mt-7 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-1 border border-slate-200 rounded-md">
                        <QRCodeSVG
                          value={getVerificationUrl(activeProduct.id)}
                          size={44}
                          level="M"
                          fgColor="#050a14"
                        />
                      </div>
                      <div className="text-xs text-slate-500">
                        <div className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Lock className="w-3 h-3" />
                          Owner privacy protected
                        </div>
                        <div className="mt-0.5 tabular-nums">
                          {activeProduct.verificationCount} authenticity checks recorded
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/verify/${encodeURIComponent(activeProduct.id)}`}
                      className="h-10 px-5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 whitespace-nowrap"
                    >
                      Open Public Report
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CAPABILITIES ASYMMETRIC BENTO */}
        <section id="capabilities" className="max-w-7xl mx-auto px-6 py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-indigo-600 mb-2">Platform Capabilities</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 font-display">
                Everything required to govern physical products at scale
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
              Built for electronics makers, imaging brands, networking fleets, and high-value
              commercial appliances.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Large Feature 1 */}
            <div className="md:col-span-7 surface-card rounded-2xl p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-950 text-white flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-semibold text-slate-950 mt-5 font-display">
                  QR Code Issuance & Camera Verification
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 max-w-lg leading-relaxed">
                  Every product registered in the platform receives a permanent verification URL,
                  downloadable high-DPI PNG label, print-ready layout, and real-time browser camera
                  scanning with manual serial fallback.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-3.5">
                <ProductImage
                  src={PRODUCT_IMAGES.laptop}
                  alt="Laptop registry photo"
                  category="Laptops"
                  className="w-full h-28 rounded-xl"
                />
                <ProductImage
                  src={PRODUCT_IMAGES.smartphone}
                  alt="Smartphone registry photo"
                  category="Smartphones"
                  className="w-full h-28 rounded-xl"
                />
                <ProductImage
                  src={PRODUCT_IMAGES.headphones}
                  alt="Headphones registry photo"
                  category="Audio"
                  className="w-full h-28 rounded-xl"
                />
              </div>
            </div>

            {/* Tall Feature 2 */}
            <div className="md:col-span-5 bg-[#070e1d] text-white rounded-2xl p-8 flex flex-col justify-between border border-slate-800">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-semibold text-white mt-5 font-display">
                  Automated Warranty Governance
                </h3>
                <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
                  Track start dates, duration windows, and expiration countdowns across every unit.
                  Proactively flag expiring warranties 60 days ahead of renewal.
                </p>
              </div>
              <div className="mt-8 space-y-4 pt-6 border-t border-white/10">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Active Coverage</span>
                    <span className="text-emerald-400 tabular-nums font-mono">15 units</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-400 rounded-full w-[75%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Expiring Within 60 Days</span>
                    <span className="text-amber-400 tabular-nums font-mono">2 units</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full w-[16%]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Expired</span>
                    <span className="text-rose-400 tabular-nums font-mono">3 units</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-400 rounded-full w-[15%]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row 2 balanced cards */}
            <div className="md:col-span-6 surface-card rounded-2xl p-8">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-950 mt-5 font-display">
                Verified Ownership Transfers
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Current owners submit email-based handoffs that recipients explicitly accept or
                reject. Previous ownership entries stay archived in an auditable timeline.
              </p>
            </div>

            <div className="md:col-span-6 surface-card rounded-2xl p-8">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-950 mt-5 font-display">
                Authorized Service Center Ledger
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Repair labs look up products by serial number, log diagnostics, document replacement
                parts and costs, and update ticket status from Pending through Completed.
              </p>
            </div>
          </div>
        </section>

        {/* DARK LIFECYCLE STEPS */}
        <section id="lifecycle" className="bg-[#070e1d] text-white border-y border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-24">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-semibold text-indigo-300 mb-2">Lifecycle Architecture</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white font-display">
                From assembly line registration to verified resale
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 border-t border-white/15 pt-10">
              {[
                {
                  step: '01.',
                  title: 'Register Hardware',
                  copy: 'Capture brand, model, serial number, manufacturing date, and warranty term in seconds.',
                },
                {
                  step: '02.',
                  title: 'Issue QR Identity',
                  copy: 'Generate a unique ProductPass code ready for packaging download or thermal label printing.',
                },
                {
                  step: '03.',
                  title: 'Verify & Service',
                  copy: 'Buyers authenticate units publicly while authorized technicians log repairs and parts.',
                },
                {
                  step: '04.',
                  title: 'Transfer Custody',
                  copy: 'Send ownership transfer requests to new owners while retaining complete provenance.',
                },
              ].map((item) => (
                <div key={item.step} className="pr-2">
                  <span className="font-mono text-xs font-semibold text-indigo-300">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-semibold text-white mt-3 font-display">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2.5 leading-relaxed">{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ROLE WORKSPACES */}
        <section id="roles" className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-indigo-600 mb-2">Role-Based Workspaces</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 font-display">
              Tailored consoles for every stakeholder
            </h2>
            <p className="text-[15px] text-slate-600 mt-3 leading-relaxed">
              Launch any role workspace directly with preloaded sample records and full interactive
              workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                role: 'admin' as const,
                title: 'Administrators',
                icon: LayoutGrid,
                desc: 'Platform analytics, category governance, user management, and flagged serial review.',
              },
              {
                role: 'manufacturer' as const,
                title: 'Manufacturers',
                icon: Building2,
                desc: 'Register products, issue printable QR labels, and monitor authenticity scan activity.',
              },
              {
                role: 'customer' as const,
                title: 'Customers',
                icon: UserCheck,
                desc: 'View owned hardware, check warranties, scan QR codes, and transfer product ownership.',
              },
              {
                role: 'service' as const,
                title: 'Service Centers',
                icon: Wrench,
                desc: 'Search serial numbers, record diagnostics, update repair status, and log parts costs.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="surface-card-hover rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-950 mt-4 font-display">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openRoleDemo(item.role)}
                    className="mt-6 pt-4 border-t border-slate-100 w-full flex items-center justify-between text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    <span>Launch demo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CALL TO ACTION */}
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <div className="relative rounded-3xl bg-[#050a14] text-white overflow-hidden px-8 py-16 sm:px-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-slate-800">
            <div className="absolute inset-0 bg-arch-grid-dark opacity-60 pointer-events-none" />
            <div className="absolute inset-0 hero-radial-glow opacity-80 pointer-events-none" />

            <div className="relative max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight font-display">
                Give every product a verifiable digital identity.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                Start registering hardware, generating QR codes, and managing warranties in minutes.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="h-12 px-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/verify/PP-2026-1001"
                className="h-12 px-6 inline-flex items-center text-sm font-semibold text-white border border-white/25 rounded-lg hover:bg-white/10 whitespace-nowrap"
              >
                Verify a Product
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
