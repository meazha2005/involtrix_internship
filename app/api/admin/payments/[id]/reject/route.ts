import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  const adminId = await getAdminId(req);
  if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

  const paymentId = req.params.id;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [paymentRows] = await conn.query<RowDataPacket[]>(
      `SELECT id, student_id, status, certificate_generated FROM involtrix_internship_payments WHERE id = ? FOR UPDATE`,
      [paymentId]
    );
    if (paymentRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Payment not found' });
    }
    if (paymentRows[0].certificate_generated) {
      await conn.rollback();
      return res.status(400).json({ error: 'Cannot reject a payment after the certificate has been generated.' });
    }
    if (paymentRows[0].status === 'rejected') {
      await conn.rollback();
      return res.status(400).json({ error: 'Payment already rejected.' });
    }

    const { reason } = req.body;

    await conn.query(
      `UPDATE involtrix_internship_payments
       SET status = 'rejected', rejection_reason = ?, reviewed_by = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [reason || null, adminId, paymentId]
    );

    // Pay-first flow: rejecting payment revokes portal access (via getStudentId)
    // and locks the certificate status until they pay again.
    const studentId = paymentRows[0].student_id;
    await conn.query(
      `UPDATE involtrix_internship_students
       SET certificate_status = 'locked'
       WHERE id = ? AND certificate_status != 'issued'`,
      [studentId]
    );

    await conn.commit();
    return res.status(200).json({ success: true });
  } catch (error) {
    await conn.rollback();
    console.error('Error rejecting payment:', error);
    return res.status(500).json({ error: 'Internal server error' });
  } finally {
    conn.release();
  }
});
