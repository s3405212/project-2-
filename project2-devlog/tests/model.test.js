// tests/model.test.js — Unit tests for the User model password hashing
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('User model', () => {
  test('hashes the password on save', async () => {
    const user = await User.create({ username: 'bob', email: 'bob@example.com', password: 'plaintext1' });
    expect(user.password).not.toBe('plaintext1');
    expect(user.password.length).toBeGreaterThan(20);
  });

  test('comparePassword verifies correctly', async () => {
    const user = await User.findOne({ email: 'bob@example.com' });
    expect(await user.comparePassword('plaintext1')).toBe(true);
    expect(await user.comparePassword('nope')).toBe(false);
  });
});
