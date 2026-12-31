import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getAdminId } from '@/lib/utils/auth';
import { validateChatAttachment } from '@/lib/utils/security';
import { RowDataPacket } from 'mysql2';

export const POST = handleRoute(async (req, res) => {
  try {
    const adminId = await getAdminId(req);
    if (!adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { content, student_id } = req.body;
    const file = req.file;

    if (!student_id) return res.status(400).json({ error: 'Student ID is required' });
    if (!content && !file) return res.status(400).json({ error: 'Content or attachment is required' });

    const [exists] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM involtrix_internship_students WHERE id = ? LIMIT 1',
      [student_id]
    );
    if (exists.length === 0) return res.status(404).json({ error: 'Student not found' });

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
      'INSERT INTO involtrix_internship_chat_messages (student_id, sender_role, sender_id, content, attachment_name, attachment_path) VALUES (?, "admin", ?, ?, ?, ?)',
      [student_id, adminId, content || '', attachment_name, attachment_path]
    );

    return res.json({ success: true });
  } catch (error) {
    console.error('Error sending admin chat message:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});
