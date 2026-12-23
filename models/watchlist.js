const db = require('../db');
const Movie = require('./movie');
const MovieApi = require('../helpers/movieApi');
class Watchlist {
  static async addToWatchlist(user_id, movie_id) {
    let movie = await Movie.getMovieById(movie_id);
    if (!movie) {
      const film = await MovieApi.getById(movie_id);
      movie = await Movie.addMovie(film.id, film.original_title || film.title, film.overview,
        film.poster_path, film.vote_average, film.release_date, film.runtime, film.backdrop_path, film.tagline);
    }
    await db.query(
      'INSERT INTO watchlist (user_id, movie_id) VALUES ($1, $2) ON CONFLICT (user_id, movie_id) DO NOTHING',
      [user_id, movie_id]
    );
    return movie;
  }
  static async getFromWatchlist(user_id) {
    const result = await db.query(
      'SELECT m.* FROM movies m JOIN watchlist w ON m.id = w.movie_id WHERE w.user_id = $1 ORDER BY w.id DESC',
      [user_id]
    );
    return result.rows;
  }
  static async removeFromWatchlist(user_id, movie_id) {
    await db.query('DELETE FROM watchlist WHERE user_id = $1 AND movie_id = $2', [user_id, movie_id]);
  }
}
module.exports = Watchlist;
