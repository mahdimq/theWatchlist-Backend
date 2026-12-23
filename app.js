const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');
const { CORS_ORIGINS } = require('./config');
const ExpressError = require('./helpers/expressError');
const db = require('./db');
const app = express();

// Render terminates TLS at its reverse proxy. Trust only that proxy hop.
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin(origin, cb) {
    cb(null, !origin || CORS_ORIGINS.includes(origin));
  }
}));
app.use(express.json({ limit: '32kb' }));
// The path excludes query strings, which older clients used for credentials.
if (process.env.NODE_ENV !== 'test') app.use(morgan(':method :url-without-query :status :response-time ms'));
morgan.token('url-without-query', req => req.path);

const limits = (max, minutes) => rateLimit({
  windowMs: minutes * 60 * 1000,
  skip: () => process.env.NODE_ENV === 'test',
  limit: max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ error: { message: 'Too many requests. Please try again later.', status: 429 } })
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.get('/ready', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ status: 'ready' }); }
  catch { res.status(503).json({ error: { message: 'Database unavailable.', status: 503 } }); }
});
app.post('/login', limits(20, 15));
app.post('/users', limits(10, 60));
app.use('/api', limits(180, 1), require('./routes/api'));
app.use('/users', require('./routes/users'));
app.use('/watchlist', require('./routes/watchlist'));
app.use('/movies', require('./routes/movies'));
app.use('/', require('./routes/auth'));

app.use((req, res, next) => next(new ExpressError('Page not found', 404)));
app.use((error, req, res, next) => {
  let status = Number(error.status) || 500;
  if (error.code === '23505') status = 409;
  if (status < 400 || status > 599) status = 500;
  const message = error.code === '23505' ? 'This record already exists.' :
    status === 500 ? 'Something went wrong. Please try again.' : error.message;
  if (status === 500 && process.env.NODE_ENV !== 'test') console.error('Request failed:', error.code || error.name);
  res.status(status).json({ error: { message, status } });
});

module.exports = app;
