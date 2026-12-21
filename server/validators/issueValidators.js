const { body } = require('express-validator');
const { CATEGORIES, STATUSES, PRIORITIES } = require('../models/Issue');

const createIssueRules = [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5-100 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('priority').optional().isIn(PRIORITIES).withMessage(`Priority must be one of: ${PRIORITIES.join(', ')}`),
  body('reportedBy').trim().notEmpty().withMessage('Your name is required'),
  body('contact').optional().trim().isLength({ max: 60 }).withMessage('Contact is too long'),
];

const updateStatusRules = [
  body('status').isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
  body('note').optional().trim().isLength({ max: 300 }).withMessage('Note must be at most 300 characters'),
];

module.exports = { createIssueRules, updateStatusRules };
