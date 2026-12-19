import React from 'react';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => (
  <div className={fullScreen ? 'loading-fullscreen' : 'loading-state'} role="status">
    <div className="spinner" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="empty-state">
    {Icon && (
      <div className="empty-icon" aria-hidden="true">
        <Icon size={22} />
      </div>
    )}
    <h3 className="empty-title">{title}</h3>
    {description && <p className="empty-description">{description}</p>}
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);
