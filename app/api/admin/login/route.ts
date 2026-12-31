import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { checkRateLimit, getRateLimitKey } from '@/lib/utils/security';
import { ADMIN_COOKIE_NAME } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!checkRateLimit(getRateLimitKey(req, 'admin_login', cleanEmail), 8, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many login attempts. Please try again in 15 minutes.' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM involtrix_internship_admins WHERE email = ?',
      [cleanEmail]
    );
    const admin = rows[0];

    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, admin.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const sessionId = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);

    await pool.query(
      'INSERT INTO involtrix_internship_sessions (id, user_type, user_id, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
      [sessionId, 'admin', admin.id, req.ip || '', req.headers['user-agent'] || '', expiresAt]
    );

    res.cookie(ADMIN_COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 8 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: 'Logged in successfully',
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
