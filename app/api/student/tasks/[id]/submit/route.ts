import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getStudentId } from '@/lib/utils/auth';
import { validateZipUpload } from '@/lib/utils/security';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const studentId = await getStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const taskId = req.params.id;
    const file = req.file;

    if (!file) return res.status(400).json({ error: 'Submission file is required' });

    const zipErr = validateZipUpload(file);
    if (zipErr) return res.status(400).json({ error: zipErr });

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, status FROM involtrix_internship_task_submissions
       WHERE student_id = ? AND task_id = ?
       LIMIT 1`,
      [studentId, taskId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Task not assigned to this student.' });
    }
    if (rows[0].status !== 'pending' && rows[0].status !== 'rejected') {
      return res.status(400).json({
        error: `Cannot resubmit a task that is currently "${rows[0].status}".`,
      });
    }

    // Persist validated ZIP only after ownership & status checks pass
    await req.persistFile();
    const filePath = file.path.startsWith('http') ? file.path : `uploads/submissions/${file.filename}`;

    await pool.query(
      `UPDATE involtrix_internship_task_submissions
       SET status = "submitted", file_path = ?, rejection_reason = NULL, submitted_at = NOW()
       WHERE student_id = ? AND task_id = ? AND status IN ('pending', 'rejected')`,
      [filePath, studentId, taskId]
    );

    return res.status(200).json({ success: true, filePath });
  } catch (error) {
    console.error('Error submitting task:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
