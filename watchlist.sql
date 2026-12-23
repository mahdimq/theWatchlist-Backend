-- Safe to run repeatedly against a new or existing Watchlist database.
-- No DROP or DELETE statements. If old data has duplicate watchlist entries,
-- resolve those separately before creating the unique index.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username varchar UNIQUE NOT NULL,
  firstname varchar NOT NULL,
  lastname varchar NOT NULL,
  email varchar UNIQUE NOT NULL,
  password varchar NOT NULL
);
CREATE TABLE IF NOT EXISTS movies (
  id int PRIMARY KEY,
  original_title varchar,
  overview varchar,
  poster_path varchar,
  vote_average decimal,
  release_date varchar,
  runtime int,
  backdrop_path varchar,
  tagline varchar
);
CREATE TABLE IF NOT EXISTS watchlist (
  id SERIAL PRIMARY KEY,
  user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id int NOT NULL REFERENCES movies(id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS watchlist_user_movie_idx ON watchlist(user_id, movie_id);
