import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListTodo,
  FolderKanban,
  PlusCircle,
  UserCircle,
  LogOut,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/format';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isMyIssuesActive =
    location.pathname === '/issues' &&
    new URLSearchParams(location.search).get('scope') === 'mine';

  const isAllIssuesActive =
    location.pathname === '/issues' && !isMyIssuesActive;

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="brand-link" onClick={onClose}>
            <div className="brand-mark" aria-hidden="true">
              <ShieldCheck size={19} />
            </div>
            <div className="brand-text">
              <span className="brand-name">IssueTrack</span>
              <span className="brand-tagline">Smart Issue Manager</span>
            </div>
          </NavLink>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </NavLink>
          <Link
            to="/issues"
            className={`nav-item ${isAllIssuesActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <ListTodo size={17} />
            <span>All Issues</span>
          </Link>
          <Link
            to="/issues?scope=mine"
            className={`nav-item ${isMyIssuesActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <FolderKanban size={17} />
            <span>My Issues</span>
          </Link>
          <NavLink
            to="/issues/new"
            end
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <PlusCircle size={17} />
            <span>Create Issue</span>
          </NavLink>

          <div className="sidebar-section-label">Account</div>
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <UserCircle size={17} />
            <span>Profile &amp; Security</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar-circle" aria-hidden="true">
              {getInitials(user?.name)}
            </div>
            <div className="sidebar-user-meta">
              <span className="sidebar-user-name">{user?.name || 'User'}</span>
              <span className="sidebar-user-role">
                {user?.jobTitle || user?.email || 'Member'}
              </span>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
