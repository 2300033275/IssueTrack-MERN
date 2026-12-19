import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Calendar, Clock, Lock, CheckCircle2 } from 'lucide-react';
import { issueService } from '../services/issueService';
import { useToast } from '../context/ToastContext';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { LoadingSpinner } from '../components/StateViews';
import ErrorBanner from '../components/ErrorBanner';
import ConfirmModal from '../components/ConfirmModal';
import { ISSUE_STATUSES } from '../utils/constants';
import { formatDateTime, getErrorMessage, getInitials } from '../utils/format';

const IssueDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadIssue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueService.getIssueById(id);
      setIssue(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load issue details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleStatusChange = async (nextStatus) => {
    if (!issue || issue.status === nextStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await issueService.updateIssueStatus(issue._id, nextStatus);
      setIssue(updated);
      toast.success(`Issue status updated to "${updated.status}".`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update issue status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!issue) return;
    setDeleting(true);
    try {
      await issueService.deleteIssue(issue._id);
      toast.success('Issue deleted successfully.');
      navigate('/issues', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete issue.'));
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading issue details..." />;
  }

  if (error || !issue) {
    return (
      <div>
        <Link to="/issues" className="breadcrumb-link">
          <ArrowLeft size={15} />
          <span>Back to Issues</span>
        </Link>
        <ErrorBanner message={error || 'Issue not found.'} onRetry={loadIssue} />
      </div>
    );
  }

  return (
    <>
      <div>
        <Link to="/issues" className="breadcrumb-link">
          <ArrowLeft size={15} />
          <span>Back to Issues</span>
        </Link>

        <div className="page-header">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
              <CategoryBadge category={issue.category} />
            </div>
            <h1 className="page-heading">{issue.title}</h1>
          </div>

          {issue.isOwner && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to={`/issues/${issue._id}/edit`} className="btn btn-secondary">
                <Pencil size={15} />
                <span>Edit</span>
              </Link>
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => setShowDeleteModal(true)}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {!issue.isOwner && (
        <div className="alert alert-info">
          <Lock size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            You are viewing an issue created by <strong>{issue.createdBy?.name || 'another user'}</strong>.
            Only the issue owner can edit, change its status, or delete it.
          </span>
        </div>
      )}

      <div className="detail-layout">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Description</h2>
          </div>
          <div className="card-body">
            <p className="detail-description">{issue.description}</p>
          </div>
        </section>

        <aside className="card">
          <div className="card-header">
            <h2 className="card-title">Issue Details</h2>
          </div>
          <div className="card-body">
            <div className="detail-meta-list">
              <div className="detail-meta-item">
                <span className="detail-meta-label">Status</span>
                {issue.isOwner ? (
                  <select
                    className="form-select"
                    value={issue.status}
                    disabled={updatingStatus}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    aria-label="Update issue status"
                  >
                    {ISSUE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div>
                    <StatusBadge status={issue.status} />
                  </div>
                )}
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-label">Priority</span>
                <div>
                  <PriorityBadge priority={issue.priority} />
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-label">Category</span>
                <div>
                  <CategoryBadge category={issue.category} />
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-label">Reporter</span>
                <div className="reporter-box">
                  <div className="avatar-circle light" aria-hidden="true">
                    {getInitials(issue.createdBy?.name)}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      {issue.createdBy?.name || 'Unknown'}
                      {issue.isOwner ? ' (You)' : ''}
                    </div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {issue.createdBy?.jobTitle || issue.createdBy?.email || ''}
                    </div>
                  </div>
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-label">Created</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <Calendar size={14} className="text-muted" />
                  <span>{formatDateTime(issue.createdAt)}</span>
                </div>
              </div>

              <div className="detail-meta-item">
                <span className="detail-meta-label">Last Updated</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <Clock size={14} className="text-muted" />
                  <span>{formatDateTime(issue.updatedAt)}</span>
                </div>
              </div>

              {issue.resolvedAt && (
                <div className="detail-meta-item">
                  <span className="detail-meta-label">Resolved On</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--success)' }}>
                    <CheckCircle2 size={14} />
                    <span>{formatDateTime(issue.resolvedAt)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete issue"
        message={
          <>
            Are you sure you want to permanently delete <strong>{issue.title}</strong>?
            This action cannot be undone.
          </>
        }
        confirmLabel="Delete issue"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </>
  );
};

export default IssueDetailPage;
