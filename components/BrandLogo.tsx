'use client';

import { BRAND } from '@/lib/brand';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export default function BrandLogo({
  variant = 'dark',
  size = 'md',
  showSubtitle = true,
  className = '',
}: BrandLogoProps) {
  const iconDims = size === 'sm' ? 28 : size === 'lg' ? 42 : 34;
  const wordClass =
    size === 'sm'
      ? 'text-[15px]'
      : size === 'lg'
        ? 'text-[22px]'
        : 'text-[18px]';
  const subClass =
    size === 'sm'
      ? 'text-[7px] tracking-[0.28em]'
      : size === 'lg'
        ? 'text-[9px] tracking-[0.32em]'
        : 'text-[8px] tracking-[0.3em]';

  const isDark = variant === 'dark';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={BRAND.logoMark}
        alt={`${BRAND.fullName} logo`}
        width={iconDims}
        height={iconDims}
        style={{ width: iconDims, height: iconDims, objectFit: 'contain' }}
        className="flex-shrink-0"
      />
      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-bold tracking-[0.06em] ${wordClass} ${isDark ? 'text-white' : 'text-[#031430]'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          IN
          <span
            style={{
              backgroundImage: 'linear-gradient(155deg, #06F2FF 0%, #00AFFF 45%, #0264E2 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            V
          </span>
          OLTRIX
        </span>
        {showSubtitle && (
          <span className="mt-1 flex items-center gap-1.5">
            <span className="h-[1.5px] w-3 rounded-full" style={{ background: 'linear-gradient(90deg, #06F2FF, #0264E2)' }} />
            <span
              className={`font-semibold ${subClass} ${isDark ? 'text-white/65' : 'text-[#0F2547]/75'}`}
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              TECHNOLOGY
            </span>
            <span className="h-[1.5px] w-3 rounded-full" style={{ background: 'linear-gradient(90deg, #0264E2, #7905C2)' }} />
          </span>
        )}
      </span>
    </span>
  );
}
