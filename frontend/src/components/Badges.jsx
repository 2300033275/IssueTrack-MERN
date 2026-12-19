import React from 'react';
import { PRIORITY_CLASS_MAP, STATUS_CLASS_MAP } from '../utils/constants';

export const StatusBadge = ({ status }) => {
  const key = STATUS_CLASS_MAP[status] || 'open';
  return (
    <span className={`badge badge-status-${key}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const key = PRIORITY_CLASS_MAP[priority] || 'medium';
  return (
    <span className={`badge badge-priority-${key}`}>
      {priority}
    </span>
  );
};

export const CategoryBadge = ({ category }) => (
  <span className="badge badge-category">{category}</span>
);
