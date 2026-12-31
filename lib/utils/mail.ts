import nodemailer from 'nodemailer';
import { BRAND } from '@/lib/brand';

export function createMailTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  });
}

export function getMailFrom(): string {
  if (process.env.SMTP_FROM) return process.env.SMTP_FROM;
  const addr = process.env.SMTP_USER || BRAND.email;
  return `"${BRAND.name}" <${addr}>`;
}

export function getSiteUrl(req: any): string {
  const envUrl = process.env.PUBLIC_URL || process.env.SITE_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');

  const host = (req.get?.('x-forwarded-host') || req.get?.('host') || 'localhost:3002')
    .split(',')[0]
    .trim();
  const forwardedProto = req.get?.('x-forwarded-proto')?.split(',')[0]?.trim();

  let proto = forwardedProto;
  if (!proto) {
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    proto = isLocal ? 'http' : 'https';
  }
  return `${proto}://${host}`;
}
