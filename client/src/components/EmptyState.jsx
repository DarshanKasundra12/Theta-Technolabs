import React from 'react';

function EmptyState({ onResetFilters, hasFilters }) {
  return (
    <div className="empty-state-card">
      <div className="empty-icon-glow">
        <span className="empty-state-icon">🎟️</span>
      </div>
      <h3 className="empty-state-title">No Tickets Found</h3>
      <p className="empty-state-desc">
        {hasFilters
          ? 'No tickets matched your current search query or active filter selections.'
          : 'There are currently no support tickets in the database. Create one using the form!'}
      </p>
      {hasFilters && (
        <button className="btn-secondary" onClick={onResetFilters}>
          🔄 Reset All Filters
        </button>
      )}
    </div>
  );
}

export default EmptyState;
