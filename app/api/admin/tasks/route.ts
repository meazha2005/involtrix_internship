import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export const GET = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT t.id, t.domain_id, t.title, t.description, t.sort_order, t.is_active, d.name as domain_name
       FROM involtrix_internship_tasks t
       JOIN involtrix_internship_domains d ON t.domain_id = d.id
       WHERE t.is_active = 1`
    );
    return res.status(200).json({ tasks: rows });
  } catch (error) {
    console.error('Fetch tasks error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export const POST = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { domain_id, title, description } = req.body;
    if (!domain_id || !title || !description) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO involtrix_internship_tasks (domain_id, title, description, is_active) VALUES (?, ?, ?, 1)',
      [domain_id, title.trim(), description.trim()]
    );

    return res.status(201).json({
      task: { id: result.insertId.toString(), domain_id, title: title.trim(), description: description.trim() },
    });
  } catch (error) {
    console.error('Add task error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
