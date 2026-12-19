import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import Sidebar from './Sidebar';

const getPageTitle = (pathname, search) => {
  if (pathname === '/dashboard') return 'Dashboard';
  if (pathname === '/issues/new') return 'Create Issue';
  if (/^\/issues\/[^/]+\/edit$/.test(pathname)) return 'Edit Issue';
  if (/^\/issues\/[^/]+$/.test(pathname)) return 'Issue Details';
  if (pathname === '/issues') {
    const scope = new URLSearchParams(search).get('scope');
    return scope === 'mine' ? 'My Issues' : 'All Issues';
  }
  if (pathname === '/profile') return 'Profile & Security';
  return 'IssueTrack';
};

const AppLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = getPageTitle(location.pathname, location.search);
  const showQuickCreate =
    location.pathname !== '/issues/new' &&
    location.pathname !== '/issues' &&
    location.pathname !== '/dashboard';

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <span className="topbar-title">{title}</span>
          </div>

          <div className="topbar-actions">
            {showQuickCreate && (
              <Link to="/issues/new" className="btn btn-primary btn-sm">
                <Plus size={15} />
                <span>New Issue</span>
              </Link>
            )}
          </div>
        </header>

        <main className="page-container">{children}</main>
      </div>
    </div>
  );
};

export default AppLayout;
