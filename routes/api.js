const express = require('express');
const MovieApi = require('../helpers/movieApi');
const router = express.Router();

const json = fn => async (req, res, next) => {
  try { res.json(await fn(req)); } catch (err) { next(err); }
};

router.get('/popular', json(req => MovieApi.getPopular(req.query.page)));
router.get('/search', json(req => MovieApi.search(req.query.query, req.query.page)));
router.get('/search/:query', json(req => MovieApi.search(req.params.query, req.query.page)));
router.get('/toprated', json(() => MovieApi.getTopRated()));
router.get('/trending', json(() => MovieApi.getTrending()));
router.get('/comedy', json(() => MovieApi.getComedy()));
router.get('/action', json(() => MovieApi.getAction()));
router.get('/latest', json(() => MovieApi.getLatest()));
router.get('/similar/:id', json(req => MovieApi.getSimilar(req.params.id)));
router.get('/credits/:id', json(req => MovieApi.getMovieCredits(req.params.id)));
router.get('/:id', json(req => MovieApi.getById(req.params.id)));
module.exports = router;
