import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Eye,
  Pencil,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  SearchX,
  Lock,
} from 'lucide-react';
import { issueService } from '../services/issueService';
import { useToast } from '../context/ToastContext';
import IssueFilters from '../components/IssueFilters';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { LoadingSpinner, EmptyState } from '../components/StateViews';
import ErrorBanner from '../components/ErrorBanner';
import ConfirmModal from '../components/ConfirmModal';
import { ISSUE_STATUSES, STATUS_CLASS_MAP } from '../utils/constants';
import { formatDate, getErrorMessage } from '../utils/format';

const IssuesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  const initialScope = searchParams.get('scope') === 'mine' ? 'mine' : 'all';
  const initialCategory = searchParams.get('category') || 'All';

  const [scope, setScope] = useState(initialScope);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'All');
  const [priority, setPriority] = useState(searchParams.get('priority') || 'All');
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [issues, setIssues] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [issueToDelete, setIssueToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sync sidebar navigation (?scope=mine / ?category=...) cleanly into local state
  useEffect(() => {
    const paramScope = searchParams.get('scope') === 'mine' ? 'mine' : 'all';
    const paramCat = searchParams.get('category') || 'All';
    setScope(paramScope);
    if (paramCat !== category && searchParams.has('category')) {
      setCategory(paramCat);
      setPage(1);
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounce title search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueService.getIssues({
        scope,
        search: debouncedSearch,
        status,
        priority,
        category,
        sortBy,
        page,
        limit: 10,
      });
      setIssues(data.issues);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load issues.'));
    } finally {
      setLoading(false);
    }
  }, [scope, debouncedSearch, status, priority, category, sortBy, page]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleFilterChange = (key, value) => {
    setPage(1);
    if (key === 'status') setStatus(value);
    if (key === 'priority') setPriority(value);
    if (key === 'category') setCategory(value);
    if (key === 'sortBy') setSortBy(value);
  };

  const handleScopeChange = (nextScope) => {
    setScope(nextScope);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextScope === 'mine') {
      nextParams.set('scope', 'mine');
    } else {
      nextParams.delete('scope');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatus('All');
    setPriority('All');
    setCategory('All');
    setSortBy('newest');
    setPage(1);
    const nextParams = new URLSearchParams();
    if (scope === 'mine') nextParams.set('scope', 'mine');
    setSearchParams(nextParams, { replace: true });
  };

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    status !== 'All' ||
    priority !== 'All' ||
    category !== 'All' ||
    sortBy !== 'newest';

  const handleStatusChange = async (issue, nextStatus) => {
    if (issue.status === nextStatus) return;
    setUpdatingId(issue._id);
    try {
      const updated = await issueService.updateIssueStatus(issue._id, nextStatus);
      setIssues((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      toast.success(`Status changed to "${updated.status}".`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update issue status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!issueToDelete) return;
    setDeleting(true);
    try {
      await issueService.deleteIssue(issueToDelete._id);
      toast.success('Issue deleted successfully.');
      setIssueToDelete(null);
      if (issues.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchIssues();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete issue.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">{scope === 'mine' ? 'My Issues' : 'All Issues'}</h1>
          <p className="page-subheading">
            {scope === 'mine'
              ? 'Issues you have reported and can edit, update, or delete.'
              : 'Browse, search, and filter all reported issues across the workspace.'}
          </p>
        </div>
        <Link to="/issues/new" className="btn btn-primary">
          <Plus size={16} />
          <span>Create Issue</span>
        </Link>
      </div>

      <ErrorBanner message={error} onRetry={fetchIssues} />

      <section className="card">
        <IssueFilters
          searchValue={searchInput}
          status={status}
          priority={priority}
          category={category}
          sortBy={sortBy}
          scope={scope}
          totalResults={pagination.total}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={setSearchInput}
          onFilterChange={handleFilterChange}
          onScopeChange={handleScopeChange}
          onReset={handleResetFilters}
        />

        {loading ? (
          <LoadingSpinner label="Loading issues..." />
        ) : issues.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={hasActiveFilters ? 'No matching issues found' : 'No issues reported yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search query or clearing active filters.'
                : 'Get started by reporting a new issue to track.'
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetFilters}
                >
                  Clear filters
                </button>
              ) : (
                <Link to="/issues/new" className="btn btn-primary btn-sm">
                  <Plus size={14} />
                  <span>Create Issue</span>
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="table-responsive desktop-only">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title &amp; Reporter</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue._id}>
                      <td className="issue-title-cell">
                        <Link to={`/issues/${issue._id}`} className="issue-link">
                          {issue.title}
                        </Link>
                        <div className="issue-meta-sub">
                          Reported by {issue.createdBy?.name || 'Unknown'}
                          {issue.isOwner ? ' (You)' : ''}
                        </div>
                      </td>
                      <td>
                        <CategoryBadge category={issue.category} />
                      </td>
                      <td>
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td>
                        {issue.isOwner ? (
                          <select
                            aria-label={`Change status for ${issue.title}`}
                            className={`inline-status-select ${STATUS_CLASS_MAP[issue.status] || 'open'}`}
                            value={issue.status}
                            disabled={updatingId === issue._id}
                            onChange={(e) => handleStatusChange(issue, e.target.value)}
                          >
                            {ISSUE_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <StatusBadge status={issue.status} />
                        )}
                      </td>
                      <td className="text-muted" style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                        {formatDate(issue.createdAt)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="row-actions">
                          <Link
                            to={`/issues/${issue._id}`}
                            className="icon-btn"
                            title="View details"
                            aria-label={`View ${issue.title}`}
                          >
                            <Eye size={16} />
                          </Link>
                          {issue.isOwner ? (
                            <>
                              <Link
                                to={`/issues/${issue._id}/edit`}
                                className="icon-btn"
                                title="Edit issue"
                                aria-label={`Edit ${issue.title}`}
                              >
                                <Pencil size={15} />
                              </Link>
                              <button
                                type="button"
                                className="icon-btn danger"
                                title="Delete issue"
                                aria-label={`Delete ${issue.title}`}
                                onClick={() => setIssueToDelete(issue)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          ) : (
                            <span
                              className="icon-btn"
                              style={{ cursor: 'default', opacity: 0.45 }}
                              title="Only the issue creator can edit or delete"
                            >
                              <Lock size={14} />
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mobile-issue-list">
              {issues.map((issue) => (
                <div key={issue._id} className="mobile-issue-card">
                  <Link to={`/issues/${issue._id}`} className="issue-link">
                    {issue.title}
                  </Link>
                  <div className="mobile-issue-badges">
                    <CategoryBadge category={issue.category} />
                    <PriorityBadge priority={issue.priority} />
                    {!issue.isOwner && <StatusBadge status={issue.status} />}
                  </div>
                  <div className="issue-meta-sub">
                    {issue.createdBy?.name || 'Unknown'}
                    {issue.isOwner ? ' (You)' : ''} &middot; {formatDate(issue.createdAt)}
                  </div>
                  <div className="mobile-issue-footer">
                    {issue.isOwner ? (
                      <select
                        aria-label={`Change status for ${issue.title}`}
                        className={`inline-status-select ${STATUS_CLASS_MAP[issue.status] || 'open'}`}
                        value={issue.status}
                        disabled={updatingId === issue._id}
                        onChange={(e) => handleStatusChange(issue, e.target.value)}
                      >
                        {ISSUE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-muted" style={{ fontSize: 12 }}>
                        Read-only
                      </span>
                    )}
                    <div className="row-actions">
                      <Link
                        to={`/issues/${issue._id}`}
                        className="icon-btn"
                        aria-label={`View ${issue.title}`}
                      >
                        <Eye size={16} />
                      </Link>
                      {issue.isOwner && (
                        <>
                          <Link
                            to={`/issues/${issue._id}/edit`}
                            className="icon-btn"
                            aria-label={`Edit ${issue.title}`}
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn danger"
                            aria-label={`Delete ${issue.title}`}
                            onClick={() => setIssueToDelete(issue)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="pagination-bar">
                <span className="tabular-nums">
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                </span>
                <div className="pagination-controls">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={14} />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <ConfirmModal
        isOpen={Boolean(issueToDelete)}
        title="Delete issue"
        message={
          <>
            Are you sure you want to permanently delete{' '}
            <strong>{issueToDelete?.title}</strong>? This action cannot be undone.
          </>
        }
        confirmLabel="Delete issue"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIssueToDelete(null)}
      />
    </>
  );
};

export default IssuesPage;
