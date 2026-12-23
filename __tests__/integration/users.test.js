const request = require('supertest');
const app = require('../../app');
const db = require('../../db');
const jwt = require('jsonwebtoken');

const account = (name = 'testuser') => ({
  username: name, password: 'testpassword', firstname: 'Test', lastname: 'User', email: name + '@example.com'
});
async function signup(name) {
  const res = await request(app).post('/users').send(account(name));
  expect(res.status).toBe(201);
  return res.body;
}
const auth = token => 'Bearer ' + token;

afterEach(async () => { await db.query('DELETE FROM users'); });
afterAll(async () => db.end());

test('registration hashes password, logs in, and issues an expiring token', async () => {
  const user = await signup();
  expect(jwt.decode(user.token).exp).toBeGreaterThan(Date.now() / 1000);
  const record = (await db.query('SELECT password FROM users WHERE id=$1', [user.id])).rows[0];
  expect(record.password).not.toBe(account().password);
  const res = await request(app).post('/login').send({username: account().username, password: account().password});
  expect(res.status).toBe(200);
  expect(res.body.id).toBe(user.id);
  expect(res.body.password).toBeUndefined();
});
test('invalid registration and credentials fail', async () => {
  expect((await request(app).post('/users').send({...account(), password:'123'})).status).toBe(400);
  await signup();
  expect((await request(app).post('/login').send({username:account().username,password:'wrong'})).status).toBe(401);
  expect((await request(app).post('/login').send({id:1,password:'testpassword'})).status).toBe(401);
});
test('duplicate accounts do not register twice', async () => {
  await signup();
  expect((await request(app).post('/users').send(account())).status).toBe(409);
});
test('profile is private; login token in query string is rejected', async () => {
  const a = await signup('personA');
  const b = await signup('personB');
  const response = await request(app).get('/users/' + a.id).set('Authorization', auth(a.token));
  expect(response.status).toBe(200);
  expect(response.body.user.password).toBeUndefined();
  expect((await request(app).get('/users/' + a.id).set('Authorization', auth(b.token))).status).toBe(401);
  expect((await request(app).get('/users/' + a.id).query({_token:a.token})).status).toBe(401);
  expect((await request(app).get('/users').set('Authorization', auth(a.token))).status).toBe(404);
});
test('profile update needs own token and correct password; password cannot be altered here', async () => {
  const a = await signup('personA');
  const b = await signup('personB');
  const data = {firstname:'Updated',password:'testpassword'};
  expect((await request(app).patch('/users/' + a.id).send(data)).status).toBe(401);
  expect((await request(app).patch('/users/' + a.id).set('Authorization',auth(b.token)).send(data)).status).toBe(401);
  expect((await request(app).patch('/users/' + a.id).set('Authorization',auth(a.token)).send({...data,password:'incorrect'})).status).toBe(401);
  const ok = await request(app).patch('/users/' + a.id).set('Authorization',auth(a.token)).send(data);
  expect(ok.status).toBe(200);
  expect(ok.body.user.firstname).toBe('Updated');
  const empty = await request(app).patch('/users/' + a.id).set('Authorization',auth(a.token)).send({password:'testpassword'});
  expect(empty.status).toBe(400);
});
test('account deletion is restricted to its owner', async () => {
  const a = await signup('personA');
  const b = await signup('personB');
  expect((await request(app).delete('/users/' + a.id).set('Authorization',auth(b.token))).status).toBe(401);
  expect((await request(app).delete('/users/' + a.id).set('Authorization',auth(a.token))).status).toBe(200);
  expect((await request(app).get('/users/' + a.id).set('Authorization',auth(a.token))).status).toBe(404);
});
