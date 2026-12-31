import crypto from 'crypto';
import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db/client';
import { timingSafeHexEqual } from '@/lib/utils/security';
import { RowDataPacket } from 'mysql2';

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'RAZORPAY_WEBHOOK_SECRET is not configured.' },
      { status: 503 }
    );
  }

  const signature = request.headers.get('x-razorpay-signature') || '';
  if (!signature) {
    return NextResponse.json({ error: 'Missing webhook signature.' }, { status: 400 });
  }

  const rawBody = await request.text();
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (!timingSafeHexEqual(expected, signature)) {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  try {
    const eventType = event?.event;
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId: string | undefined =
      paymentEntity?.order_id || event?.payload?.order?.entity?.id;
    const paymentId: string | undefined = paymentEntity?.id;

    if (!orderId) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, student_id, amount, status
       FROM involtrix_internship_payments
       WHERE razorpay_order_id = ?
       LIMIT 1`,
      [orderId]
    );
    if (rows.length === 0) {
      // Order might belong to another app sharing the same Razorpay account (e.g. ZTOI)
      return NextResponse.json({ ok: true, ignored: true });
    }

    const paymentRow = rows[0];
    const expectedPaise = Math.round(Number(paymentRow.amount) * 100);

    if (eventType === 'payment.authorized' && paymentId && paymentEntity) {
      if (paymentEntity.currency === 'INR' && Number(paymentEntity.amount) === expectedPaise) {
        const keyId = process.env.VITE_RAZORPAY_KEY_ID || '';
        const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
        if (keyId && keySecret) {
          const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
          await rzp.payments.capture(paymentId, expectedPaise, 'INR');
        }
      }
      return NextResponse.json({ ok: true });
    }

    if ((eventType === 'payment.captured' || eventType === 'order.paid') && paymentRow.status === 'pending') {
      if (
        paymentEntity &&
        (paymentEntity.currency !== 'INR' || Number(paymentEntity.amount) !== expectedPaise)
      ) {
        return NextResponse.json({ error: 'Amount/currency mismatch.' }, { status: 400 });
      }

      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query(
          `UPDATE involtrix_internship_payments
           SET razorpay_payment_id = COALESCE(?, razorpay_payment_id), status = 'verified', reviewed_at = NOW()
           WHERE id = ? AND status = 'pending'`,
          [paymentId || null, paymentRow.id]
        );
        await conn.query(
          `UPDATE involtrix_internship_students s
           JOIN involtrix_internship_domains d ON d.id = s.domain_id
           SET s.certificate_status = 'under_review'
           WHERE s.id = ?
             AND s.certificate_status IN ('locked', 'payment_pending')
             AND (SELECT COUNT(*) FROM involtrix_internship_task_submissions WHERE student_id = s.id AND status = 'accepted') >= d.required_tasks`,
          [paymentRow.student_id]
        );
        await conn.commit();
      } catch (txErr) {
        await conn.rollback();
        throw txErr;
      } finally {
        conn.release();
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Razorpay webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
