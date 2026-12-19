import React from 'react';

const SummaryCard = ({ label, value, subtitle, icon: Icon, tone = 'blue' }) => (
  <div className="summary-card">
    <div className="summary-card-top">
      <span className="summary-card-label">{label}</span>
      {Icon && (
        <div className={`summary-icon ${tone}`} aria-hidden="true">
          <Icon size={18} />
        </div>
      )}
    </div>
    <div className="summary-card-value tabular-nums">{value}</div>
    {subtitle && <span className="summary-card-foot">{subtitle}</span>}
  </div>
);

export default SummaryCard;
