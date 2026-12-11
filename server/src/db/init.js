import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pool } from '../db.js';
const schemaPath = fileURLToPath(new URL('../../sql/schema.sql', import.meta.url));
try {
  const sql = await readFile(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('Database tables are ready.');
} catch (error) {
  console.error('Could not initialize database:', error.message);
  process.exitCode = 1;
} finally { await pool.end(); }
