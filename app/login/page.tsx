'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { BRAND } from '@/lib/brand';
import BrandLogo from '@/components/BrandLogo';

export default function LoginPage() {
  const { login, isLoggedIn, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn && user) {
      if (user.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (user.hasPaid) {
        router.push('/student/dashboard');
      } else {
        router.push('/payment');
      }
    }
  }, [isLoggedIn, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (result.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (result.hasPaid) {
        router.push('/student/dashboard');
      } else {
        router.push('/payment');
      }
    } else if (result.error === 'unverified') {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('verify_email', result.email || email);
        sessionStorage.setItem('verify_password', password);
      }
      router.push('/verify-email');
    } else {
      setError(result.error || 'Login failed.');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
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
              <p className="text-slate-500 text-sm mt-3">Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-medium text-[#0F2547] mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30 focus:border-[#0264E2] transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0F2547] mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 pr-12 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0264E2]/30 focus:border-[#0264E2] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <Link
                    href="/forgot-password"
                    className="text-xs hover:underline"
                    style={{ color: BRAND.primary }}
                  >
                    Forgot Password?
                  </Link>
                </div>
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
                  <>
                    <LogIn size={16} />
                    Login
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Don&apos;t have an account?{' '}
              <Link
                href="/register"
                className="font-semibold hover:underline"
                style={{ color: BRAND.primary }}
              >
                Register here
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          © {new Date().getFullYear()} {BRAND.fullName}. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
}
