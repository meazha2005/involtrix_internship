import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { RowDataPacket } from 'mysql2';
import { ADMIN_COOKIE_NAME, STUDENT_COOKIE_NAME } from '@/lib/brand';

export const GET = handleRoute(async (req, res) => {
  try {
    const studentSession = req.cookies?.[STUDENT_COOKIE_NAME];
    const adminSession = req.cookies?.[ADMIN_COOKIE_NAME];

    if (studentSession) {
      const [sessions] = await pool.query<RowDataPacket[]>(
        'SELECT user_id FROM involtrix_internship_sessions WHERE id = ? AND user_type = "student" AND expires_at > NOW()',
        [studentSession]
      );
      if (sessions.length > 0) {
        const [students] = await pool.query<RowDataPacket[]>(
          `SELECT
             s.id, s.name, s.email, s.photo_path, d.name as domain_name,
             EXISTS (
               SELECT 1 FROM involtrix_internship_payments p
               WHERE p.student_id = s.id AND p.status = 'verified'
             ) AS has_paid
           FROM involtrix_internship_students s
           JOIN involtrix_internship_domains d ON d.id = s.domain_id
           WHERE s.id = ? AND s.status = 'active' AND s.email_verified = 1`,
          [sessions[0].user_id]
        );
        if (students.length > 0) {
          const student = students[0];
          return res.json({
            user: {
              id: student.id.toString(),
              name: student.name,
              email: student.email,
              role: 'student',
              domain: student.domain_name,
              photo: student.photo_path,
              hasPaid: Boolean(student.has_paid),
            },
          });
        }
      }
    }

    if (adminSession) {
      const [sessions] = await pool.query<RowDataPacket[]>(
        'SELECT user_id FROM involtrix_internship_sessions WHERE id = ? AND user_type = "admin" AND expires_at > NOW()',
        [adminSession]
      );
      if (sessions.length > 0) {
        const [admins] = await pool.query<RowDataPacket[]>(
          'SELECT id, name, email FROM involtrix_internship_admins WHERE id = ?',
          [sessions[0].user_id]
        );
        if (admins.length > 0) {
          const admin = admins[0];
          return res.json({
            user: {
              id: admin.id.toString(),
              name: admin.name,
              email: admin.email,
              role: 'admin',
            },
          });
        }
      }
    }

    return res.json({ user: null });
  } catch (error) {
    console.error('Error fetching me:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
