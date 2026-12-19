import React, { useState } from 'react';
import { ISSUE_CATEGORIES, ISSUE_PRIORITIES, ISSUE_STATUSES } from '../utils/constants';

const IssueForm = ({
  initialValues = {},
  onSubmit,
  onCancel,
  submitLabel = 'Create Issue',
  submitting = false,
  showStatus = false,
}) => {
  const [values, setValues] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    category: initialValues.category || 'Bug',
    priority: initialValues.priority || 'Medium',
    status: initialValues.status || 'Open',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const title = values.title.trim();
    const description = values.description.trim();

    if (!title) {
      nextErrors.title = 'Issue title is required.';
    } else if (title.length < 3) {
      nextErrors.title = 'Title must be at least 3 characters long.';
    } else if (title.length > 120) {
      nextErrors.title = 'Title cannot exceed 120 characters.';
    }

    if (!description) {
      nextErrors.description = 'Issue description is required.';
    } else if (description.length < 10) {
      nextErrors.description = 'Description must be at least 10 characters long.';
    } else if (description.length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    if (!values.category) nextErrors.category = 'Please choose a category.';
    if (!values.priority) nextErrors.priority = 'Please choose a priority.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      category: values.category,
      priority: values.priority,
      status: values.status,
    });
  };

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <div className="form-label-row">
          <label htmlFor="issue-title" className="form-label">
            Issue Title <span className="form-required">*</span>
          </label>
          <span className="char-count tabular-nums">{values.title.length}/120</span>
        </div>
        <input
          id="issue-title"
          name="title"
          type="text"
          className={`form-input ${errors.title ? 'error' : ''}`}
          placeholder="e.g., Fix pagination reset when changing category filter"
          maxLength={120}
          value={values.title}
          onChange={handleChange}
          disabled={submitting}
        />
        {errors.title && <span className="form-error">{errors.title}</span>}
      </div>

      <div className={showStatus ? 'form-grid-3' : 'form-grid-2'}>
        <div className="form-group">
          <label htmlFor="issue-category" className="form-label">
            Category <span className="form-required">*</span>
          </label>
          <select
            id="issue-category"
            name="category"
            className={`form-select ${errors.category ? 'error' : ''}`}
            value={values.category}
            onChange={handleChange}
            disabled={submitting}
          >
            {ISSUE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="issue-priority" className="form-label">
            Priority <span className="form-required">*</span>
          </label>
          <select
            id="issue-priority"
            name="priority"
            className={`form-select ${errors.priority ? 'error' : ''}`}
            value={values.priority}
            onChange={handleChange}
            disabled={submitting}
          >
            {ISSUE_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          {errors.priority && <span className="form-error">{errors.priority}</span>}
        </div>

        {showStatus && (
          <div className="form-group">
            <label htmlFor="issue-status" className="form-label">
              Status <span className="form-required">*</span>
            </label>
            <select
              id="issue-status"
              name="status"
              className="form-select"
              value={values.status}
              onChange={handleChange}
              disabled={submitting}
            >
              {ISSUE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="form-group">
        <div className="form-label-row">
          <label htmlFor="issue-description" className="form-label">
            Description <span className="form-required">*</span>
          </label>
          <span className="char-count tabular-nums">{values.description.length}/2000</span>
        </div>
        <textarea
          id="issue-description"
          name="description"
          className={`form-textarea ${errors.description ? 'error' : ''}`}
          placeholder="Describe the issue clearly including steps to reproduce, expected behavior, and any relevant context..."
          maxLength={2000}
          value={values.description}
          onChange={handleChange}
          disabled={submitting}
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting && <span className="spinner spinner-sm" aria-hidden="true" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
};

export default IssueForm;
