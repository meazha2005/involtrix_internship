import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { createMailTransporter, getMailFrom, getSiteUrl } from '@/lib/utils/mail';
import { getPasswordFingerprint, signToken } from '@/lib/utils/jwt';
import { checkRateLimit, escapeHtml, getRateLimitKey } from '@/lib/utils/security';
import { BRAND } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const cleanEmail = String(email).trim().toLowerCase();
    if (!checkRateLimit(getRateLimitKey(req, 'forgot_password', cleanEmail), 5, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, password_hash FROM involtrix_internship_students WHERE email = ?',
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'If your email is registered, you will receive a reset link.',
      });
    }

    const student = rows[0];
    // Bind token to current password hash fingerprint so it becomes single-use after reset
    const pwdSig = getPasswordFingerprint(student.password_hash);
    const token = signToken({ email: cleanEmail, type: 'reset', pwdSig }, '1h');

    const transporter = createMailTransporter();
    const resetUrl = `${getSiteUrl(req)}/reset-password?token=${token}`;

    try {
      await transporter.sendMail({
        from: getMailFrom(),
        to: cleanEmail,
        subject: `Reset Your ${BRAND.fullName} Password`,
        html: `<p>Hello ${escapeHtml(student.name)},</p>
               <p>We received a request to reset your password. Click the link below to set a new password:</p>
               <p><a href="${resetUrl}">${resetUrl}</a></p>
               <p>If you did not request this, you can safely ignore this email. The link expires in 1 hour and can only be used once.</p>`,
      });
    } catch (emailErr) {
      console.error('Failed to send reset email:', emailErr);
      return res.status(500).json({ error: 'Failed to send reset email. Please try again later.' });
    }

    return res.status(200).json({
      success: true,
      message: 'If your email is registered, you will receive a reset link.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
