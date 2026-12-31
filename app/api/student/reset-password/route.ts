import bcrypt from 'bcryptjs';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { revokeAllUserSessions } from '@/lib/utils/auth';
import { getPasswordFingerprint, verifyToken } from '@/lib/utils/jwt';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    let payload: any;
    try {
      payload = verifyToken(token);
    } catch {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    if (payload.type !== 'reset' || !payload.email || !payload.pwdSig) {
      return res.status(400).json({ error: 'Invalid token type' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, password_hash FROM involtrix_internship_students WHERE email = ?',
      [payload.email]
    );
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Student not found' });
    }

    const student = rows[0];
    if (getPasswordFingerprint(student.password_hash) !== payload.pwdSig) {
      return res.status(400).json({ error: 'This reset link has already been used or expired.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    await pool.query(
      'UPDATE involtrix_internship_students SET password_hash = ? WHERE id = ?',
      [password_hash, student.id]
    );
    await revokeAllUserSessions('student', student.id);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
