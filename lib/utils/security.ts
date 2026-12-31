import crypto from 'crypto';
import path from 'path';

export function timingSafeHexEqual(a: string, b: string): boolean {
  if (!a || !b || typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

export function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
export const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);

export const ALLOWED_ZIP_MIMES = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
  'multipart/x-zip',
]);

export const BLOCKED_CHAT_EXTS = new Set([
  '.html', '.htm', '.xhtml', '.svg', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx',
  '.php', '.exe', '.msi', '.bat', '.cmd', '.sh', '.ps1', '.vbs', '.scr', '.dll',
]);

export function validateImageUpload(file: { mimetype?: string; originalname?: string; size?: number }): string | null {
  const maxBytes = 5 * 1024 * 1024;
  if (!file.size || file.size > maxBytes) {
    return 'Image file must be 5MB or smaller.';
  }
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_IMAGE_MIMES.has((file.mimetype || '').toLowerCase()) || !ALLOWED_IMAGE_EXTS.has(ext)) {
    return 'Only JPG, PNG, GIF, or WebP images are allowed.';
  }
  return null;
}

export function validateZipUpload(file: { mimetype?: string; originalname?: string; size?: number }): string | null {
  const maxBytes = 25 * 1024 * 1024;
  if (!file.size || file.size > maxBytes) {
    return 'Submission ZIP file must be 25MB or smaller.';
  }
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();
  if (ext !== '.zip' || (mime && !ALLOWED_ZIP_MIMES.has(mime))) {
    return 'Only .zip archive files are allowed.';
  }
  return null;
}

export function validateChatAttachment(file: { originalname?: string; size?: number }): string | null {
  const maxBytes = 15 * 1024 * 1024;
  if (!file.size || file.size > maxBytes) {
    return 'Attachment must be 15MB or smaller.';
  }
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (BLOCKED_CHAT_EXTS.has(ext)) {
    return 'This file type is not allowed for security reasons.';
  }
  return null;
}

// Simple in-memory sliding-window rate limiter (per process)
declare global {
  // eslint-disable-next-line no-var
  var __involtrixRateLimitMap: Map<string, number[]> | undefined;
}

const rateMap = globalThis.__involtrixRateLimitMap || new Map<string, number[]>();
globalThis.__involtrixRateLimitMap = rateMap;

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateMap.get(key) || []).filter((t) => t > cutoff);
  if (timestamps.length >= maxRequests) {
    rateMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateMap.set(key, timestamps);

  // Light opportunistic cleanup so the map stays bounded
  if (rateMap.size > 5000) {
    for (const [k, list] of rateMap.entries()) {
      const fresh = list.filter((t) => t > cutoff);
      if (fresh.length === 0) rateMap.delete(k);
      else rateMap.set(k, fresh);
    }
  }
  return true;
}

export function getRateLimitKey(req: any, bucket: string, extra = ''): string {
  const ip = req.ip || req.headers?.['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  return `${bucket}:${ip}:${extra.toLowerCase()}`;
}
