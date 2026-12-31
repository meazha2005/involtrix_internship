import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAuthenticatedStudentId } from '@/lib/utils/auth';
import { BRAND } from '@/lib/brand';
import { formatDateWithTime } from '@/lib/utils/date';
import { RowDataPacket } from 'mysql2';

export const GET = handleRoute(async (req, res) => {
  try {
    const studentId = await getAuthenticatedStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT
         s.id,
         s.name,
         s.email,
         s.phone,
         s.referred_by_id,
         s.certificate_status,
         d.name AS domain,
         d.required_tasks,
         (SELECT COUNT(*) FROM involtrix_internship_students WHERE referred_by_id = s.id AND email_verified = 1) AS verified_referrals_count,
         EXISTS (
           SELECT 1 FROM involtrix_internship_payments p
           WHERE p.student_id = s.id AND p.status = 'verified'
         ) AS has_paid
       FROM involtrix_internship_students s
       JOIN involtrix_internship_domains d ON d.id = s.domain_id
       WHERE s.id = ?
       LIMIT 1`,
      [studentId]
    );

    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    const student = rows[0];

    const [paymentRows] = await pool.query<RowDataPacket[]>(
      `SELECT
         id,
         amount,
         razorpay_order_id,
         razorpay_payment_id,
         status,
         rejection_reason,
         UNIX_TIMESTAMP(submitted_at) * 1000 AS submitted_at_ms
       FROM involtrix_internship_payments
       WHERE student_id = ?
       ORDER BY submitted_at DESC
       LIMIT 1`,
      [studentId]
    );

    const hasReferrer = student.referred_by_id !== null;
    const verifiedRefCount = Number(student.verified_referrals_count) || 0;
    const discount =
      (hasReferrer ? BRAND.referralDiscount : 0) +
      Math.min(BRAND.maxReferrals, verifiedRefCount) * BRAND.referralDiscount;
    const finalPrice = Math.max(0, BRAND.feeAmount - discount);

    const latestPayment = paymentRows[0]
      ? {
          id: paymentRows[0].id,
          amount: paymentRows[0].amount,
          razorpay_order_id: paymentRows[0].razorpay_order_id,
          razorpay_payment_id: paymentRows[0].razorpay_payment_id,
          status: paymentRows[0].status,
          rejection_reason: paymentRows[0].rejection_reason,
          submitted_at: formatDateWithTime(Number(paymentRows[0].submitted_at_ms)),
        }
      : null;

    return res.status(200).json({
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        phone: student.phone,
        domain: student.domain,
        requiredTasks: Math.max(1, Number(student.required_tasks) || 2),
        hasPaid: Boolean(student.has_paid),
        hasReferrer,
        verifiedReferralsCount: verifiedRefCount,
      },
      pricing: {
        baseAmount: BRAND.feeAmount,
        discount,
        finalPrice,
      },
      payment: latestPayment,
    });
  } catch (error) {
    console.error('Error fetching payment status:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
