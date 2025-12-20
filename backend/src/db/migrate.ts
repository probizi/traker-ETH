import { pool } from './config';

async function migrate() {
  const client = await pool.connect();
  
  try {
    console.log('Starting database migration...');
    
    await client.query('BEGIN');
    
    // Create portfolios table
    await client.query(`
      CREATE TABLE IF NOT EXISTS portfolios (
        id BIGSERIAL PRIMARY KEY,
        address TEXT UNIQUE NOT NULL,
        created_at TIMESTAMPTZ DEFAULT now()
      )
    `);
    console.log('✓ portfolios table created');
    
    // Create events table
    await client.query(`
      CREATE TABLE IF NOT EXISTS events (
        id BIGSERIAL PRIMARY KEY,
        portfolio_id BIGINT REFERENCES portfolios(id) ON DELETE CASCADE,
        kind TEXT NOT NULL,
        tx_hash TEXT NOT NULL,
        log_index INT NOT NULL,
        block_number BIGINT NOT NULL,
        ts TIMESTAMPTZ NOT NULL,
        usd NUMERIC NOT NULL,
        meta JSONB,
        created_at TIMESTAMPTZ DEFAULT now(),
        UNIQUE (tx_hash, log_index)
      )
    `);
    console.log('✓ events table created');
    
    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_events_portfolio_id ON events(portfolio_id)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_events_kind ON events(kind)
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts)
    `);
    console.log('✓ indexes created');
    
    await client.query('COMMIT');
    console.log('Migration completed successfully!');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error('Fatal migration error:', error);
  process.exit(1);
});
