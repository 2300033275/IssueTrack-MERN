const mongoose = require('mongoose');
const {
  Issue,
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
} = require('../models/Issue');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');

const populateReporter = (query) =>
  query.populate('createdBy', 'name email jobTitle');

const serializeIssue = (issueDoc, currentUserId) => {
  const issue = issueDoc.toJSON ? issueDoc.toJSON() : issueDoc;
  const ownerId =
    issue.createdBy && typeof issue.createdBy === 'object'
      ? issue.createdBy._id
      : issue.createdBy;

  return {
    ...issue,
    isOwner: Boolean(ownerId && currentUserId && ownerId.toString() === currentUserId.toString()),
  };
};

/**
 * @desc    Get dashboard statistics and recent issues
 * @route   GET /api/issues/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const scope = req.query.scope === 'mine' ? 'mine' : 'all';
    const matchFilter =
      scope === 'mine'
        ? { createdBy: new mongoose.Types.ObjectId(req.user._id) }
        : {};

    const [statusCounts, priorityCounts, categoryCounts, recentDocs, myIssuesCount] =
      await Promise.all([
        Issue.aggregate([
          { $match: matchFilter },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Issue.aggregate([
          { $match: matchFilter },
          { $group: { _id: '$priority', count: { $sum: 1 } } },
        ]),
        Issue.aggregate([
          { $match: matchFilter },
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
        ]),
        populateReporter(
          Issue.find(matchFilter).sort({ createdAt: -1 }).limit(6)
        ).lean(),
        Issue.countDocuments({ createdBy: req.user._id }),
      ]);

    const statusMap = { Open: 0, 'In Progress': 0, Resolved: 0 };
    statusCounts.forEach(({ _id, count }) => {
      if (_id in statusMap) statusMap[_id] = count;
    });

    const prioritySummary = { Low: 0, Medium: 0, High: 0 };
    priorityCounts.forEach(({ _id, count }) => {
      if (_id in prioritySummary) prioritySummary[_id] = count;
    });

    const total = statusMap.Open + statusMap['In Progress'] + statusMap.Resolved;
    const resolutionRate = total > 0 ? Math.round((statusMap.Resolved / total) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        scope,
        summary: {
          total,
          open: statusMap.Open,
          inProgress: statusMap['In Progress'],
          resolved: statusMap.Resolved,
          myIssues: myIssuesCount,
          resolutionRate,
        },
        prioritySummary,
        categorySummary: categoryCounts.map(({ _id, count }) => ({
          category: _id,
          count,
        })),
        recentIssues: recentDocs.map((doc) => serializeIssue(doc, req.user._id)),
        meta: {
          categories: ISSUE_CATEGORIES,
          priorities: ISSUE_PRIORITIES,
          statuses: ISSUE_STATUSES,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    List issues with search, filtering, sorting, and pagination
 * @route   GET /api/issues
 * @access  Private
 */
const getIssues = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      category,
      scope = 'all',
      sortBy = 'newest',
    } = req.query;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const filter = {};

    if (scope === 'mine') {
      filter.createdBy = req.user._id;
    }

    if (search && search.trim()) {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    let issues;
    let total;

    if (sortBy === 'priority') {
      const pipeline = [
        { $match: filter },
        {
          $addFields: {
            priorityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { priorityRank: -1, createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'createdBy',
            foreignField: '_id',
            as: 'createdBy',
            pipeline: [{ $project: { name: 1, email: 1, jobTitle: 1 } }],
          },
        },
        { $unwind: { path: '$createdBy', preserveNullAndEmptyArrays: true } },
        { $project: { priorityRank: 0, __v: 0 } },
      ];

      [issues, total] = await Promise.all([
        Issue.aggregate(pipeline),
        Issue.countDocuments(filter),
      ]);
    } else {
      const sortMap = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        updated: { updatedAt: -1 },
      };
      const sortSpec = sortMap[sortBy] || sortMap.newest;

      [issues, total] = await Promise.all([
        populateReporter(
          Issue.find(filter)
            .sort(sortSpec)
            .skip((page - 1) * limit)
            .limit(limit)
        ).lean(),
        Issue.countDocuments(filter),
      ]);
    }

    return res.status(200).json({
      success: true,
      data: {
        issues: issues.map((doc) => serializeIssue(doc, req.user._id)),
        pagination: {
          total,
          page,
          limit,
          pages: Math.max(1, Math.ceil(total / limit)),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Get single issue details by ID
 * @route   GET /api/issues/:id
 * @access  Private
 */
const getIssueById = async (req, res, next) => {
  try {
    const issue = await populateReporter(Issue.findById(req.params.id)).lean();

    if (!issue) {
      return next(new AppError('Issue not found.', 404));
    }

    return res.status(200).json({
      success: true,
      data: {
        issue: serializeIssue(issue, req.user._id),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Create a new issue
 * @route   POST /api/issues
 * @access  Private
 */
const createIssue = async (req, res, next) => {
  try {
    const { title, description, category, priority, status } = req.body;

    const issue = await Issue.create({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: status || 'Open',
      createdBy: req.user._id,
    });

    await issue.populate('createdBy', 'name email jobTitle');

    return res.status(201).json({
      success: true,
      message: 'Issue created successfully.',
      data: {
        issue: serializeIssue(issue, req.user._id),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update an existing issue (owner only)
 * @route   PUT /api/issues/:id
 * @access  Private (Owner only)
 */
const updateIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return next(new AppError('Issue not found.', 404));
    }

    if (issue.createdBy.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You do not have permission to edit another user’s issue.', 403)
      );
    }

    const { title, description, category, priority, status } = req.body;

    if (title !== undefined) issue.title = title.trim();
    if (description !== undefined) issue.description = description.trim();
    if (category !== undefined) issue.category = category;
    if (priority !== undefined) issue.priority = priority;
    if (status !== undefined) issue.status = status;

    await issue.save();
    await issue.populate('createdBy', 'name email jobTitle');

    return res.status(200).json({
      success: true,
      message: 'Issue updated successfully.',
      data: {
        issue: serializeIssue(issue, req.user._id),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update only the status of an issue (owner only)
 * @route   PATCH /api/issues/:id/status
 * @access  Private (Owner only)
 */
const updateIssueStatus = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return next(new AppError('Issue not found.', 404));
    }

    if (issue.createdBy.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You do not have permission to change the status of another user’s issue.', 403)
      );
    }

    issue.status = req.body.status;
    await issue.save();
    await issue.populate('createdBy', 'name email jobTitle');

    return res.status(200).json({
      success: true,
      message: `Issue status updated to "${issue.status}".`,
      data: {
        issue: serializeIssue(issue, req.user._id),
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Delete an issue (owner only)
 * @route   DELETE /api/issues/:id
 * @access  Private (Owner only)
 */
const deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return next(new AppError('Issue not found.', 404));
    }

    if (issue.createdBy.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You do not have permission to delete another user’s issue.', 403)
      );
    }

    await issue.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Issue deleted successfully.',
      data: { id: req.params.id },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDashboardStats,
  getIssues,
  getIssueById,
  createIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
};
