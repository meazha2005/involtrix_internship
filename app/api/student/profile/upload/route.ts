import fs from 'fs';
import path from 'path';
import { handleRoute } from '@/lib/utils/api-adapter';
import { pool } from '@/lib/db/client';
import { getStudentId } from '@/lib/utils/auth';
import { validateImageUpload } from '@/lib/utils/security';

export const POST = handleRoute(async (req, res) => {
  try {
    const studentId = await getStudentId(req);
    if (!studentId) return res.status(401).json({ error: 'Unauthorized' });

    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'Photo file is required' });
    }

    const imgErr = validateImageUpload(file);
    if (imgErr) {
      return res.status(400).json({ error: imgErr });
    }

    const [rows] = await pool.query<any[]>(
      'SELECT photo_path FROM involtrix_internship_students WHERE id = ?',
      [studentId]
    );
    const oldPhotoPath = rows[0]?.photo_path;

    // Persist validated image only after auth & type/size checks pass
    await req.persistFile();
    const newPhotoPath = file.path.startsWith('http') ? file.path : `/uploads/profile/${file.filename}`;
    await pool.query(
      'UPDATE involtrix_internship_students SET photo_path = ?, updated_at = NOW() WHERE id = ?',
      [newPhotoPath, studentId]
    );

    if (oldPhotoPath && !oldPhotoPath.startsWith('http')) {
      const oldFilePath = path.join(process.cwd(), oldPhotoPath);
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    } else if (oldPhotoPath && oldPhotoPath.startsWith('http')) {
      try {
        const { del } = await import('@vercel/blob');
        await del(oldPhotoPath, { token: process.env.BLOB_READ_WRITE_TOKEN });
      } catch (delErr) {
        console.error('Failed to delete old blob:', delErr);
      }
    }

    res.status(200).json({
      message: 'Profile photo updated successfully',
      photo_path: newPhotoPath,
    });
  } catch (error) {
    console.error('Profile photo upload error:', error);
    res.status(500).json({ error: 'Failed to upload profile photo' });
  }
});
