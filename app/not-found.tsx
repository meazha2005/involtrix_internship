'use client';

import Link from 'next/link';
import { BRAND } from '@/lib/brand';

export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: BRAND.gradient }}
    >
      <div className="container mx-auto max-w-2xl text-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <h1 className="text-6xl font-bold text-white" style={{ fontFamily: 'var(--font-heading)' }}>
              404
            </h1>
            <h2 className="text-2xl font-semibold text-white/95" style={{ fontFamily: 'var(--font-heading)' }}>
              Page Not Found
            </h2>
            <p className="text-white/85">
              Sorry, the page you&apos;re looking for doesn&apos;t exist or has been moved.
            </p>
          </div>

          <div className="flex justify-center gap-4">
            <Link
              href="/"
              className="px-8 py-3 bg-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all hover:scale-105"
              style={{ color: BRAND.primary }}
            >
              Go Home
            </Link>
            <button
              onClick={() => window.history.back()}
              className="px-8 py-3 bg-white/15 border border-white/40 text-white font-semibold rounded-lg hover:bg-white/25 transition-all"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
