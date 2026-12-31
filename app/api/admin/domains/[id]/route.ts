import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { RowDataPacket } from 'mysql2';

function parseRequiredTasks(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 50) return null;
  return num;
}

export const PUT = handleRoute(async (req, res) => {
  const adminId = await getAdminId(req);
  if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

  const id = req.params.id;
  const { name, description, required_tasks } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Name and description are required' });
  }

  const parsedTasks = parseRequiredTasks(required_tasks);
  if (parsedTasks === null) {
    return res.status(400).json({ error: 'Required tasks must be a whole number between 1 and 50' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existingRows] = await conn.query<RowDataPacket[]>(
      'SELECT required_tasks FROM involtrix_internship_domains WHERE id = ? FOR UPDATE',
      [id]
    );
    if (existingRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Domain not found' });
    }

    const nextRequiredTasks = parsedTasks ?? Number(existingRows[0].required_tasks);

    await conn.query(
      'UPDATE involtrix_internship_domains SET name = ?, description = ?, required_tasks = ? WHERE id = ?',
      [String(name).trim(), String(description).trim(), nextRequiredTasks, id]
    );

    // Keep non-issued students' certificate_status in sync with the new threshold (pay-first flow)
    await conn.query(
      `UPDATE involtrix_internship_students s
       SET s.certificate_status = 'under_review'
       WHERE s.domain_id = ?
         AND s.tasks_completed >= ?
         AND s.certificate_status IN ('locked', 'payment_pending')
         AND EXISTS (
           SELECT 1 FROM involtrix_internship_payments p
           WHERE p.student_id = s.id AND p.status = 'verified'
         )`,
      [id, nextRequiredTasks]
    );
    await conn.query(
      `UPDATE involtrix_internship_students
       SET certificate_status = 'locked'
       WHERE domain_id = ? AND tasks_completed < ? AND certificate_status IN ('payment_pending', 'under_review')`,
      [id, nextRequiredTasks]
    );

    await conn.commit();
    return res.status(200).json({ success: true, required_tasks: nextRequiredTasks });
  } catch (error: any) {
    await conn.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Domain name already exists' });
    }
    console.error('Update domain error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    conn.release();
  }
});

export const DELETE = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const id = req.params.id;
    await pool.query('UPDATE involtrix_internship_domains SET is_active = 0 WHERE id = ?', [id]);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Delete domain error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
