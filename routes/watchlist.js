const router = require('express').Router();
const Watchlist = require('../models/watchlist');
const { ensureLoggedIn } = require('../middleware/auth');
const { movieId } = require('../helpers/movieApi');

router.post('/:user_id/add', ensureLoggedIn, async (req, res, next) => {
  try {
    const id = movieId(req.body.id ?? req.body.movie_id);
    res.status(201).json({ movie: await Watchlist.addToWatchlist(req.id, id) });
  } catch (err) { next(err); }
});
router.get('/:user_id', ensureLoggedIn, async (req, res, next) => {
  try { res.json(await Watchlist.getFromWatchlist(req.id)); }
  catch (err) { next(err); }
});
router.delete('/:user_id/:movie_id', ensureLoggedIn, async (req, res, next) => {
  try {
    await Watchlist.removeFromWatchlist(req.id, movieId(req.params.movie_id));
    res.json({ message: 'Movie removed from watchlist' });
  } catch (err) { next(err); }
});
module.exports = router;
