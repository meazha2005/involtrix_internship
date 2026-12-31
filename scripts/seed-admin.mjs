import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';

const name = process.env.ADMIN_NAME || process.argv[2] || 'Involtrix Admin';
const email = process.env.ADMIN_EMAIL || process.argv[3];
const password = process.env.ADMIN_PASSWORD || process.argv[4];

if (!email || !password) {
  console.error('Usage: node scripts/seed-admin.mjs "<Name>" "<email>" "<password>"');
  console.error('Or set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD env vars.');
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 10);

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

try {
  await conn.query(
    `INSERT INTO involtrix_internship_admins (name, email, password_hash)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
    [name, email, passwordHash]
  );
  console.log(`Admin account ready for ${email} in involtrix_internship_admins.`);
} finally {
  await conn.end();
}
