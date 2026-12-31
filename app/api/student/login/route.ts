import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { createMailTransporter, getMailFrom, getSiteUrl } from '@/lib/utils/mail';
import { signToken } from '@/lib/utils/jwt';
import { checkRateLimit, escapeHtml, getRateLimitKey } from '@/lib/utils/security';
import { hasStudentPaid } from '@/lib/utils/auth';
import { BRAND, STUDENT_COOKIE_NAME } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!checkRateLimit(getRateLimitKey(req, 'student_login', cleanEmail), 10, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many login attempts. Please try again in 15 minutes.' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT s.*, d.name as domain_name
       FROM involtrix_internship_students s
       JOIN involtrix_internship_domains d ON s.domain_id = d.id
       WHERE s.email = ?`,
      [cleanEmail]
    );
    const student = rows[0];

    if (!student) return res.status(401).json({ error: 'Invalid credentials' });

    const isValid = await bcrypt.compare(password, student.password_hash);
    if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });

    if (student.email_verified === 0) {
      const token = signToken({ email: student.email, type: 'verify' }, '1d');
      const transporter = createMailTransporter();
      const verifyUrl = `${getSiteUrl(req)}/verify-email?token=${token}`;
      try {
        await transporter.sendMail({
          from: getMailFrom(),
          to: student.email,
          subject: `Verify your ${BRAND.fullName} Internship account`,
          html: `<p>Hello ${escapeHtml(student.name)},</p>
                 <p>Please click the link below to verify your email address for the ${BRAND.fullName} Internship Program:</p>
                 <p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
        });
      } catch (emailErr) {
        console.error('Failed to send verification email:', emailErr);
      }
      return res.status(403).json({ error: 'unverified', email: student.email });
    }

    if (student.status === 'blocked') {
      return res.status(403).json({ error: 'Your account has been blocked' });
    }

    const sessionId = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);

    await pool.query(
      'INSERT INTO involtrix_internship_sessions (id, user_type, user_id, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
      [sessionId, 'student', student.id, req.ip || '', req.headers['user-agent'] || '', expiresAt]
    );

    res.cookie(STUDENT_COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 8 * 60 * 60 * 1000,
    });

    const hasPaid = await hasStudentPaid(student.id);

    return res.status(200).json({
      message: 'Logged in successfully',
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        domain_id: student.domain_id,
        domain_name: student.domain_name,
        photo_path: student.photo_path,
        hasPaid,
      },
    });
  } catch (error) {
    console.error('Student login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
