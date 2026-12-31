import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { createMailTransporter, getMailFrom, getSiteUrl } from '@/lib/utils/mail';
import { signToken } from '@/lib/utils/jwt';
import { checkRateLimit, escapeHtml, getRateLimitKey } from '@/lib/utils/security';
import { BRAND } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const cleanEmail = String(email).trim().toLowerCase();
    if (!checkRateLimit(getRateLimitKey(req, 'resend_verify', cleanEmail), 5, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM involtrix_internship_students WHERE email = ?',
      [cleanEmail]
    );
    const student = rows[0];

    if (!student || student.email_verified === 1) {
      return res.status(200).json({ success: true });
    }

    const token = signToken({ email: cleanEmail, type: 'verify' }, '1d');
    const transporter = createMailTransporter();
    const verifyUrl = `${getSiteUrl(req)}/verify-email?token=${token}`;

    try {
      await transporter.sendMail({
        from: getMailFrom(),
        to: cleanEmail,
        subject: `Verify your ${BRAND.fullName} Internship account`,
        html: `<p>Hello ${escapeHtml(student.name)},</p>
               <p>Please click the link below to verify your email address for the ${BRAND.fullName} Internship Program:</p>
               <p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
      });
    } catch (emailErr) {
      console.error('Failed to send verification email:', emailErr);
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Resend verification error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
