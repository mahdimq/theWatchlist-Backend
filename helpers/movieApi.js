const axios = require('axios');
const { TMDB_API_KEY } = require('../config');
const ExpressError = require('./expressError');

const client = axios.create({
  baseURL: 'https://api.themoviedb.org/3/',
  timeout: 15000
});

async function request(path, params = {}) {
  if (!TMDB_API_KEY) throw new ExpressError('Movie service is not configured.', 503);
  try {
    const result = await client.get(path, { params: { ...params, api_key: TMDB_API_KEY } });
    return result.data;
  } catch (err) {
    if (err.response?.status === 404) throw new ExpressError('Movie not found.', 404);
    if (err.response?.status === 429) throw new ExpressError('Movie service is busy. Please try again later.', 503);
    throw new ExpressError('Movie service is temporarily unavailable. Please try again.', 502);
  }
}

function movieId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(id) || id < 1 || id > 2147483647)
    throw new ExpressError('Invalid movie ID.', 400);
  return id;
}

function pageNumber(value = 1) {
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1 || page > 500) throw new ExpressError('Invalid page.', 400);
  return page;
}

class MovieApi {
  static getLatest() { return request('movie/latest'); }
  static getPopular(page) { return request('movie/popular', { page: pageNumber(page), include_adult: false }); }
  static getSimilar(id) { return request(`movie/${movieId(id)}/similar`, { include_adult: false }); }
  static getById(id) { return request(`movie/${movieId(id)}`, { append_to_response: 'credits,videos' }); }
  static getMovieCredits(id) { return request(`movie/${movieId(id)}/credits`); }
  static getTopRated() { return request('movie/top_rated', { include_adult: false }); }
  static getTrending() { return request('trending/movie/week'); }
  static getAction() { return request('discover/movie', { with_genres: 28, include_adult: false }); }
  static getComedy() { return request('discover/movie', { with_genres: 35, include_adult: false }); }
  static search(query, page) {
    if (typeof query !== 'string' || !query.trim() || query.length > 200) {
      throw new ExpressError('Enter a movie title of up to 200 characters.', 400);
    }
    return request('search/movie', { query: query.trim(), language: 'en', include_adult: false, page: pageNumber(page) });
  }
}
module.exports = MovieApi;
module.exports.movieId = movieId;
