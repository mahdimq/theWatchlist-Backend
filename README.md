# The Watchlist — backend

Express + PostgreSQL API for [The Watchlist](https://thewatchlist.netlify.app).
The original Heroku endpoint is retired. This version is configured for Render and Neon.
The frontend repository is [theWatchlist-Frontend](https://github.com/mahdimq/theWatchlist-Frontend).

## Deploy the repair branch (free tier)

1. Create a **new** PostgreSQL project in [Neon](https://neon.com). In the Connect panel copy the database connection string (with SSL enabled). Use a dedicated database for this project. There is no need to recover old demo records.
2. Create a new TMDB API key in your TMDB account. The old hardcoded key is visible in repository history, so revoke/rotate it. Never paste the new key into GitHub or the frontend.
3. On [Render](https://render.com), create a **Web Service** connected to this repository. Select the `fix/render-neon-restoration` branch when testing the repair branch, then `main` only after both repositories have been merged. Choose the free plan, Node runtime, build command `npm ci` and start command `npm run db:init && npm start`. The `render.yaml` blueprint also describes this configuration.
4. In the Render service environment settings:
   - `NODE_ENV=production`
   - `NODE_VERSION=24.15.0`
   - `DATABASE_URL`: Neon connection string, kept secret
   - `SECRET_KEY`: a new random secret of at least 32 characters (the blueprint can generate one)
   - `TMDB_API_KEY`: new TMDB key, kept secret
   - `CORS_ORIGINS=https://thewatchlist.netlify.app` (comma-separated; include any actual preview URL or localhost when needed)
5. Set the health-check endpoint to `/health`; after deploy, check `/ready` and `/api/popular` on the new Render URL.
6. Set the frontend's Netlify build environment variable `VITE_API_BASE_URL` to the Render URL; redeploy the frontend repair branch before switching production. Only the public URL belongs in Netlify.

The start command runs the **idempotent** schema initializer against the configured database, then starts the API. It does not drop databases, tables or records. If an old database already contains duplicate watchlist rows, initialization may reject the unique index until those duplicates are resolved separately.

Render's free instance may cold-start after inactivity; first requests can take about a minute. Neon has independent free-tier storage/compute limits. These providers' plans can change. Do not configure a paid plan unless you want one.

## Local development

Node 24.15+; copy `.env.example` to `.env` and supply real local values (never commit them), then:

```sh
npm ci
npm run db:init
npm start
```

Generate a random secret locally if needed: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

## Test

```sh
npm ci
npm test
```

Tests run against an isolated, in-memory PostgreSQL-compatible database and stub external TMDB calls. They never connect to a production database. A deployed Neon connection and real TMDB key should still be smoke-tested against the new service before production.

## API overview

- Public: `GET /health`, `GET /ready`, `GET /api/popular?page=1`, `GET /api/search?query=...&page=1`, `GET /api/:movie_id` (including credits and videos).
- Authentication: `POST /login`, `POST /users`.
- Self-service: `GET/PATCH/DELETE /users/:user_id`.
- Watchlist: `GET /watchlist/:user_id`, `POST /watchlist/:user_id/add` with `{ "id": 123 }`, `DELETE /watchlist/:user_id/:movie_id`.

Authenticated endpoints use `Authorization: Bearer <token>`. JWTs expire after 7 days. The server verifies the token and user ID, does not accept tokens in URLs, and obtains catalogue metadata from TMDB. Global account enumeration and shared catalogue mutation are disabled.

This product uses the TMDB API but is not endorsed or certified by TMDB.
