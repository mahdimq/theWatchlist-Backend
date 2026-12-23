const { Pool } = require('pg');
const { DB_URI } = require('./config');

const pool = new Pool({
  connectionString: DB_URI,
  max: 5,
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 30000
});
pool.on('error', () => console.error('Idle PostgreSQL connection failed; it will be replaced.'));
module.exports = pool;
