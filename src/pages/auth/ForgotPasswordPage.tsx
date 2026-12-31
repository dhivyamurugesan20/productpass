import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ForgotPasswordPage() {
  const { users } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) {
      setError('No account matches that email in the local demo registry.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#050a14] bg-arch-grid-dark flex flex-col justify-center py-12 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 hero-radial-glow pointer-events-none" />

      <div className="relative z-10 max-w-md w-full mx-auto">
        <div className="mb-8 text-center">
          <Link to="/" className="text-xl font-bold tracking-[-0.03em] text-white font-display">
            ProductPass
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-9 shadow-2xl">
          {submitted ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h1 className="text-xl font-bold text-slate-950 font-display">
                Reset instructions sent
              </h1>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                For <span className="font-semibold text-slate-900">{email}</span>, you can sign in
                immediately using demo password{' '}
                <span className="font-mono text-slate-900">password123</span>.
              </p>
              <Link
                to="/login"
                className="mt-6 h-11 px-6 inline-flex items-center justify-center text-sm font-semibold text-white bg-slate-950 rounded-xl hover:bg-slate-800"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-slate-950 font-display">Reset password</h1>
              <p className="text-sm text-slate-500 mt-1.5">
                Enter your registered account email to receive recovery instructions.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maya.patel@example.com"
                    className="w-full h-11 px-3.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 text-sm font-semibold text-white bg-slate-950 rounded-xl hover:bg-slate-800 cursor-pointer"
                >
                  Send Reset Link
                </button>
              </form>

              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
