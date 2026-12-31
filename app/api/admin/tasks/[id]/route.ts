import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';

export const PUT = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id;
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    await pool.query(
      'UPDATE involtrix_internship_tasks SET title = ?, description = ? WHERE id = ?',
      [title.trim(), description.trim(), id]
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Update task error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export const DELETE = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id;
    await pool.query('UPDATE involtrix_internship_tasks SET is_active = 0 WHERE id = ?', [id]);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete task error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
