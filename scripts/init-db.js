const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');
require('dotenv').config();

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL before initializing the database.');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    await pool.query(fs.readFileSync(path.join(__dirname, '..', 'watchlist.sql'), 'utf8'));
    console.log('Watchlist schema is ready.');
  } finally { await pool.end(); }
}
main().catch(err => { console.error('Database initialization failed:', err.code || err.name); process.exitCode = 1; });
