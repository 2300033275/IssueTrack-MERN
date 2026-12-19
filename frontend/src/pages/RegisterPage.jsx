import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/format';
import ErrorBanner from '../components/ErrorBanner';

const RegisterPage = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    jobTitle: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (error) setError('');
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError('');
    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        jobTitle: form.jobTitle.trim() || 'Software Engineer',
        password: form.password,
      });
      toast.success(`Account created! Welcome, ${user.name}.`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <div className="brand-link">
          <div className="brand-mark">
            <ShieldCheck size={19} />
          </div>
          <div className="brand-text">
            <span className="brand-name">IssueTrack</span>
            <span className="brand-tagline">Smart Issue Management System</span>
          </div>
        </div>

        <div className="auth-showcase-body">
          <h1 className="auth-showcase-title">
            Start reporting and resolving issues in seconds.
          </h1>
          <p className="auth-showcase-desc">
            Create your account to log bugs, track priorities, collaborate transparently,
            and keep every release on schedule.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Full CRUD lifecycle stored persistently in MongoDB</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Clean, responsive SaaS dashboard for desktop and mobile</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Your issues stay protected under your account identity</span>
            </div>
          </div>
        </div>

        <div className="auth-showcase-footer">
          IssueTrack &middot; Frigga Cloud Labs Technical Assessment
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <h2 className="auth-card-title">Create your account</h2>
          <p className="auth-card-subtitle">
            Register to begin managing issues in IssueTrack.
          </p>

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <ErrorBanner message={error} />

            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full name <span className="form-required">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                autoComplete="name"
                className={`form-input ${fieldErrors.name ? 'error' : ''}`}
                placeholder="e.g., Priya Nair"
                value={form.name}
                onChange={handleChange}
                disabled={submitting}
              />
              {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email address <span className="form-required">*</span>
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                className={`form-input ${fieldErrors.email ? 'error' : ''}`}
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                disabled={submitting}
              />
              {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-job" className="form-label">
                Role / Job title
              </label>
              <input
                id="reg-job"
                name="jobTitle"
                type="text"
                className="form-input"
                placeholder="e.g., Full Stack Developer"
                value={form.jobTitle}
                onChange={handleChange}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password <span className="form-required">*</span>
              </label>
              <div className="search-input-wrap">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input ${fieldErrors.password ? 'error' : ''}`}
                  style={{ paddingRight: 38 }}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="form-error">{fieldErrors.password}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm" className="form-label">
                Confirm password <span className="form-required">*</span>
              </label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                className={`form-input ${fieldErrors.confirmPassword ? 'error' : ''}`}
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={handleChange}
                disabled={submitting}
              />
              {fieldErrors.confirmPassword && (
                <span className="form-error">{fieldErrors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting && <span className="spinner spinner-sm" aria-hidden="true" />}
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-footer-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default RegisterPage;
