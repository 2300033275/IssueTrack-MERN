const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getDashboardStats,
  getIssues,
  getIssueById,
  createIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
} = require('../controllers/issueController');
const {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} = require('../models/Issue');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

const idParamValidation = [
  param('id').isMongoId().withMessage('Invalid issue identifier.'),
];

const createIssueValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Issue title is required.')
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Issue description is required.')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters.'),
  body('category')
    .notEmpty()
    .withMessage('Category is required.')
    .isIn(ISSUE_CATEGORIES)
    .withMessage(`Category must be one of: ${ISSUE_CATEGORIES.join(', ')}`),
  body('priority')
    .notEmpty()
    .withMessage('Priority is required.')
    .isIn(ISSUE_PRIORITIES)
    .withMessage(`Priority must be one of: ${ISSUE_PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(ISSUE_STATUSES)
    .withMessage(`Status must be one of: ${ISSUE_STATUSES.join(', ')}`),
];

const updateIssueValidation = [
  ...idParamValidation,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Title must be between 3 and 120 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters.'),
  body('category')
    .optional()
    .isIn(ISSUE_CATEGORIES)
    .withMessage(`Category must be one of: ${ISSUE_CATEGORIES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(ISSUE_PRIORITIES)
    .withMessage(`Priority must be one of: ${ISSUE_PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(ISSUE_STATUSES)
    .withMessage(`Status must be one of: ${ISSUE_STATUSES.join(', ')}`),
];

const statusUpdateValidation = [
  ...idParamValidation,
  body('status')
    .notEmpty()
    .withMessage('Status is required.')
    .isIn(ISSUE_STATUSES)
    .withMessage(`Status must be one of: ${ISSUE_STATUSES.join(', ')}`),
];

const listQueryValidation = [
  query('status')
    .optional()
    .isIn(['All', ...ISSUE_STATUSES])
    .withMessage('Invalid status filter.'),
  query('priority')
    .optional()
    .isIn(['All', ...ISSUE_PRIORITIES])
    .withMessage('Invalid priority filter.'),
  query('category')
    .optional()
    .isIn(['All', ...ISSUE_CATEGORIES])
    .withMessage('Invalid category filter.'),
  query('scope')
    .optional()
    .isIn(['all', 'mine'])
    .withMessage('Scope must be "all" or "mine".'),
  query('sortBy')
    .optional()
    .isIn(['newest', 'oldest', 'priority', 'updated'])
    .withMessage('Invalid sort option.'),
];

router.get('/stats', getDashboardStats);
router.get('/', listQueryValidation, validateRequest, getIssues);
router.post('/', createIssueValidation, validateRequest, createIssue);
router.get('/:id', idParamValidation, validateRequest, getIssueById);
router.put('/:id', updateIssueValidation, validateRequest, updateIssue);
router.patch('/:id/status', statusUpdateValidation, validateRequest, updateIssueStatus);
router.delete('/:id', idParamValidation, validateRequest, deleteIssue);

module.exports = router;
