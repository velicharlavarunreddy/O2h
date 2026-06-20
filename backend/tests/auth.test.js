const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const bcrypt = require('bcryptjs');

jest.mock('../config/db', () => ({
  query: jest.fn(),
  initPromise: Promise.resolve()
}));

describe('Auth API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      // Mock db.query for findByUsername (return empty rows)
      db.query.mockResolvedValueOnce([[]]);
      // Mock db.query for create (return insertId)
      db.query.mockResolvedValueOnce([{ insertId: 1 }]);

      const res = await request(app)
        .post('/api/auth/register')
        .send({ username: 'testuser', password: 'password123' });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('message', 'User registered successfully');
      expect(res.body.user).toHaveProperty('username', 'testuser');
      expect(res.body.user).toHaveProperty('id', 1);
    });

    it('should return 400 if username is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ password: 'password123' });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Username and password are required');
    });

    it('should return 400 if password is too short', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ username: 'testuser', password: '123' });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Password must be at least 6 characters long');
    });

    it('should return 400 if username is already taken', async () => {
      // Mock db.query for findByUsername to return an existing user
      db.query.mockResolvedValueOnce([[{ id: 1, username: 'testuser', password: 'hashedpassword' }]]);

      const res = await request(app)
        .post('/api/auth/register')
        .send({ username: 'testuser', password: 'password123' });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Username is already taken');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      // Mock db.query for findByUsername to return user
      db.query.mockResolvedValueOnce([[{ id: 1, username: 'testuser', password: hashedPassword }]]);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'testuser', password: 'password123' });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('message', 'Login successful');
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('username', 'testuser');
    });

    it('should return 401 with invalid credentials', async () => {
      // Mock db.query for findByUsername to return user
      db.query.mockResolvedValueOnce([[{ id: 1, username: 'testuser', password: 'differenthash' }]]);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ username: 'testuser', password: 'wrongpassword' });

      expect(res.statusCode).toEqual(401);
      expect(res.body).toHaveProperty('error', 'Invalid username or password');
    });
  });
});
