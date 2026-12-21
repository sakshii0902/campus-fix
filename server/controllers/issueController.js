const { Issue, STATUSES, CATEGORIES } = require('../models/Issue');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const notFoundError = () => Object.assign(new Error('Issue not found'), { status: 404 });

// POST /api/issues
const createIssue = asyncHandler(async (req, res) => {
  // Pick only the allowed fields so a client cannot set status or timeline directly.
  const { title, description, category, location, priority, reportedBy, contact } = req.body;

  const issue = await Issue.create({
    title,
    description,
    category,
    location,
    priority,
    reportedBy,
    contact,
    timeline: [{ status: 'open', note: 'Issue reported' }],
  });

  res.status(201).json(issue);
});

// GET /api/issues?status=&category=&search=
const listIssues = asyncHandler(async (req, res) => {
  const { status, category, search } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (category) filter.category = category;
  if (search) {
    const pattern = new RegExp(escapeRegex(String(search)), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }, { location: pattern }];
  }

  const issues = await Issue.find(filter).sort({ createdAt: -1 });
  res.json(issues);
});

// GET /api/issues/:id
const getIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) throw notFoundError();
  res.json(issue);
});

// PATCH /api/issues/:id/status   (admin)
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const issue = await Issue.findById(req.params.id);
  if (!issue) throw notFoundError();

  issue.status = status;
  issue.timeline.push({ status, note: note || '' });
  await issue.save();

  res.json(issue);
});

// DELETE /api/issues/:id   (admin)
const deleteIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) throw notFoundError();
  res.json({ message: 'Issue deleted' });
});

// GET /api/issues/stats
const getStats = asyncHandler(async (req, res) => {
  const [statusRows, categoryRows] = await Promise.all([
    Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Issue.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);

  // Start every key at 0 so the frontend always receives the same shape.
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  statusRows.forEach((r) => { byStatus[r._id] = r.count; });
  categoryRows.forEach((r) => { byCategory[r._id] = r.count; });

  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  res.json({ total, byStatus, byCategory });
});

module.exports = { createIssue, listIssues, getIssue, updateStatus, deleteIssue, getStats };
