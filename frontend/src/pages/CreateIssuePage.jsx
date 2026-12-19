import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { issueService } from '../services/issueService';
import { useToast } from '../context/ToastContext';
import IssueForm from '../components/IssueForm';
import ErrorBanner from '../components/ErrorBanner';
import { getErrorMessage } from '../utils/format';

const CreateIssuePage = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      const created = await issueService.createIssue(payload);
      toast.success('Issue created successfully.');
      navigate(`/issues/${created._id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create issue.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/issues" className="breadcrumb-link">
        <ArrowLeft size={15} />
        <span>Back to Issues</span>
      </Link>

      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 className="page-heading">Create New Issue</h1>
          <p className="page-subheading">
            Provide clear details so the issue can be prioritized and tracked accurately.
          </p>
        </div>
      </div>

      <section className="card">
        <div className="card-body">
          <div style={{ marginBottom: error ? 16 : 0 }}>
            <ErrorBanner message={error} />
          </div>
          <IssueForm
            onSubmit={handleSubmit}
            onCancel={() => navigate('/issues')}
            submitLabel="Create Issue"
            submitting={submitting}
            showStatus={false}
          />
        </div>
      </section>
    </div>
  );
};

export default CreateIssuePage;
