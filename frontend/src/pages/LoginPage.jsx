import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/format';
import ErrorBanner from '../components/ErrorBanner';

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Welcome back, ${user.name}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-showcase" aria-hidden="false">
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
            Track, prioritize, and resolve engineering issues with clarity.
          </h1>
          <p className="auth-showcase-desc">
            A focused MERN workspace built for teams that need reliable status tracking,
            owner-based access controls, and real-time MongoDB analytics.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Secure JWT authentication with bcrypt password hashing</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Real-time dashboard metrics and priority summaries</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Fast title search with status, priority, and category filters</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={17} className="auth-feature-icon" />
              <span>Strict server-side ownership checks on edits and deletions</span>
            </div>
          </div>
        </div>

        <div className="auth-showcase-footer">
          IssueTrack &middot; Frigga Cloud Labs Technical Assessment
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <h2 className="auth-card-title">Sign in to IssueTrack</h2>
          <p className="auth-card-subtitle">
            Enter your account credentials to access your workspace.
          </p>

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <ErrorBanner message={error} />

            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                className="form-input"
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="search-input-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="form-input"
                  style={{ paddingRight: 38 }}
                  placeholder="Enter your password"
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
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting && <span className="spinner spinner-sm" aria-hidden="true" />}
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="auth-footer-link">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
