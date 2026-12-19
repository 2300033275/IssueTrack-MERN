import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { issueService } from '../services/issueService';
import { useToast } from '../context/ToastContext';
import IssueForm from '../components/IssueForm';
import { LoadingSpinner } from '../components/StateViews';
import ErrorBanner from '../components/ErrorBanner';
import { getErrorMessage } from '../utils/format';

const EditIssuePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadIssue = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await issueService.getIssueById(id);
      setIssue(data);
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Failed to load issue for editing.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIssue();
  }, [loadIssue]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await issueService.updateIssue(id, payload);
      toast.success('Issue updated successfully.');
      navigate(`/issues/${id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to update issue.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading issue..." />;
  }

  if (loadError || !issue) {
    return (
      <div>
        <Link to="/issues" className="breadcrumb-link">
          <ArrowLeft size={15} />
          <span>Back to Issues</span>
        </Link>
        <ErrorBanner message={loadError || 'Issue not found.'} onRetry={loadIssue} />
      </div>
    );
  }

  if (!issue.isOwner) {
    return (
      <div style={{ maxWidth: 680 }}>
        <Link to={`/issues/${id}`} className="breadcrumb-link">
          <ArrowLeft size={15} />
          <span>Back to Issue Details</span>
        </Link>
        <div className="alert alert-error" style={{ marginTop: 12 }}>
          <Lock size={17} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Access Denied:</strong> You do not have permission to edit an issue
            created by {issue.createdBy?.name || 'another user'}.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to={`/issues/${id}`} className="breadcrumb-link">
        <ArrowLeft size={15} />
        <span>Back to Issue Details</span>
      </Link>

      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-heading">Edit Issue</h1>
          <p className="page-subheading">Update issue details, priority, category, or status.</p>
        </div>
      </div>

      <section className="card">
        <div className="card-body">
          <div style={{ marginBottom: submitError ? 16 : 0 }}>
            <ErrorBanner message={submitError} />
          </div>
          <IssueForm
            initialValues={issue}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/issues/${id}`)}
            submitLabel="Save Changes"
            submitting={submitting}
            showStatus
          />
        </div>
      </section>
    </div>
  );
};

export default EditIssuePage;
