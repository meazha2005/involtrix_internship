import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { RowDataPacket } from 'mysql2';
import { formatShortDate } from '@/lib/utils/date';

export const GET = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const [rows] = await pool.query(`
      SELECT
        s.id,
        s.name,
        s.email,
        s.phone,
        s.dob,
        s.college,
        s.address,
        s.photo_path as photo,
        s.status,
        s.email_verified as emailVerified,
        s.certificate_status as certificateStatus,
        UNIX_TIMESTAMP(s.registered_at) * 1000 as registeredAtMs,
        d.name as domain,
        d.required_tasks as requiredTasks,
        (SELECT COUNT(*) FROM involtrix_internship_task_submissions WHERE student_id = s.id AND status = 'accepted') as tasksCompleted,
        EXISTS (
          SELECT 1 FROM involtrix_internship_payments p
          WHERE p.student_id = s.id AND p.status = 'verified'
        ) as hasPaid,
        COALESCE(
          (SELECT p2.status FROM involtrix_internship_payments p2
           WHERE p2.student_id = s.id
           ORDER BY FIELD(p2.status, 'verified', 'pending', 'rejected'), p2.submitted_at DESC
           LIMIT 1),
          'unpaid'
        ) as paymentStatus
      FROM involtrix_internship_students s
      JOIN involtrix_internship_domains d ON s.domain_id = d.id
      ORDER BY s.registered_at DESC
    `);

    const students = (rows as RowDataPacket[]).map((r) => ({
      ...r,
      registeredAt: formatShortDate(Number(r.registeredAtMs)),
    }));

    return res.json({ students });
  } catch (error) {
    console.error('Error fetching students:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
