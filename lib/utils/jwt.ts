import crypto from 'crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 32) {
    throw new Error('JWT_SECRET must be configured and at least 32 characters long.');
  }
  return secret.trim();
}

export function signToken(payload: Record<string, any>, expiresIn: SignOptions['expiresIn']): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyToken<T = any>(token: string): T {
  return jwt.verify(token, getJwtSecret()) as T;
}

export function getPasswordFingerprint(passwordHash: string): string {
  return crypto.createHash('sha256').update(passwordHash).digest('hex').slice(0, 16);
}
