import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
const sql = fs.readFileSync(schemaPath, 'utf8');

const statements = sql
  .split(/;\s*(?:\r?\n|$)/)
  .map((s) =>
    s
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .trim()
  )
  .filter(Boolean);

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

try {
  for (const stmt of statements) {
    await conn.query(stmt);
  }
  const [tables] = await conn.query("SHOW TABLES LIKE 'involtrix\\_internship\\_%'");
  console.log('Initialized tables:', tables.map((r) => Object.values(r)[0]));
} finally {
  await conn.end();
}
