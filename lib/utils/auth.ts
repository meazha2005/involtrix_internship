import { pool } from '@/lib/db/client';
import { RowDataPacket } from 'mysql2';
import { ADMIN_COOKIE_NAME, STUDENT_COOKIE_NAME } from '@/lib/brand';

/**
 * Returns the student ID for any active, email-verified logged-in student
 * (paid OR unpaid). Use ONLY for `/api/me`, `/api/student/logout`, `/payment`
 * status, `/api/student/create-order`, and `/api/student/verify-payment`.
 */
export async function getAuthenticatedStudentId(req: any): Promise<number | null> {
  const sessionId = req.cookies?.[STUDENT_COOKIE_NAME];
  if (!sessionId) return null;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT sess.user_id
     FROM involtrix_internship_sessions sess
     JOIN involtrix_internship_students stu ON stu.id = sess.user_id
     WHERE sess.id = ?
       AND sess.user_type = "student"
       AND sess.expires_at > NOW()
       AND stu.status = "active"
       AND stu.email_verified = 1`,
    [sessionId]
  );
  if (rows.length === 0) return null;
  return rows[0].user_id as number;
}

/**
 * Returns the student ID ONLY if the student is active, email-verified, AND
 * has a verified (captured) payment in `involtrix_internship_payments`.
 * Used by every portal endpoint (dashboard, tasks, chat, profile, certificate).
 */
export async function getStudentId(req: any): Promise<number | null> {
  const sessionId = req.cookies?.[STUDENT_COOKIE_NAME];
  if (!sessionId) return null;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT sess.user_id
     FROM involtrix_internship_sessions sess
     JOIN involtrix_internship_students stu ON stu.id = sess.user_id
     WHERE sess.id = ?
       AND sess.user_type = "student"
       AND sess.expires_at > NOW()
       AND stu.status = "active"
       AND stu.email_verified = 1
       AND EXISTS (
         SELECT 1 FROM involtrix_internship_payments p
         WHERE p.student_id = stu.id AND p.status = 'verified'
       )`,
    [sessionId]
  );
  if (rows.length === 0) return null;
  return rows[0].user_id as number;
}

export async function getAdminId(req: any): Promise<number | null> {
  const sessionId = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!sessionId) return null;
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT sess.user_id
     FROM involtrix_internship_sessions sess
     JOIN involtrix_internship_admins adm ON adm.id = sess.user_id
     WHERE sess.id = ?
       AND sess.user_type = "admin"
       AND sess.expires_at > NOW()`,
    [sessionId]
  );
  if (rows.length === 0) return null;
  return rows[0].user_id as number;
}

export async function revokeAllUserSessions(
  userType: 'student' | 'admin',
  userId: number
): Promise<void> {
  await pool.query(
    'DELETE FROM involtrix_internship_sessions WHERE user_type = ? AND user_id = ?',
    [userType, userId]
  );
}

export async function hasStudentPaid(studentId: number): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT 1 FROM involtrix_internship_payments WHERE student_id = ? AND status = 'verified' LIMIT 1`,
    [studentId]
  );
  return rows.length > 0;
}
