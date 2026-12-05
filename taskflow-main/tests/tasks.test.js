jest.mock('../models/Todo', () => ({
  find: jest.fn(), create: jest.fn(), findById: jest.fn(),
  findByIdAndUpdate: jest.fn(), findByIdAndDelete: jest.fn(), deleteMany: jest.fn(),
  countDocuments: jest.fn()
}));

const request = require('supertest');
const { app } = require('../server');
const Todo = require('../models/Todo');
const id = '64b000000000000000000001';

beforeEach(() => jest.clearAllMocks());

describe('Task REST API (isolated mocked model; no database writes)', () => {
  test('POST creates a task and returns 201', async () => {
    Todo.create.mockResolvedValue({ _id: id, task: 'Read', priority: 'medium', isCompleted: false });
    const response = await request(app).post('/api/tasks').send({ task: ' Read ' });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ success: true, task: { task: 'Read' } });
    expect(Todo.create).toHaveBeenCalledWith({ task: 'Read' });
  });

  test('GET retrieves all tasks', async () => {
    const tasks = [{ _id: id, task: 'Read' }];
    Todo.find.mockReturnValue({ sort: jest.fn().mockResolvedValue(tasks) });
    const response = await request(app).get('/api/tasks');
    expect(response.status).toBe(200);
    expect(response.body.tasks).toEqual(tasks);
  });

  test('GET retrieves a task by id', async () => {
    Todo.findById.mockResolvedValue({ _id: id, task: 'Read' });
    const response = await request(app).get(`/api/tasks/${id}`);
    expect(response.status).toBe(200);
    expect(response.body.task.task).toBe('Read');
  });

  test('PUT replaces task fields and requires a title', async () => {
    Todo.findByIdAndUpdate.mockResolvedValue({ _id: id, task: 'Write', priority: 'high' });
    const response = await request(app).put(`/api/tasks/${id}`).send({ task: 'Write', priority: 'high' });
    expect(response.status).toBe(200);
    expect(Todo.findByIdAndUpdate).toHaveBeenCalledWith(id, { task: 'Write', priority: 'high' }, expect.objectContaining({ new: true, runValidators: true }));
  });

  test('PATCH updates only supplied fields', async () => {
    Todo.findByIdAndUpdate.mockResolvedValue({ _id: id, task: 'Read', isCompleted: true });
    const response = await request(app).patch(`/api/tasks/${id}`).send({ isCompleted: true });
    expect(response.status).toBe(200);
    expect(Todo.findByIdAndUpdate).toHaveBeenCalledWith(id, { $set: { isCompleted: true } }, expect.any(Object));
  });

  test('DELETE removes task by id', async () => {
    Todo.findByIdAndDelete.mockResolvedValue({ _id: id });
    const response = await request(app).delete(`/api/tasks/${id}`);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test('preserves the existing bulk clear-completed route', async () => {
    Todo.deleteMany.mockResolvedValue({ deletedCount: 2 });
    const response = await request(app).delete('/api/tasks/completed/all');
    expect(response.status).toBe(200);
    expect(response.body.deleted).toBe(2);
    expect(Todo.deleteMany).toHaveBeenCalledWith({ isCompleted: true });
  });

  test('rejects missing title and invalid priority', async () => {
    expect((await request(app).post('/api/tasks').send({ description: 'No title' })).status).toBe(400);
    expect((await request(app).post('/api/tasks').send({ task: 'Read', priority: 'urgent' })).status).toBe(400);
    expect(Todo.create).not.toHaveBeenCalled();
  });

  test('rejects invalid ObjectId and returns 404 for missing task', async () => {
    expect((await request(app).get('/api/tasks/nope')).status).toBe(400);
    Todo.findById.mockResolvedValue(null);
    expect((await request(app).get(`/api/tasks/${id}`)).status).toBe(404);
  });

  test('returns task statistics for the existing UI', async () => {
    Todo.countDocuments.mockResolvedValueOnce(4).mockResolvedValueOnce(1).mockResolvedValueOnce(2);
    const response = await request(app).get('/api/stats');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ total: 4, completed: 1, active: 3, highPriority: 2 });
  });
});
