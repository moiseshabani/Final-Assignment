import pg from 'pg';
import process from 'node:process';
import dotenv from 'dotenv';
dotenv.config();
const { Pool } = pg;
if (!process.env.DATABASE_URL) console.warn('DATABASE_URL is not set. Add it to server/.env');
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false,
});
pool.on('error', (error) => console.error('Unexpected PostgreSQL pool error:', error));
