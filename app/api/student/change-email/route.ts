import bcrypt from 'bcryptjs';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { revokeAllUserSessions } from '@/lib/utils/auth';
import { createMailTransporter, getMailFrom, getSiteUrl } from '@/lib/utils/mail';
import { signToken } from '@/lib/utils/jwt';
import { checkRateLimit, escapeHtml, getRateLimitKey } from '@/lib/utils/security';
import { BRAND } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const { currentEmail, password, newEmail } = req.body;

    if (!currentEmail || !password || !newEmail) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const cleanCurrent = String(currentEmail).trim().toLowerCase();
    const cleanNew = String(newEmail).trim().toLowerCase();
    if (!checkRateLimit(getRateLimitKey(req, 'change_email', cleanCurrent), 5, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM involtrix_internship_students WHERE email = ?',
      [cleanCurrent]
    );
    const student = rows[0];

    if (!student) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, student.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM involtrix_internship_students WHERE email = ? AND id != ?',
      [cleanNew, student.id]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    await pool.query(
      'UPDATE involtrix_internship_students SET email = ?, email_verified = 0 WHERE id = ?',
      [cleanNew, student.id]
    );
    await revokeAllUserSessions('student', student.id);

    const token = signToken({ email: cleanNew, type: 'verify' }, '1d');
    const transporter = createMailTransporter();
    const verifyUrl = `${getSiteUrl(req)}/verify-email?token=${token}`;

    try {
      await transporter.sendMail({
        from: getMailFrom(),
        to: cleanNew,
        subject: `Verify your new ${BRAND.fullName} Internship account email`,
        html: `<p>Hello ${escapeHtml(student.name)},</p>
               <p>You recently changed your email. Please click the link below to verify your new email address:</p>
               <p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
      });
    } catch (emailErr) {
      console.error('Failed to send verification email:', emailErr);
    }

    return res.status(200).json({ success: true, email: cleanNew });
  } catch (error) {
    console.error('Change email error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
