import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://tracker:tracker123@localhost:5432/crypto_tracker';

export const pool = new Pool({
  connectionString: DATABASE_URL,
});

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  console.log('Executed query', { text, duration, rows: res.rowCount });
  return res;
}

export async function getClient() {
  const client = await pool.connect();
  return client;
}
