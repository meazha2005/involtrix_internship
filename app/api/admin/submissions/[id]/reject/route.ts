import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const submissionId = req.params.id;
    const { reason } = req.body;

    await pool.query(
      'UPDATE involtrix_internship_task_submissions SET status = "rejected", rejection_reason = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
      [reason, adminId, submissionId]
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT student_id FROM involtrix_internship_task_submissions WHERE id = ?',
      [submissionId]
    );
    if (rows.length > 0) {
      const studentId = rows[0].student_id;
      await pool.query(
        `UPDATE involtrix_internship_students SET tasks_completed = (
          SELECT COUNT(*) FROM involtrix_internship_task_submissions WHERE student_id = ? AND status = 'accepted'
        ) WHERE id = ?`,
        [studentId, studentId]
      );
      await pool.query(
        `UPDATE involtrix_internship_students s
         JOIN involtrix_internship_domains d ON d.id = s.domain_id
         SET s.certificate_status = 'locked'
         WHERE s.id = ?
           AND s.tasks_completed < d.required_tasks
           AND s.certificate_status IN ('payment_pending', 'under_review')`,
        [studentId]
      );
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error rejecting submission:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
