const User = require('../models/User');
const { Issue } = require('../models/Issue');
const AppError = require('../utils/AppError');

/**
 * @desc    Get authenticated user profile with personal issue metrics
 * @route   GET /api/users/me
 * @access  Private
 */
const getMyProfile = async (req, res, next) => {
  try {
    const [total, open, inProgress, resolved] = await Promise.all([
      Issue.countDocuments({ createdBy: req.user._id }),
      Issue.countDocuments({ createdBy: req.user._id, status: 'Open' }),
      Issue.countDocuments({ createdBy: req.user._id, status: 'In Progress' }),
      Issue.countDocuments({ createdBy: req.user._id, status: 'Resolved' }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        user: req.user,
        issueSummary: { total, open, inProgress, resolved },
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update authenticated user profile details
 * @route   PUT /api/users/me
 * @access  Private
 */
const updateMyProfile = async (req, res, next) => {
  try {
    const { name, email, jobTitle } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return next(new AppError('User account not found.', 404));
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email) {
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
          return next(new AppError('That email address is already in use.', 409));
        }
        user.email = normalizedEmail;
      }
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (jobTitle !== undefined) {
      user.jobTitle = jobTitle.trim();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: user.toJSON() },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update authenticated user password
 * @route   PUT /api/users/me/password
 * @access  Private
 */
const updateMyPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (currentPassword === newPassword) {
      return next(new AppError('New password must be different from your current password.', 400));
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return next(new AppError('User account not found.', 404));
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect.', 401));
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    List basic workspace directory (non-sensitive fields only)
 * @route   GET /api/users
 * @access  Private
 */
const listUsers = async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('name jobTitle createdAt')
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  updateMyPassword,
  listUsers,
};
