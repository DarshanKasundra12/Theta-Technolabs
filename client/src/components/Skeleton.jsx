import React from 'react';

export function TicketSkeleton() {
  return (
    <div className="ticket-card skeleton-card">
      <div className="skeleton-line title-line"></div>
      <div className="skeleton-tags">
        <div className="skeleton-tag"></div>
        <div className="skeleton-tag"></div>
      </div>
      <div className="skeleton-line desc-line"></div>
      <div className="skeleton-line desc-line short"></div>
      <div className="skeleton-footer">
        <div className="skeleton-line meta-line"></div>
        <div className="skeleton-line select-line"></div>
      </div>
    </div>
  );
}

export function MetricSkeleton() {
  return (
    <div className="metric-card skeleton-metric">
      <div className="skeleton-icon"></div>
      <div className="skeleton-info">
        <div className="skeleton-line label-line"></div>
        <div className="skeleton-line value-line"></div>
      </div>
    </div>
  );
}
