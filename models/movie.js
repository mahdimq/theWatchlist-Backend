const db = require('../db');
class Movie {
  static async addMovie(id, original_title, overview = null, poster_path = null,
    vote_average = null, release_date = null, runtime = null, backdrop_path = null, tagline = null) {
    const result = await db.query(
      `INSERT INTO movies (id, original_title, overview, poster_path, vote_average, release_date, runtime, backdrop_path, tagline)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (id) DO UPDATE SET original_title = EXCLUDED.original_title
       RETURNING *`,
      [id, original_title, overview, poster_path, vote_average, release_date, runtime, backdrop_path, tagline]
    );
    return result.rows[0];
  }
  static async getMovieById(id) {
    const result = await db.query('SELECT * FROM movies WHERE id = $1', [id]);
    return result.rows[0];
  }
  static async getAllMovies() {
    const result = await db.query('SELECT * FROM movies ORDER BY original_title');
    return result.rows;
  }
}
module.exports = Movie;
