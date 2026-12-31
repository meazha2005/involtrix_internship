import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { STUDENT_COOKIE_NAME } from '@/lib/brand';

export const POST = handleRoute(async (req, res) => {
  try {
    const sessionId = req.cookies?.[STUDENT_COOKIE_NAME];
    if (sessionId) {
      await pool.query('DELETE FROM involtrix_internship_sessions WHERE id = ?', [sessionId]);
      res.clearCookie(STUDENT_COOKIE_NAME);
    }
    return res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Student logout error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
