import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { createMailTransporter, getMailFrom } from '@/lib/utils/mail';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { studentId, emailSubject, emailBody, attachments } = req.body;

    if (!studentId) {
      return res.status(400).json({ error: 'Student ID is required' });
    }
    if (!emailSubject || !emailBody) {
      return res.status(400).json({ error: 'Subject and Body are required' });
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT email, name FROM involtrix_internship_students WHERE id = ?',
      [studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const student = rows[0];
    const transporter = createMailTransporter();

    // Only allow safe HTTPS URLs for remote email attachments (prevents local file disclosure via Nodemailer `path`)
    let mailAttachments: Array<{ filename: string; path: string }> = [];
    if (attachments && Array.isArray(attachments)) {
      for (const att of attachments) {
        if (!att?.url || typeof att.url !== 'string') {
          return res.status(400).json({ error: 'Invalid attachment URL.' });
        }
        let parsed: URL;
        try {
          parsed = new URL(att.url);
        } catch {
          return res.status(400).json({ error: 'Attachment URL must be a valid HTTPS URL.' });
        }
        if (parsed.protocol !== 'https:') {
          return res.status(400).json({ error: 'Only HTTPS attachment URLs are permitted.' });
        }
        mailAttachments.push({
          filename: String(att.filename || 'attachment').slice(0, 200),
          path: parsed.toString(),
        });
      }
    }

    try {
      await transporter.sendMail({
        from: getMailFrom(),
        to: student.email,
        subject: emailSubject,
        html: emailBody,
        attachments: mailAttachments,
      });
    } catch (emailErr) {
      console.error('Failed to send completion email:', emailErr);
      return res.status(500).json({ error: 'Failed to send email. Please verify SMTP configurations.' });
    }

    await pool.query(
      'UPDATE involtrix_internship_students SET completion_email_sent = 1 WHERE id = ?',
      [studentId]
    );

    return res.json({ success: true });
  } catch (error) {
    console.error('Error in send email handler:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
