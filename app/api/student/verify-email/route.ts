import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { verifyToken } from '@/lib/utils/jwt';

export const POST = handleRoute(async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Token is required' });

    let payload: any;
    try {
      payload = verifyToken(token);
    } catch {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    if (payload.type && payload.type !== 'verify') {
      return res.status(400).json({ error: 'Invalid token type' });
    }

    const email = payload.email;
    const [result] = await pool.query(
      'UPDATE involtrix_internship_students SET email_verified = 1 WHERE email = ?',
      [email]
    );

    if ((result as any).affectedRows === 0) {
      return res.status(400).json({ error: 'Student not found' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Verify email error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
