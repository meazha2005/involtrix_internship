'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { BRAND } from '@/lib/brand';
import BrandLogo from '@/components/BrandLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/student/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (response.ok) {
        setSent(true);
      } else {
        setError(data.error || 'Failed to send reset link');
      }
    } catch {
      setError('Error connecting to server');
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: '#F4F7FC' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-xl border border-[#E2EAF5] overflow-hidden">
          <div className="h-1.5 w-full" style={{ background: BRAND.gradientH }} />
          <div className="p-8 md:p-10">
            <div className="text-center mb-8">
              <Link href="/" className="inline-flex justify-center">
                <BrandLogo variant="light" size="md" />
              </Link>
            </div>

            {!sent ? (
              <>
                <div className="text-center mb-8">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ background: `${BRAND.primary}15` }}
                  >
                    <Mail size={28} style={{ color: BRAND.primary }} />
                  </div>
                  <h1
                    className="text-2xl font-bold text-[#031430]"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Forgot Password?
                  </h1>
                  <p className="text-slate-500 text-sm mt-2">
                    Enter your registered email and we&apos;ll send you a reset link.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div>
                    <label className="block text-sm font-medium text-[#0F2547] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30 focus:border-[#0264E2] transition-all"
                    />
                  </div>

                  {error && (
                    <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 w-full py-3.5 rounded-lg text-white font-semibold text-sm transition-all hover:opacity-90 disabled:opacity-60"
                    style={{
                      background: BRAND.gradient,
                      fontFamily: 'var(--font-heading)',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      'Send Reset Link'
                    )}
                  </button>
                </form>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-green-50">
                  <CheckCircle size={28} className="text-green-500" />
                </div>
                <h2
                  className="text-xl font-bold text-[#031430] mb-2"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Check Your Email
                </h2>
                <p className="text-slate-500 text-sm mb-6">
                  We&apos;ve sent a password reset link to <strong>{email}</strong>. Please check
                  your inbox.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="text-sm hover:underline"
                  style={{ color: BRAND.primary }}
                >
                  Didn&apos;t receive? Resend
                </button>
              </motion.div>
            )}

            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
              >
                <ArrowLeft size={14} />
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
