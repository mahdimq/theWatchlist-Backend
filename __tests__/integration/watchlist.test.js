const request = require('supertest');
const app = require('../../app');
const db = require('../../db');
const MovieApi = require('../../helpers/movieApi');

async function signup(name) {
  const res = await request(app).post('/users').send({username:name,password:'testpassword',firstname:'Test',lastname:'User',email:name+'@example.com'});
  expect(res.status).toBe(201);
  return res.body;
}
const auth = token => 'Bearer ' + token;
let a, b;
beforeEach(async () => {
  a = await signup('first');
  b = await signup('second');
  jest.spyOn(MovieApi, 'getById').mockImplementation(async id => ({id,original_title:'Test film',overview:'Test',poster_path:'/test.jpg',runtime:90}));
});
afterEach(async () => {
  jest.restoreAllMocks();
  await db.query('DELETE FROM watchlist');
  await db.query('DELETE FROM users');
  await db.query('DELETE FROM movies');
});
afterAll(async () => db.end());
const add = (user, id) => request(app).post('/watchlist/'+user.id+'/add').set('Authorization',auth(user.token)).send({id});
const list = user => request(app).get('/watchlist/'+user.id).set('Authorization',auth(user.token));

test('new movie is fetched and added; duplicate adds do not duplicate rows', async () => {
  expect((await add(a,111)).status).toBe(201);
  expect((await add(a,111)).status).toBe(201);
  expect(MovieApi.getById).toHaveBeenCalledTimes(1);
  const res = await list(a);
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(1);
  expect(res.body[0].id).toBe(111);
});
test('watchlists are isolated by user and deletion does not affect other users', async () => {
  await add(a,111); await add(b,111);
  expect((await request(app).get('/watchlist/'+a.id).set('Authorization',auth(b.token))).status).toBe(401);
  expect((await request(app).delete('/watchlist/'+a.id+'/111').set('Authorization',auth(b.token))).status).toBe(401);
  expect((await request(app).delete('/watchlist/'+a.id+'/111').set('Authorization',auth(a.token))).status).toBe(200);
  expect((await list(a)).body).toEqual([]);
  expect((await list(b)).body).toHaveLength(1);
});
test('unauthenticated and invalid-ID additions fail', async () => {
  expect((await request(app).post('/watchlist/'+a.id+'/add').send({id:111})).status).toBe(401);
  expect((await add(a,'bad')).status).toBe(400);
});
