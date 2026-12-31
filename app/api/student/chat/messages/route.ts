import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getStudentId } from '@/lib/utils/auth';
import { validateChatAttachment } from '@/lib/utils/security';
import { BRAND } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

export const GET = handleRoute(async (req, res) => {
  try {
    const studentId = await getStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, sender_role as senderRole, sender_id as senderId, content, attachment_name, attachment_path,
              UNIX_TIMESTAMP(sent_at) * 1000 as timestamp_ms
       FROM involtrix_internship_chat_messages
       WHERE student_id = ?
       ORDER BY sent_at ASC`,
      [studentId]
    );

    const messages = rows.map((r) => ({
      id: r.id.toString(),
      senderId: r.senderId.toString(),
      senderName: r.senderRole === 'student' ? 'You' : BRAND.mentorName,
      senderRole: r.senderRole,
      content: r.content,
      timestamp: new Date(r.timestamp_ms).toISOString(),
      attachment: r.attachment_name ? { name: r.attachment_name, url: r.attachment_path } : undefined,
    }));

    await pool.query(
      `UPDATE involtrix_internship_chat_messages SET is_read = 1 WHERE student_id = ? AND sender_role = 'admin' AND is_read = 0`,
      [studentId]
    );

    return res.json({ messages });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export const POST = handleRoute(async (req, res) => {
  try {
    const studentId = await getStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const { content } = req.body;
    const file = req.file;

    if (!content && !file) {
      return res.status(400).json({ error: 'Content or attachment is required' });
    }

    let attachment_name = null;
    let attachment_path = null;

    if (file) {
      const attErr = validateChatAttachment(file);
      if (attErr) return res.status(400).json({ error: attErr });
      await req.persistFile();
      attachment_name = file.originalname;
      attachment_path = file.path.startsWith('http') ? file.path : `/uploads/chat/${file.filename}`;
    }

    await pool.query(
      'INSERT INTO involtrix_internship_chat_messages (student_id, sender_role, sender_id, content, attachment_name, attachment_path) VALUES (?, "student", ?, ?, ?, ?)',
      [studentId, studentId, content || '', attachment_name, attachment_path]
    );

    return res.json({ success: true });
  } catch (error) {
    console.error('Error sending chat message:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
