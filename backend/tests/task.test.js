const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const jwt = require('jsonwebtoken');

jest.mock('../config/db', () => ({
  query: jest.fn(),
  initPromise: Promise.resolve()
}));

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_token_key_for_task_manager_app_2026';
const mockUser = { id: 1, username: 'testuser' };
const mockToken = jwt.sign(mockUser, JWT_SECRET);

describe('Tasks API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/tasks', () => {
    it('should return tasks with pagination details', async () => {
      // Mock db.query for total count
      db.query.mockResolvedValueOnce([[{ total: 1 }]]);
      // Mock db.query for tasks fetch
      db.query.mockResolvedValueOnce([
        [{ id: 1, title: 'Test Task', description: 'This is a long description that meets validation rules', status: 'Pending', created_at: '2026-06-20T08:00:00Z', user_id: 1 }]
      ]);

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('tasks');
      expect(res.body.tasks.length).toEqual(1);
      expect(res.body.pagination).toHaveProperty('total', 1);
      expect(res.body.pagination).toHaveProperty('page', 1);
    });

    it('should return 401 if token is not provided', async () => {
      const res = await request(app).get('/api/tasks');
      expect(res.statusCode).toEqual(401);
    });
  });

  describe('POST /api/tasks', () => {
    it('should create task successfully when validation passes', async () => {
      db.query.mockResolvedValueOnce([{ insertId: 2 }]);

      const taskData = {
        title: 'New Task Title',
        description: 'This is a very long description to pass validation of at least 20 characters',
        status: 'In Progress'
      };

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`)
        .send(taskData);

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('id', 2);
      expect(res.body).toHaveProperty('title', taskData.title);
      expect(res.body).toHaveProperty('status', taskData.status);
    });

    it('should return 400 if title is missing', async () => {
      const taskData = {
        description: 'This is a very long description to pass validation of at least 20 characters',
        status: 'Pending'
      };

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`)
        .send(taskData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Title is required');
    });

    it('should return 400 if description is less than 20 characters', async () => {
      const taskData = {
        title: 'Valid Title',
        description: 'Too short',
        status: 'Pending'
      };

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${mockToken}`)
        .send(taskData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Description must be at least 20 characters long');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update task status successfully', async () => {
      db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const res = await request(app)
        .put('/api/tasks/1')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({ status: 'Completed' });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('message', 'Task status updated successfully');
      expect(res.body).toHaveProperty('status', 'Completed');
    });

    it('should return 400 if status is invalid', async () => {
      const res = await request(app)
        .put('/api/tasks/1')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({ status: 'InvalidStatus' });

      expect(res.statusCode).toEqual(400);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete task successfully', async () => {
      db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const res = await request(app)
        .delete('/api/tasks/1')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('message', 'Task deleted successfully');
    });

    it('should return 404 if task not found or unauthorized', async () => {
      db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);

      const res = await request(app)
        .delete('/api/tasks/999')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(404);
    });
  });

  describe('GET /api/tasks/stats', () => {
    it('should fetch user statistics correctly', async () => {
      db.query.mockResolvedValueOnce([[{ total: 5, pending: 2, inProgress: 1, completed: 2 }]]);

      const res = await request(app)
        .get('/api/tasks/stats')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual({
        total: 5,
        pending: 2,
        inProgress: 1,
        completed: 2
      });
    });
  });
});
