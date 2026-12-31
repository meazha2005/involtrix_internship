import crypto from 'crypto';
import Razorpay from 'razorpay';
import 'dotenv/config';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAuthenticatedStudentId } from '@/lib/utils/auth';
import { timingSafeHexEqual } from '@/lib/utils/security';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    // Pay-before-portal: allow any active, email-verified logged-in student to verify payment
    const studentId = await getAuthenticatedStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const keyId = process.env.VITE_RAZORPAY_KEY_ID || '';
    const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
    if (!keyId || !keySecret) {
      return res.status(503).json({ error: 'Payment gateway is not configured.' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification fields.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSignature, razorpay_signature)) {
      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    const [paymentRows] = await pool.query<RowDataPacket[]>(
      `SELECT id, amount, status FROM involtrix_internship_payments
       WHERE razorpay_order_id = ? AND student_id = ?
       LIMIT 1`,
      [razorpay_order_id, studentId]
    );
    if (paymentRows.length === 0) {
      return res.status(404).json({ error: 'Payment record not found.' });
    }
    const paymentRow = paymentRows[0];
    if (paymentRow.status === 'verified') {
      return res.status(200).json({ success: true, message: 'Payment already verified.' });
    }
    if (paymentRow.status === 'rejected') {
      return res.status(400).json({ error: 'This payment order was rejected. Please start a new payment.' });
    }

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    let rzpPayment: any;
    try {
      rzpPayment = await rzp.payments.fetch(razorpay_payment_id);
    } catch (fetchErr: any) {
      console.error('Razorpay payment fetch failed:', fetchErr);
      return res.status(502).json({ error: 'Could not verify payment status with Razorpay. Please try again.' });
    }

    const expectedAmountPaise = Math.round(Number(paymentRow.amount) * 100);
    if (rzpPayment.order_id !== razorpay_order_id) {
      return res.status(400).json({ error: 'Payment does not match this order.' });
    }
    if (rzpPayment.currency !== 'INR') {
      return res.status(400).json({ error: 'Unexpected payment currency.' });
    }
    if (Number(rzpPayment.amount) !== expectedAmountPaise) {
      return res.status(400).json({ error: 'Payment amount mismatch.' });
    }

    if (rzpPayment.status === 'authorized') {
      try {
        rzpPayment = await rzp.payments.capture(razorpay_payment_id, expectedAmountPaise, 'INR');
      } catch (capErr: any) {
        console.error('Razorpay auto-capture failed:', capErr);
        return res.status(502).json({ error: 'Payment authorized but capture failed. Please contact support.' });
      }
    }

    if (rzpPayment.status !== 'captured') {
      return res.status(400).json({
        error: `Payment is not captured yet (status: ${rzpPayment.status}).`,
      });
    }

    // Atomic DB update: mark payment verified; only move certificate_status to under_review
    // if the student has already completed all required tasks (otherwise keep 'locked'!)
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        `UPDATE involtrix_internship_payments
         SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'verified', reviewed_at = NOW()
         WHERE id = ? AND status = 'pending'`,
        [razorpay_payment_id, razorpay_signature, paymentRow.id]
      );
      await conn.query(
        `UPDATE involtrix_internship_students s
         JOIN involtrix_internship_domains d ON d.id = s.domain_id
         SET s.certificate_status = 'under_review'
         WHERE s.id = ?
           AND s.certificate_status IN ('locked', 'payment_pending')
           AND (SELECT COUNT(*) FROM involtrix_internship_task_submissions WHERE student_id = s.id AND status = 'accepted') >= d.required_tasks`,
        [studentId]
      );
      await conn.commit();
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }

    return res.status(200).json({
      success: true,
      message: 'Payment captured and verified! Welcome to your internship portal.',
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return res.status(500).json({ error: 'Internal server error during payment verification.' });
  }
});
