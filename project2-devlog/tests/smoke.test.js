// Smoke test: mock mongoose Model methods so we can exercise real routes/views without a DB.
const request = require('supertest');

// Mock the models BEFORE requiring app
jest.mock('../models/Post', () => ({
  find: () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }), lean: async () => [] }) }),
  distinct: async () => ['General'],
  findById: async () => null,
}));
jest.mock('../models/User', () => ({
  findOne: async () => null,
  create: async () => ({ _id: '1', username: 'x' }),
}));
jest.mock('connect-mongo', () => {
  const session = require('express-session');
  return { default: { create: () => new session.MemoryStore() } };
});

const app = require('../app');

describe('Routes render', () => {
  test('GET / renders home', async () => {
    const r = await request(app).get('/');
    expect(r.statusCode).toBe(200);
    expect(r.text).toContain('DevLog');
  });
  test('GET /signup renders', async () => {
    const r = await request(app).get('/signup');
    expect(r.statusCode).toBe(200);
    expect(r.text).toContain('Create your account');
  });
  test('GET /login renders', async () => {
    const r = await request(app).get('/login');
    expect(r.statusCode).toBe(200);
  });
  test('POST /signup validation catches mismatch', async () => {
    const r = await request(app).post('/signup').type('form')
      .send({ username: 'aaa', email: 'a@b.com', password: 'secret1', confirm: 'nope' });
    expect(r.statusCode).toBe(400);
    expect(r.text).toContain('Passwords do not match.');
  });
  test('GET /posts/new redirects when logged out (authorization)', async () => {
    const r = await request(app).get('/posts/new');
    expect(r.statusCode).toBe(302);
    expect(r.headers.location).toBe('/login');
  });
  test('GET /api/posts returns JSON', async () => {
    const r = await request(app).get('/api/posts');
    expect(r.statusCode).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
  });
  test('unknown route -> 404', async () => {
    const r = await request(app).get('/nope');
    expect(r.statusCode).toBe(404);
  });
});
