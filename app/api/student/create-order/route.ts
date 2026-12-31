import Razorpay from 'razorpay';
import 'dotenv/config';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAuthenticatedStudentId } from '@/lib/utils/auth';
import { BRAND } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    // Pay-before-portal: allow any active, email-verified logged-in student who has NOT yet paid
    const studentId = await getAuthenticatedStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const keyId = process.env.VITE_RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!keyId || !keySecret) {
      return res.status(503).json({ error: 'Payment gateway is not configured.' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT
         s.certificate_status,
         s.name,
         s.email,
         s.referred_by_id,
         d.required_tasks,
         (SELECT COUNT(*) FROM involtrix_internship_students WHERE referred_by_id = s.id AND email_verified = 1) AS verified_referrals_count,
         (SELECT COUNT(*) FROM involtrix_internship_task_submissions WHERE student_id = s.id AND status = 'accepted') AS accepted_task_count
       FROM involtrix_internship_students s
       JOIN involtrix_internship_domains d ON d.id = s.domain_id
       WHERE s.id = ?`,
      [studentId]
    );

    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });
    const student = rows[0];
    const requiredTasks = Math.max(1, Number(student.required_tasks) || 2);
    const hasCompletedTasks = Number(student.accepted_task_count) >= requiredTasks;

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });

    // Check existing payment records for this student
    const [existingPayments] = await pool.query<RowDataPacket[]>(
      `SELECT id, amount, razorpay_order_id, status
       FROM involtrix_internship_payments
       WHERE student_id = ? AND status IN ('pending', 'verified')
       ORDER BY submitted_at DESC
       LIMIT 1`,
      [studentId]
    );

    if (existingPayments.length > 0 && existingPayments[0].status === 'verified') {
      return res.status(409).json({
        alreadyPaid: true,
        error: 'Payment already verified! Redirecting you to your portal.',
      });
    }

    // Reconcile any existing pending order with Razorpay BEFORE creating a new order (prevents double-charging!)
    const pendingRow = existingPayments[0];
    if (pendingRow?.razorpay_order_id) {
      try {
        const orderPayments = await rzp.orders.fetchPayments(pendingRow.razorpay_order_id);
        const items = orderPayments?.items || [];
        const expectedPaise = Math.round(Number(pendingRow.amount) * 100);
        const paidPayment = items.find(
          (p: any) =>
            (p.status === 'captured' || p.status === 'authorized') &&
            p.currency === 'INR' &&
            Number(p.amount) === expectedPaise
        );

        if (paidPayment) {
          let finalStatus = paidPayment.status;
          if (finalStatus === 'authorized') {
            const captured = await rzp.payments.capture(paidPayment.id, expectedPaise, 'INR');
            finalStatus = captured.status;
          }

          if (finalStatus === 'captured') {
            const conn = await pool.getConnection();
            try {
              await conn.beginTransaction();
              await conn.query(
                `UPDATE involtrix_internship_payments
                 SET razorpay_payment_id = ?, status = 'verified', reviewed_at = NOW()
                 WHERE id = ? AND status = 'pending'`,
                [paidPayment.id, pendingRow.id]
              );
              if (hasCompletedTasks) {
                await conn.query(
                  `UPDATE involtrix_internship_students
                   SET certificate_status = 'under_review'
                   WHERE id = ? AND certificate_status IN ('locked', 'payment_pending')`,
                  [studentId]
                );
              }
              await conn.commit();
            } catch (txErr) {
              await conn.rollback();
              throw txErr;
            } finally {
              conn.release();
            }

            return res.status(409).json({
              alreadyPaid: true,
              error: 'Your payment was already received and verified! Entering your portal.',
            });
          }
        }
      } catch (reconcileErr) {
        console.error('Pending order reconcile check failed:', reconcileErr);
      }
    }

    let discount = 0;
    if (student.referred_by_id !== null) {
      discount += BRAND.referralDiscount;
    }
    const verifiedRefCount = Math.min(BRAND.maxReferrals, Number(student.verified_referrals_count) || 0);
    discount += verifiedRefCount * BRAND.referralDiscount;

    const finalAmountRs = Math.max(0, BRAND.feeAmount - discount);
    const amountPaise = Math.round(finalAmountRs * 100);

    const receipt = `inv_${studentId}_${Date.now()}`;
    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        student_id: studentId.toString(),
        student_name: student.name,
        student_email: student.email,
        brand: BRAND.fullName,
      },
    });

    if (pendingRow) {
      await pool.query(
        `UPDATE involtrix_internship_payments
         SET amount = ?, razorpay_order_id = ?, razorpay_payment_id = NULL, razorpay_signature = NULL,
             rejection_reason = NULL, submitted_at = NOW()
         WHERE id = ? AND status = 'pending'`,
        [finalAmountRs, order.id, pendingRow.id]
      );
    } else {
      await pool.query(
        `INSERT INTO involtrix_internship_payments
          (student_id, amount, razorpay_order_id, status)
         VALUES (?, ?, ?, 'pending')`,
        [studentId, finalAmountRs, order.id]
      );
    }

    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    });
  } catch (error: any) {
    console.error('Error creating Razorpay order:', error);
    return res.status(500).json({
      error: error?.error?.description || error.message || 'Failed to create payment order. Please try again.',
    });
  }
});
