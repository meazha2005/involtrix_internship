import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { BRAND } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  const adminId = await getAdminId(req);
  if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

  const paymentId = req.params.id;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [paymentRows] = await conn.query<RowDataPacket[]>(
      `SELECT id, student_id, status FROM involtrix_internship_payments WHERE id = ? FOR UPDATE`,
      [paymentId]
    );
    if (paymentRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Payment not found' });
    }

    const payment = paymentRows[0];
    if (payment.status !== 'verified') {
      await conn.rollback();
      return res.status(400).json({
        error: 'Certificate can only be generated for a verified, captured payment.',
      });
    }

    // Pay-first flow: also require all domain tasks to be accepted before issuing certificate
    const [eligibilityRows] = await conn.query<RowDataPacket[]>(
      `SELECT
         d.required_tasks,
         (SELECT COUNT(*) FROM involtrix_internship_task_submissions WHERE student_id = s.id AND status = 'accepted') AS accepted_task_count
       FROM involtrix_internship_students s
       JOIN involtrix_internship_domains d ON d.id = s.domain_id
       WHERE s.id = ?
       LIMIT 1`,
      [payment.student_id]
    );
    if (eligibilityRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Student not found.' });
    }
    const reqTasks = Math.max(1, Number(eligibilityRows[0].required_tasks) || 2);
    const acceptedCount = Number(eligibilityRows[0].accepted_task_count) || 0;
    if (acceptedCount < reqTasks) {
      await conn.rollback();
      return res.status(400).json({
        error: `Student must complete all required tasks before issuing the certificate (${acceptedCount}/${reqTasks} accepted).`,
      });
    }

    const [existingCert] = await conn.query<RowDataPacket[]>(
      `SELECT id FROM involtrix_internship_certificates WHERE payment_id = ? OR student_id = ? FOR UPDATE`,
      [paymentId, payment.student_id]
    );
    if (existingCert.length > 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Certificate already generated for this student.' });
    }

    const year = new Date().getFullYear();
    let certNumber = '';
    let isUnique = false;
    while (!isUnique) {
      const uniquePart = Math.floor(100000 + Math.random() * 900000).toString();
      certNumber = `${BRAND.codePrefix}-${year}-${uniquePart}`;
      const [dup] = await conn.query<RowDataPacket[]>(
        `SELECT id FROM involtrix_internship_certificates WHERE cert_number = ?`,
        [certNumber]
      );
      if (dup.length === 0) isUnique = true;
    }

    await conn.query(
      `INSERT INTO involtrix_internship_certificates (student_id, payment_id, issued_by, cert_number)
       VALUES (?, ?, ?, ?)`,
      [payment.student_id, paymentId, adminId, certNumber]
    );

    await conn.query(
      `UPDATE involtrix_internship_payments SET certificate_generated = 1, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?`,
      [adminId, paymentId]
    );

    await conn.query(
      `UPDATE involtrix_internship_students SET certificate_status = 'issued' WHERE id = ?`,
      [payment.student_id]
    );

    await conn.commit();
    return res.status(200).json({ success: true, certNumber });
  } catch (error) {
    await conn.rollback();
    console.error('Error generating certificate:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    conn.release();
  }
});
