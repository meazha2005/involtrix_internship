import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { ResultSetHeader } from 'mysql2';

function parseRequiredTasks(value: unknown, fallback = 2): number | null {
  if (value === undefined || value === null || value === '') return fallback;
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 50) return null;
  return num;
}

export const POST = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { name, description, required_tasks } = req.body;
    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    const requiredTasks = parseRequiredTasks(required_tasks, 2);
    if (requiredTasks === null) {
      return res.status(400).json({ error: 'Required tasks must be a whole number between 1 and 50' });
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO involtrix_internship_domains (name, description, required_tasks, is_active) VALUES (?, ?, ?, 1)',
      [String(name).trim(), String(description).trim(), requiredTasks]
    );

    return res.status(201).json({
      domain: {
        id: result.insertId.toString(),
        name: String(name).trim(),
        description: String(description).trim(),
        required_tasks: requiredTasks,
        student_count: 0,
      },
    });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Domain name already exists' });
    }
    console.error('Add domain error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
