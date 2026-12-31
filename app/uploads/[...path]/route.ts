import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { pool } from '@/lib/db/client';
import { ADMIN_COOKIE_NAME, STUDENT_COOKIE_NAME } from '@/lib/brand';
import { RowDataPacket } from 'mysql2';

async function resolveSession(request: NextRequest): Promise<{ role: 'admin' | 'student'; userId: number } | null> {
  const adminToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (adminToken) {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT user_id FROM involtrix_internship_sessions
       WHERE id = ? AND user_type = "admin" AND expires_at > NOW() LIMIT 1`,
      [adminToken]
    );
    if (rows.length > 0) return { role: 'admin', userId: Number(rows[0].user_id) };
  }

  const studentToken = request.cookies.get(STUDENT_COOKIE_NAME)?.value;
  if (studentToken) {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT sess.user_id
       FROM involtrix_internship_sessions sess
       JOIN involtrix_internship_students stu ON stu.id = sess.user_id
       WHERE sess.id = ?
         AND sess.user_type = "student"
         AND sess.expires_at > NOW()
         AND stu.status = "active"
         AND stu.email_verified = 1
         AND EXISTS (
           SELECT 1 FROM involtrix_internship_payments p
           WHERE p.student_id = stu.id AND p.status = 'verified'
         )
       LIMIT 1`,
      [studentToken]
    );
    if (rows.length > 0) return { role: 'student', userId: Number(rows[0].user_id) };
  }
  return null;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const params = await context.params;
    const fileSegments = params.path;
    if (!fileSegments || fileSegments.length === 0) {
      return new NextResponse('File not found', { status: 404 });
    }

    const uploadsRoot = path.resolve(process.cwd(), 'uploads');
    const filePath = path.resolve(uploadsRoot, ...fileSegments);

    // Block path traversal and never fall back to parent directories
    if (!filePath.startsWith(uploadsRoot + path.sep)) {
      return new NextResponse('Forbidden', { status: 403 });
    }

    const topFolder = fileSegments[0];
    // Protect submissions & chat files behind auth + ownership check
    if (topFolder === 'submissions' || topFolder === 'chat') {
      const session = await resolveSession(request);
      if (!session) {
        return new NextResponse('Unauthorized', { status: 401 });
      }
      if (session.role === 'student') {
        const relPath = `uploads/${fileSegments.join('/')}`;
        const slashPath = `/${relPath}`;
        if (topFolder === 'submissions') {
          const [owned] = await pool.query<RowDataPacket[]>(
            `SELECT id FROM involtrix_internship_task_submissions
             WHERE student_id = ? AND (file_path = ? OR file_path = ?) LIMIT 1`,
            [session.userId, relPath, slashPath]
          );
          if (owned.length === 0) return new NextResponse('Forbidden', { status: 403 });
        } else {
          const [owned] = await pool.query<RowDataPacket[]>(
            `SELECT id FROM involtrix_internship_chat_messages
             WHERE student_id = ? AND (attachment_path = ? OR attachment_path = ?) LIMIT 1`,
            [session.userId, relPath, slashPath]
          );
          if (owned.length === 0) return new NextResponse('Forbidden', { status: 403 });
        }
      }
    }

    if (!fs.existsSync(filePath)) {
      return new NextResponse('File not found', { status: 404 });
    }

    const stat = fs.statSync(filePath);
    if (!stat.isFile()) {
      return new NextResponse('File not found', { status: 404 });
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.txt': 'text/plain',
      '.zip': 'application/zip',
    };

    const contentType = mimeTypes[ext] || 'application/octet-stream';
    const isImage = contentType.startsWith('image/');
    const fileBuffer = fs.readFileSync(filePath);

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Content-Length': stat.size.toString(),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': isImage ? 'public, max-age=31536000, immutable' : 'private, max-age=3600',
    };
    if (!isImage) {
      const safeName = path.basename(filePath).replace(/[^a-zA-Z0-9._-]/g, '_');
      headers['Content-Disposition'] = `attachment; filename="${safeName}"`;
    }

    return new NextResponse(fileBuffer, { headers });
  } catch (error) {
    console.error('Error serving upload file:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}
