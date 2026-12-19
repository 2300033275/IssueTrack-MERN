const express = require('express');
const { body } = require('express-validator');
const {
  getMyProfile,
  updateMyProfile,
  updateMyPassword,
  listUsers,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', listUsers);
router.get('/me', getMyProfile);

router.put(
  '/me',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email address.'),
    body('jobTitle')
      .optional()
      .trim()
      .isLength({ max: 80 })
      .withMessage('Job title cannot exceed 80 characters.'),
  ],
  validateRequest,
  updateMyProfile
);

router.put(
  '/me/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .notEmpty()
      .withMessage('New password is required.')
      .isLength({ min: 6, max: 128 })
      .withMessage('New password must be at least 6 characters long.'),
  ],
  validateRequest,
  updateMyPassword
);

module.exports = router;
