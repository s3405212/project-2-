// tests/auth.test.js — Unit/integration tests with Jest + Supertest + in-memory Mongo
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  process.env.SESSION_SECRET = 'test-secret';
  app = require('../app');
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('Auth flow', () => {
  test('GET /signup returns the signup page', async () => {
    const res = await request(app).get('/signup');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Create your account');
  });

  test('Signup rejects mismatched passwords (validation)', async () => {
    const res = await request(app).post('/signup').type('form').send({
      username: 'tester',
      email: 'tester@example.com',
      password: 'secret123',
      confirm: 'different',
    });
    expect(res.statusCode).toBe(400);
    expect(res.text).toContain('Passwords do not match.');
  });

  test('Signup succeeds and redirects', async () => {
    const res = await request(app).post('/signup').type('form').send({
      username: 'alice',
      email: 'alice@example.com',
      password: 'secret123',
      confirm: 'secret123',
    });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe('/posts');
  });

  test('Login fails with wrong password', async () => {
    const res = await request(app).post('/login').type('form').send({
      email: 'alice@example.com',
      password: 'wrongpass',
    });
    expect(res.statusCode).toBe(401);
    expect(res.text).toContain('Invalid email or password.');
  });
});
