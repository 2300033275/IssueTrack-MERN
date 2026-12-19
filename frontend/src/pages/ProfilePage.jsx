import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services/userService';
import { LoadingSpinner } from '../components/StateViews';
import ErrorBanner from '../components/ErrorBanner';
import { formatDate, getErrorMessage, getInitials } from '../utils/format';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 });

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    jobTitle: user?.jobTitle || '',
  });
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const data = await userService.getMyProfile();
        if (!active) return;
        setProfileForm({
          name: data.user.name || '',
          email: data.user.email || '',
          jobTitle: data.user.jobTitle || '',
        });
        setSummary(data.issueSummary);
      } catch (err) {
        if (active) setProfileError(getErrorMessage(err, 'Failed to load profile data.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }
    setSavingProfile(true);
    setProfileError('');
    try {
      const updated = await userService.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        jobTitle: profileForm.jobTitle.trim(),
      });
      updateUser(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setProfileError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    setPasswordError('');
    try {
      await userService.updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      setPasswordError(getErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">Profile &amp; Security</h1>
          <p className="page-subheading">
            Manage your personal account details and password credentials.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card">
          <div className="card-body">
            <div className="profile-header-box">
              <div className="avatar-circle light lg" aria-hidden="true">
                {getInitials(user?.name)}
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>{user?.name}</h2>
              <p className="text-muted" style={{ fontSize: 13 }}>
                {user?.jobTitle || 'Member'}
              </p>
              <p className="text-muted" style={{ fontSize: 12 }}>
                Member since {formatDate(user?.createdAt)}
              </p>
            </div>

            <h3 style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)' }}>
              Your Issue Summary
            </h3>
            <div className="profile-stats-mini">
              <div className="mini-stat">
                <div className="mini-stat-value tabular-nums">{summary.total}</div>
                <div className="mini-stat-label">Total</div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-value tabular-nums">{summary.open}</div>
                <div className="mini-stat-label">Open</div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-value tabular-nums">{summary.inProgress}</div>
                <div className="mini-stat-label">In Progress</div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-value tabular-nums">{summary.resolved}</div>
                <div className="mini-stat-label">Resolved</div>
              </div>
            </div>
          </div>
        </section>

        <div className="dashboard-side-stack">
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Personal Information</h2>
                <p className="card-subtitle">Update how your name and role appear across issues</p>
              </div>
            </div>
            <div className="card-body">
              <form className="form-stack" onSubmit={handleProfileSave} noValidate>
                <ErrorBanner message={profileError} />
                <div className="form-group">
                  <label htmlFor="prof-name" className="form-label">Full name</label>
                  <input
                    id="prof-name"
                    type="text"
                    className="form-input"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    disabled={savingProfile}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prof-email" className="form-label">Email address</label>
                  <input
                    id="prof-email"
                    type="email"
                    className="form-input"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    disabled={savingProfile}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="prof-job" className="form-label">Role / Job title</label>
                  <input
                    id="prof-job"
                    type="text"
                    className="form-input"
                    value={profileForm.jobTitle}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, jobTitle: e.target.value }))
                    }
                    disabled={savingProfile}
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    {savingProfile && <span className="spinner spinner-sm" aria-hidden="true" />}
                    Save Profile
                  </button>
                </div>
              </form>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Change Password</h2>
                <p className="card-subtitle">Passwords are securely hashed using bcrypt</p>
              </div>
            </div>
            <div className="card-body">
              <form className="form-stack" onSubmit={handlePasswordSave} noValidate>
                <ErrorBanner message={passwordError} />
                <div className="form-group">
                  <label htmlFor="pwd-current" className="form-label">Current password</label>
                  <input
                    id="pwd-current"
                    type="password"
                    className="form-input"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                    }
                    disabled={savingPassword}
                  />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="pwd-new" className="form-label">New password</label>
                    <input
                      id="pwd-new"
                      type="password"
                      className="form-input"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                      }
                      disabled={savingPassword}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="pwd-confirm" className="form-label">Confirm new password</label>
                    <input
                      id="pwd-confirm"
                      type="password"
                      className="form-input"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                      }
                      disabled={savingPassword}
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                    {savingPassword && <span className="spinner spinner-sm" aria-hidden="true" />}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
