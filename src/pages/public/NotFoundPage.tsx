import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicLayout';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-sm font-mono font-semibold text-indigo-600">404</p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-2 font-display">
          Page not found
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-md">
          The page or product route you requested does not exist or may have been moved.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            to="/"
            className="h-10 px-5 inline-flex items-center gap-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            to="/verify/PP-2026-1001"
            className="h-10 px-5 inline-flex items-center text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Verify a Product
          </Link>
        </div>
      </main>
    </div>
  );
}
