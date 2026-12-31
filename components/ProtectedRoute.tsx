'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

export default function ProtectedRoute({
  children,
  allowedRole,
}: {
  children: React.ReactNode;
  allowedRole: 'student' | 'admin';
}) {
  const { isLoggedIn, user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isLoggedIn || !user) {
        router.replace('/login');
      } else if (user.role !== allowedRole) {
        if (user.role === 'admin') {
          router.replace('/admin/dashboard');
        } else if (user.role === 'student') {
          router.replace(user.hasPaid ? '/student/dashboard' : '/payment');
        } else {
          router.replace('/login');
        }
      } else if (allowedRole === 'student' && !user.hasPaid) {
        router.replace('/payment');
      }
    }
  }, [isLoggedIn, user, loading, allowedRole, router]);

  if (
    loading ||
    !isLoggedIn ||
    !user ||
    user.role !== allowedRole ||
    (allowedRole === 'student' && !user.hasPaid)
  ) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-t-[#0264E2] border-slate-200 rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
