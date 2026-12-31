import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { RowDataPacket } from 'mysql2';

export const GET = handleRoute(async (_req, res) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT d.id, d.name, d.description, d.required_tasks, COUNT(s.id) as student_count
      FROM involtrix_internship_domains d
      LEFT JOIN involtrix_internship_students s ON d.id = s.domain_id
      WHERE d.is_active = 1
      GROUP BY d.id
      ORDER BY d.created_at ASC
    `);
    return res.status(200).json({ domains: rows });
  } catch (error) {
    console.error('Fetch domains error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
