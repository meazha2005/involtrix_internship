'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle,
  Lock,
  ShieldCheck,
  AlertCircle,
  XCircle,
  LogOut,
  ArrowRight,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { BRAND } from '@/lib/brand';
import BrandLogo from '@/components/BrandLogo';

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}
interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
}
interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: { error: { description: string } }) => void) => void;
}

interface PaymentStatusData {
  student: {
    id: number;
    name: string;
    email: string;
    phone: string;
    domain: string;
    requiredTasks: number;
    hasPaid: boolean;
    hasReferrer: boolean;
    verifiedReferralsCount: number;
  };
  pricing: {
    baseAmount: number;
    discount: number;
    finalPrice: number;
  };
  payment: {
    id: number;
    amount: string;
    razorpay_order_id: string;
    razorpay_payment_id: string | null;
    status: 'pending' | 'verified' | 'rejected';
    rejection_reason: string | null;
    submitted_at: string;
  } | null;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PaymentGatePage() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<PaymentStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/student/payment-status', { cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/login');
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to load payment status.');
        return;
      }
      setData(json);
      if (json.student?.hasPaid) {
        await refreshUser();
        router.replace('/student/dashboard');
      }
    } catch {
      setError('Unable to reach server. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, [refreshUser, router]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role === 'admin') {
      router.replace('/admin/dashboard');
      return;
    }
    if (user.hasPaid) {
      router.replace('/student/dashboard');
      return;
    }
    loadStatus();
  }, [authLoading, user, router, loadStatus]);

  const handlePay = async () => {
    setError('');
    setPaying(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError('Failed to load payment gateway. Please check your internet connection.');
        setPaying(false);
        return;
      }

      const orderRes = await fetch('/api/student/create-order', { method: 'POST' });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        if (orderData.alreadyPaid) {
          setSuccess(true);
          await refreshUser();
          setTimeout(() => router.replace('/student/dashboard'), 900);
        } else {
          setError(orderData.error || 'Failed to initiate payment. Please try again.');
        }
        setPaying(false);
        return;
      }

      const rawPhone = data?.student?.phone || '';
      const digits = rawPhone.replace(/\D/g, '');
      const contact =
        digits.length === 10
          ? `+91${digits}`
          : digits.length === 12 && digits.startsWith('91')
            ? `+${digits}`
            : rawPhone;

      const rzp = new window.Razorpay({
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: BRAND.name,
        description: 'Internship Registration Fee',
        order_id: orderData.order_id,
        prefill: {
          name: data?.student?.name || user?.name || '',
          email: data?.student?.email || user?.email || '',
          contact,
        },
        theme: { color: BRAND.primary },
        handler: async (response: RazorpayResponse) => {
          try {
            const verifyRes = await fetch('/api/student/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              setSuccess(true);
              await refreshUser();
              setTimeout(() => router.replace('/student/dashboard'), 900);
            } else {
              setError(
                verifyData.error ||
                  `Payment verification failed. Save payment ID: ${response.razorpay_payment_id}`
              );
            }
          } catch {
            setError(
              `Verification error. Please contact support with payment ID: ${response.razorpay_payment_id}`
            );
          } finally {
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      });

      rzp.on('payment.failed', (resp) => {
        setError('Payment failed: ' + (resp.error?.description || 'Unknown error'));
        setPaying(false);
      });
      rzp.open();
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setPaying(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#F4F7FC' }}>
        <div
          className="w-8 h-8 border-4 border-slate-200 rounded-full animate-spin"
          style={{ borderTopColor: BRAND.primary }}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#F4F7FC' }}>
        <div className="bg-white rounded-2xl shadow-xl border border-[#E2EAF5] p-8 max-w-md w-full text-center">
          <AlertCircle size={32} className="text-red-500 mx-auto mb-3" />
          <p className="text-sm text-red-700 mb-5">{error || 'Unable to load payment details.'}</p>
          <button
            onClick={handleLogout}
            className="text-sm font-semibold hover:underline"
            style={{ color: BRAND.primary }}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  const { student, pricing, payment } = data;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
      style={{ background: '#F4F7FC' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-xl"
      >
        {/* Logo */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex justify-center">
            <BrandLogo variant="light" size="md" />
          </Link>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 text-xs font-semibold mb-6 flex-wrap">
          <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
            <CheckCircle size={12} /> Registered
          </span>
          <span className="text-slate-300">→</span>
          <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
            <CheckCircle size={12} /> Email Verified
          </span>
          <span className="text-slate-300">→</span>
          <span
            className="inline-flex items-center gap-1 text-white px-2.5 py-1 rounded-full"
            style={{ background: BRAND.gradient }}
          >
            <CreditCard size={12} /> Payment
          </span>
          <span className="text-slate-300">→</span>
          <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
            <Lock size={12} /> Portal Access
          </span>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-[#E2EAF5] overflow-hidden">
          <div className="h-1.5 w-full" style={{ background: BRAND.gradientH }} />

          <div className="p-8 md:p-9">
            <div className="text-center mb-6">
              <div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ background: `${BRAND.primary}12` }}
              >
                {success ? (
                  <CheckCircle size={32} className="text-green-500" />
                ) : (
                  <ShieldCheck size={32} style={{ color: BRAND.primary }} />
                )}
              </div>
              <h1
                className="text-2xl font-bold text-[#031430]"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {success ? 'Payment Verified!' : 'Complete Registration Payment'}
              </h1>
              <p className="text-slate-500 text-sm mt-2">
                {success
                  ? 'Taking you into your internship portal…'
                  : 'Complete your one-time internship fee payment to unlock full access to your portal, tasks, mentor chat, and certificate.'}
              </p>
            </div>

            {/* Rejection banner */}
            {payment?.status === 'rejected' && !success && (
              <div className="mb-5 p-4 rounded-xl border border-red-200 bg-red-50 flex items-start gap-3">
                <XCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Previous Payment Rejected</p>
                  <p className="text-xs text-red-700 mt-1">
                    {payment.rejection_reason ||
                      'Your previous payment was rejected by admin. Please complete payment below to enter your portal.'}
                  </p>
                </div>
              </div>
            )}

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-5 p-4 rounded-xl border border-red-200 bg-red-50 flex items-start gap-3"
                >
                  <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Student & domain summary */}
            <div className="bg-[#F7FAFF] rounded-xl p-5 border border-[#E2EAF5] mb-5 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Student</span>
                <span className="font-semibold text-[#031430] text-right">{student.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Email</span>
                <span className="font-medium text-slate-700 text-right truncate">{student.email}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Domain</span>
                <span className="font-semibold text-right" style={{ color: BRAND.primary }}>
                  {student.domain}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Required Tasks</span>
                <span className="font-semibold text-[#031430]">
                  {student.requiredTasks} {student.requiredTasks === 1 ? 'task' : 'tasks'}
                </span>
              </div>
            </div>

            {/* Pricing breakdown */}
            <div className="rounded-xl p-5 border border-[#E2EAF5] mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Internship Program Fee</span>
                <span className="font-semibold text-[#031430]">₹{pricing.baseAmount}</span>
              </div>
              {pricing.discount > 0 && (
                <>
                  <div className="flex justify-between text-green-600">
                    <span>Referral Discount</span>
                    <span className="font-semibold">-₹{pricing.discount}</span>
                  </div>
                  <div className="text-xs text-slate-500 pl-1 space-y-0.5">
                    {student.hasReferrer && <p>• Referral code bonus: -₹{BRAND.referralDiscount}</p>}
                    {student.verifiedReferralsCount > 0 && (
                      <p>
                        • {Math.min(BRAND.maxReferrals, student.verifiedReferralsCount)} verified{' '}
                        {student.verifiedReferralsCount === 1 ? 'referral' : 'referrals'}: -₹
                        {Math.min(BRAND.maxReferrals, student.verifiedReferralsCount) *
                          BRAND.referralDiscount}
                      </p>
                    )}
                  </div>
                </>
              )}
              <div className="pt-3 mt-2 border-t border-slate-100 flex justify-between items-center">
                <span className="font-bold text-[#031430]">Total Payable</span>
                <span
                  className="text-2xl font-bold"
                  style={{ color: BRAND.primary, fontFamily: 'var(--font-heading)' }}
                >
                  ₹{pricing.finalPrice}
                </span>
              </div>
            </div>

            {!success && (
              <button
                onClick={handlePay}
                disabled={paying}
                className="w-full py-4 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60"
                style={{
                  background: BRAND.gradient,
                  fontFamily: 'var(--font-heading)',
                  letterSpacing: '0.04em',
                }}
              >
                {paying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing Payment…
                  </>
                ) : (
                  <>
                    Pay ₹{pricing.finalPrice} &amp; Enter Portal
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            )}

            <p className="text-center text-xs text-slate-400 mt-4">
              Secured by Razorpay · Portal unlocks automatically once payment is captured and verified.
            </p>
          </div>

          <div className="px-8 py-4 bg-[#F7FAFF] border-t border-[#E2EAF5] flex items-center justify-between text-xs text-slate-500">
            <span>Need help? {BRAND.email}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#031430] transition-colors"
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
