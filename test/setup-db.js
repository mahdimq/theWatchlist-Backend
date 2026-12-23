// All integration tests use an isolated in-memory PostgreSQL-compatible DB.
// No DATABASE_URL or user database is ever accessed by these tests.
jest.mock('../db', () => {
  const fs = require('fs');
  const path = require('path');
  const { newDb } = require('pg-mem');
  const db = newDb();
  db.public.none(fs.readFileSync(path.join(__dirname, '..', 'watchlist.sql'), 'utf8'));
  const { Pool } = db.adapters.createPg();
  return new Pool();
});
