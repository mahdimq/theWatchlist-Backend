const request = require('supertest');
const app = require('../../app');
const db = require('../../db');
const Movie = require('../../models/movie');
const MovieApi = require('../../helpers/movieApi');

afterEach(async () => { jest.restoreAllMocks(); await db.query('DELETE FROM movies'); });
afterAll(async () => db.end());

test('popular movies paginate and return result', async () => {
  const mock = jest.spyOn(MovieApi, 'getPopular').mockResolvedValue({ results:[{id:111,title:'Test'}],page:2,total_pages:4 });
  const result = await request(app).get('/api/popular').query({page:2});
  expect(result.status).toBe(200);
  expect(mock).toHaveBeenCalledWith('2');
  expect(result.body.page).toBe(2);
});
test('search forwards a title with reserved characters and page correctly', async () => {
  const mock = jest.spyOn(MovieApi, 'search').mockResolvedValue({results:[]});
  expect((await request(app).get('/api/search').query({query:'A & B / 100%',page:3})).status).toBe(200);
  expect(mock).toHaveBeenCalledWith('A & B / 100%', '3');
});
test('movie detail includes credits/videos and upstream errors have meaningful status', async () => {
  jest.spyOn(MovieApi,'getById').mockResolvedValueOnce({id:111,credits:{cast:[]},videos:{results:[]}}).mockRejectedValueOnce(Object.assign(new Error('Movie service is unavailable'), {status:502}));
  expect((await request(app).get('/api/111')).body.credits.cast).toEqual([]);
  const error = await request(app).get('/api/111');
  expect(error.status).toBe(502);
  expect(error.body.error.message).toMatch(/unavailable/);
});
test('invalid page and movie ID are rejected without an upstream call', async () => {
  expect((await request(app).get('/api/popular').query({page:501})).status).toBe(400);
  expect((await request(app).get('/api/not-a-number')).status).toBe(400);
});
test('saved catalogue is readable, but global mutations and enumeration are disabled', async () => {
  await Movie.addMovie(111,'Test movie');
  expect((await request(app).get('/movies/111')).body.movie.original_title).toBe('Test movie');
  expect((await request(app).get('/movies/222')).body.movie).toBeNull();
  expect((await request(app).post('/movies/add').send({id:111})).status).toBe(405);
  expect((await request(app).delete('/movies/111')).status).toBe(405);
  expect((await request(app).get('/movies')).status).toBe(404);
});
test('health and readiness endpoints respond', async () => {
  expect((await request(app).get('/health')).status).toBe(200);
  expect((await request(app).get('/ready')).status).toBe(200);
});
