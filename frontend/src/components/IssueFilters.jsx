import React from 'react';
import { Search, X, RotateCcw } from 'lucide-react';
import { ISSUE_CATEGORIES, ISSUE_PRIORITIES, ISSUE_STATUSES } from '../utils/constants';

const IssueFilters = ({
  searchValue,
  status,
  priority,
  category,
  sortBy,
  scope,
  totalResults,
  hasActiveFilters,
  onSearchChange,
  onFilterChange,
  onScopeChange,
  onReset,
}) => (
  <div className="filters-bar">
    <div className="filters-row">
      <div className="search-input-wrap">
        <Search size={15} className="search-input-icon" aria-hidden="true" />
        <input
          type="text"
          className="form-input search-input"
          placeholder="Search issues by title..."
          aria-label="Search issues by title"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchValue && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <select
        className="form-select"
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onFilterChange('status', e.target.value)}
      >
        <option value="All">All Statuses</option>
        {ISSUE_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        className="form-select"
        aria-label="Filter by priority"
        value={priority}
        onChange={(e) => onFilterChange('priority', e.target.value)}
      >
        <option value="All">All Priorities</option>
        {ISSUE_PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <select
        className="form-select"
        aria-label="Filter by category"
        value={category}
        onChange={(e) => onFilterChange('category', e.target.value)}
      >
        <option value="All">All Categories</option>
        {ISSUE_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        className="form-select"
        aria-label="Sort issues"
        value={sortBy}
        onChange={(e) => onFilterChange('sortBy', e.target.value)}
      >
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="updated">Recently updated</option>
        <option value="priority">Highest priority</option>
      </select>
    </div>

    <div className="filters-meta-row">
      <div className="segmented-control" role="tablist" aria-label="Issue scope">
        <button
          type="button"
          role="tab"
          aria-selected={scope === 'all'}
          className={`segmented-btn ${scope === 'all' ? 'active' : ''}`}
          onClick={() => onScopeChange('all')}
        >
          All Issues
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scope === 'mine'}
          className={`segmented-btn ${scope === 'mine' ? 'active' : ''}`}
          onClick={() => onScopeChange('mine')}
        >
          My Issues
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="text-muted tabular-nums" style={{ fontSize: 12.5 }}>
          {totalResults} {totalResults === 1 ? 'issue' : 'issues'} found
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onReset}
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  </div>
);

export default IssueFilters;
