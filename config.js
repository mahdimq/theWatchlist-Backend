require('dotenv').config();

const production = process.env.NODE_ENV === 'production';
const testing = process.env.NODE_ENV === 'test';
const SECRET = process.env.SECRET_KEY || (testing ? 'test-only-secret-never-use-in-production' : undefined);
if (!SECRET || (!testing && SECRET.length < 32)) {
  throw new Error('Set SECRET_KEY to a random secret of at least 32 characters.');
}
if (production && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required in production.');
}

module.exports = {
  SECRET,
  PORT: Number(process.env.PORT) || 3001,
  DB_URI: testing ? process.env.TEST_DATABASE_URL : (process.env.DATABASE_URL || 'postgresql://localhost/watchlist'),
  BCRYPT_WORK_FACTOR: testing ? 4 : 12,
  TMDB_API_KEY: process.env.TMDB_API_KEY,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'https://thewatchlist.netlify.app,http://localhost:5173,http://localhost:3000').split(',').map(v => v.trim()).filter(Boolean)
};
