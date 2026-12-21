require('dotenv').config();
process.env.NODE_ENV = 'test';
process.env.ADMIN_KEY = 'test-key';

const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const { Issue } = require('../models/Issue');

const validIssue = {
  title: 'Water leakage in corridor',
  description: 'Water is leaking from the ceiling near room 204.',
  category: 'water',
  location: 'Block B, Floor 2',
  reportedBy: 'Sakshi',
};

beforeAll(async () => {
  // Safety: tests wipe data, so they must never run against the real database.
  if (!process.env.MONGO_URI_TEST) throw new Error('Set MONGO_URI_TEST in .env before running tests');
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

afterEach(async () => {
  await Issue.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('POST /api/issues', () => {
  it('creates an issue with valid data and adds the first timeline entry', async () => {
    const res = await request(app).post('/api/issues').send(validIssue);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('open');
    expect(res.body.timeline).toHaveLength(1);
    expect(await Issue.countDocuments()).toBe(1);
  });

  it('returns 400 when the title is missing', async () => {
    const { title, ...noTitle } = validIssue;
    const res = await request(app).post('/api/issues').send(noTitle);
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('title');
    expect(await Issue.countDocuments()).toBe(0);
  });
});

describe('GET /api/issues', () => {
  it('filters by status', async () => {
    await Issue.create({ ...validIssue, status: 'open' });
    await Issue.create({ ...validIssue, title: 'Wifi down in library', category: 'wifi', status: 'resolved' });

    const res = await request(app).get('/api/issues?status=resolved');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].category).toBe('wifi');
  });

  it('returns only issues matching the search term', async () => {
    await Issue.create({
      ...validIssue,
      title: 'Water leak near library',
      description: 'A pipe is leaking beside the campus library entrance.',
      location: 'Library entrance',
    });
    await Issue.create({
      ...validIssue,
      title: 'Broken light in hallway',
      description: 'The lights have stopped working near the east stairwell.',
      category: 'electricity',
      location: 'East stairwell',
    });

    const res = await request(app).get('/api/issues?search=library');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Water leak near library');
  });
});

describe('PATCH /api/issues/:id/status', () => {
  it('returns 403 without the admin key', async () => {
    const issue = await Issue.create(validIssue);
    const res = await request(app).patch(`/api/issues/${issue._id}/status`).send({ status: 'resolved' });
    expect(res.status).toBe(403);
  });

  it('changes the status and appends a timeline entry with the admin key', async () => {
    const issue = await Issue.create({ ...validIssue, timeline: [{ status: 'open', note: 'Issue reported' }] });
    const res = await request(app)
      .patch(`/api/issues/${issue._id}/status`)
      .set('x-admin-key', 'test-key')
      .send({ status: 'in-progress', note: 'Plumber assigned' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('in-progress');
    expect(res.body.timeline).toHaveLength(2);
    expect(res.body.timeline[1].note).toBe('Plumber assigned');
  });
});

describe('DELETE /api/issues/:id', () => {
  it('returns 403 without the admin key', async () => {
    const issue = await Issue.create(validIssue);

    const res = await request(app).delete(`/api/issues/${issue._id}`);

    expect(res.status).toBe(403);
    expect(await Issue.findById(issue._id)).not.toBeNull();
  });

  it('deletes an issue and returns 200 with the admin key', async () => {
    const issue = await Issue.create(validIssue);

    const res = await request(app)
      .delete(`/api/issues/${issue._id}`)
      .set('x-admin-key', 'test-key');

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Issue deleted');
    expect(await Issue.findById(issue._id)).toBeNull();
  });

  it('returns 404 for an unknown id with the admin key', async () => {
    const id = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/issues/${id}`)
      .set('x-admin-key', 'test-key');

    expect(res.status).toBe(404);
  });
});

describe('GET /api/issues/:id', () => {
  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    const bad = await request(app).get('/api/issues/abc');
    expect(bad.status).toBe(400);

    const missing = await request(app).get(`/api/issues/${new mongoose.Types.ObjectId()}`);
    expect(missing.status).toBe(404);
  });
});

describe('GET /api/admin/verify', () => {
  it('accepts the right key and rejects a wrong one', async () => {
    const ok = await request(app).get('/api/admin/verify').set('x-admin-key', 'test-key');
    expect(ok.status).toBe(200);
    const bad = await request(app).get('/api/admin/verify').set('x-admin-key', 'wrong');
    expect(bad.status).toBe(403);
  });
});
