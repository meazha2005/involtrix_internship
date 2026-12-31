import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId, revokeAllUserSessions } from '@/lib/utils/auth';

export const POST = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { id } = req.params;
    const { status } = req.body;

    if (status !== 'active' && status !== 'blocked') {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await pool.query('UPDATE involtrix_internship_students SET status = ? WHERE id = ?', [
      status,
      id,
    ]);

    // Immediately terminate active sessions when blocking a student
    if (status === 'blocked') {
      await revokeAllUserSessions('student', Number(id));
    }

    return res.json({ success: true });
  } catch (error) {
    console.error('Error updating student status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
