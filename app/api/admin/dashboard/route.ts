import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { RowDataPacket } from 'mysql2';
import { formatShortDate } from '@/lib/utils/date';

export const GET = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const [studentStatsRows] = await pool.query<RowDataPacket[]>(`
      SELECT
        COUNT(*) as totalStudents,
        CAST(COALESCE(SUM(status = 'active'), 0) AS UNSIGNED) as activeStudents,
        CAST(COALESCE(SUM(certificate_status = 'issued'), 0) AS UNSIGNED) as certIssued,
        CAST(COALESCE(SUM(EXISTS (
          SELECT 1 FROM involtrix_internship_payments p
          WHERE p.student_id = involtrix_internship_students.id AND p.status = 'verified'
        )), 0) AS UNSIGNED) as paidStudents
      FROM involtrix_internship_students
    `);
    const totalStudents = studentStatsRows[0].totalStudents || 0;
    const activeStudents = studentStatsRows[0].activeStudents || 0;
    const certIssued = studentStatsRows[0].certIssued || 0;
    const paidStudents = studentStatsRows[0].paidStudents || 0;

    const [paymentStatsRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as pendingPayments FROM involtrix_internship_payments WHERE status = 'pending'`
    );
    const pendingPayments = paymentStatsRows[0].pendingPayments || 0;

    const [domainRows] = await pool.query<RowDataPacket[]>(`
      SELECT d.name as domain, COUNT(s.id) as count
      FROM involtrix_internship_domains d
      LEFT JOIN involtrix_internship_students s ON s.domain_id = d.id
      WHERE d.is_active = 1
      GROUP BY d.id
    `);
    const domainCounts = domainRows.reduce((acc, row) => {
      acc[row.domain] = row.count;
      return acc;
    }, {} as Record<string, number>);

    const [taskRows] = await pool.query<RowDataPacket[]>(`
      SELECT
        CAST(COALESCE(SUM(status = 'accepted'), 0) AS UNSIGNED) as acceptedTasks,
        CAST(COALESCE(SUM(status = 'submitted'), 0) AS UNSIGNED) as pendingTasks,
        CAST(COALESCE(SUM(status = 'rejected'), 0) AS UNSIGNED) as rejectedTasks
      FROM involtrix_internship_task_submissions
    `);
    const acceptedTasks = taskRows[0].acceptedTasks || 0;
    const pendingTasks = taskRows[0].pendingTasks || 0;
    const rejectedTasks = taskRows[0].rejectedTasks || 0;

    const [recentPayments] = await pool.query<RowDataPacket[]>(`
      SELECT p.id, s.name as studentName, p.amount, p.status, UNIX_TIMESTAMP(p.submitted_at) * 1000 as submittedAtMs
      FROM involtrix_internship_payments p
      JOIN involtrix_internship_students s ON p.student_id = s.id
      ORDER BY p.submitted_at DESC
      LIMIT 3
    `);

    const [recentStudents] = await pool.query<RowDataPacket[]>(`
      SELECT s.id, s.name, s.email, s.photo_path as photo, d.name as domain, s.status, UNIX_TIMESTAMP(s.registered_at) * 1000 as registeredAtMs
      FROM involtrix_internship_students s
      JOIN involtrix_internship_domains d ON s.domain_id = d.id
      ORDER BY s.registered_at DESC
      LIMIT 5
    `);

    const formattedRecentPayments = recentPayments.map((p) => ({
      ...p,
      submittedAt: formatShortDate(Number(p.submittedAtMs)),
    }));

    const formattedRecentStudents = recentStudents.map((s) => ({
      ...s,
      registeredAt: formatShortDate(Number(s.registeredAtMs)),
    }));

    return res.json({
      stats: { totalStudents, activeStudents, paidStudents, certIssued, pendingPayments },
      domainCounts,
      taskStats: { acceptedTasks, pendingTasks, rejectedTasks },
      recentPayments: formattedRecentPayments,
      recentStudents: formattedRecentStudents,
    });
  } catch (error) {
    console.error('Error fetching admin dashboard data:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
