const mongoose = require('mongoose');

const ISSUE_CATEGORIES = [
  'Bug',
  'Feature',
  'UI/UX',
  'Performance',
  'Security',
  'Backend',
  'Database',
  'Documentation',
  'Other',
];

const ISSUE_PRIORITIES = ['Low', 'Medium', 'High'];

const ISSUE_STATUSES = ['Open', 'In Progress', 'Resolved'];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Issue description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ISSUE_CATEGORIES,
        message: 'Category "{VALUE}" is not supported',
      },
      default: 'Bug',
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: ISSUE_PRIORITIES,
        message: 'Priority "{VALUE}" must be Low, Medium, or High',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ISSUE_STATUSES,
        message: 'Status "{VALUE}" must be Open, In Progress, or Resolved',
      },
      default: 'Open',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Issue creator reference is required'],
      index: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for fast filtering, sorting, and dashboard aggregations
issueSchema.index({ status: 1, priority: 1, category: 1 });
issueSchema.index({ createdBy: 1, createdAt: -1 });
issueSchema.index({ createdAt: -1 });

// Keep resolvedAt synchronized with status transitions
issueSchema.pre('save', function syncResolvedAt(next) {
  if (this.isModified('status')) {
    if (this.status === 'Resolved' && !this.resolvedAt) {
      this.resolvedAt = new Date();
    } else if (this.status !== 'Resolved') {
      this.resolvedAt = null;
    }
  }
  next();
});

const Issue = mongoose.model('Issue', issueSchema);

module.exports = {
  Issue,
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
};
