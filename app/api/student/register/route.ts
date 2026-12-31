import bcrypt from 'bcryptjs';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { createMailTransporter, getMailFrom, getSiteUrl } from '@/lib/utils/mail';
import { signToken } from '@/lib/utils/jwt';
import { checkRateLimit, escapeHtml, getRateLimitKey, validateImageUpload } from '@/lib/utils/security';
import { BRAND } from '@/lib/brand';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    if (!checkRateLimit(getRateLimitKey(req, 'register'), 10, 15 * 60 * 1000)) {
      return res.status(429).json({ error: 'Too many registration attempts. Please try again later.' });
    }

    const { name, email, phone, dob, college, address, domain, password, referral_code } = req.body;
    const photo = req.file;

    if (!name || !email || !phone || !dob || !college || !address || !domain || !password || !photo) {
      return res.status(400).json({ error: 'All fields and photo are required' });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const photoError = validateImageUpload(photo);
    if (photoError) {
      return res.status(400).json({ error: photoError });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM involtrix_internship_students WHERE email = ?',
      [cleanEmail]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const [domains] = await pool.query<RowDataPacket[]>(
      'SELECT id, required_tasks FROM involtrix_internship_domains WHERE name = ? AND is_active = 1',
      [domain]
    );
    if (domains.length === 0) {
      return res.status(400).json({ error: 'Invalid domain' });
    }
    const domain_id = domains[0].id;
    const required_tasks = Math.max(1, Number(domains[0].required_tasks) || 2);

    let referred_by_id: number | null = null;
    if (referral_code && typeof referral_code === 'string' && referral_code.trim()) {
      const [referrers] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM involtrix_internship_students WHERE referral_code = ?',
        [referral_code.trim().toUpperCase()]
      );
      if (referrers.length > 0) {
        referred_by_id = referrers[0].id;
      }
    }

    let new_referral_code = '';
    let isUnique = false;
    while (!isUnique) {
      new_referral_code = `${BRAND.codePrefix}-` + Math.random().toString(36).substring(2, 8).toUpperCase();
      const [check] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM involtrix_internship_students WHERE referral_code = ?',
        [new_referral_code]
      );
      if (check.length === 0) {
        isUnique = true;
      }
    }

    // Persist validated image only after all validation checks pass
    await req.persistFile();
    const password_hash = await bcrypt.hash(password, 10);
    const photo_path = photo.path.startsWith('http') ? photo.path : `/uploads/profile/${photo.filename}`;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO involtrix_internship_students
       (domain_id, name, email, phone, dob, college, address, photo_path, password_hash, email_verified, status, referral_code, referred_by_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'active', ?, ?)`,
      [domain_id, String(name).trim(), cleanEmail, phone, dob, college, address, photo_path, password_hash, new_referral_code, referred_by_id]
    );
    const student_id = result.insertId;

    const [tasks] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM involtrix_internship_tasks WHERE domain_id = ? AND is_active = 1 ORDER BY RAND() LIMIT ?',
      [domain_id, required_tasks]
    );
    for (const task of tasks) {
      await pool.query(
        'INSERT INTO involtrix_internship_student_tasks (student_id, task_id) VALUES (?, ?)',
        [student_id, task.id]
      );
      await pool.query(
        'INSERT INTO involtrix_internship_task_submissions (student_id, task_id, status) VALUES (?, ?, ?)',
        [student_id, task.id, 'pending']
      );
    }

    const token = signToken({ email: cleanEmail, type: 'verify' }, '1d');
    const transporter = createMailTransporter();
    const verifyUrl = `${getSiteUrl(req)}/verify-email?token=${token}`;

    try {
      await transporter.sendMail({
        from: getMailFrom(),
        to: cleanEmail,
        subject: `Verify your ${BRAND.fullName} Internship account`,
        html: `<p>Hello ${escapeHtml(String(name).trim())},</p>
               <p>Please click the link below to verify your email address for the ${BRAND.fullName} Internship Program:</p>
               <p><a href="${verifyUrl}">${verifyUrl}</a></p>
               <p>After verifying your email, log in and complete your internship registration payment to access the student portal.</p>`,
      });
    } catch (emailErr) {
      console.error('Failed to send verification email:', emailErr);
    }

    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify email.',
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
