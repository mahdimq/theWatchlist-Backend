const router = require('express').Router();
const Movie = require('../models/movie');
const { movieId } = require('../helpers/movieApi');
const ExpressError = require('../helpers/expressError');

// The catalogue is populated through authenticated watchlist additions from TMDB.
// Never let a regular account alter or delete a shared catalogue entry.
router.post('/add', (req, res, next) => next(new ExpressError('Add movies using your watchlist.', 405)));
router.delete('/:movie_id', (req, res, next) => next(new ExpressError('Shared movies cannot be deleted.', 405)));
router.get('/', (req, res, next) => next(new ExpressError('Not found.', 404)));
router.get('/:movie_id', async (req, res, next) => {
  try { res.json({ movie: (await Movie.getMovieById(movieId(req.params.movie_id))) || null }); }
  catch (err) { next(err); }
});
module.exports = router;
