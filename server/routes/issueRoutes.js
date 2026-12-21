const express = require('express');
const c = require('../controllers/issueController');
const adminOnly = require('../middleware/adminOnly');
const validate = require('../middleware/validate');
const { createIssueRules, updateStatusRules } = require('../validators/issueValidators');

const router = express.Router();

router.post('/', createIssueRules, validate, c.createIssue);
router.get('/', c.listIssues);

// IMPORTANT: /stats must be declared before /:id, otherwise Express
// would treat the word "stats" as an issue ID.
router.get('/stats', c.getStats);

router.get('/:id', c.getIssue);
router.patch('/:id/status', adminOnly, updateStatusRules, validate, c.updateStatus);
router.delete('/:id', adminOnly, c.deleteIssue);

module.exports = router;
