import React from 'react';

function ErrorDisplay({ message, onRetry }) {
  return (
    <div className="error-display-card">
      <div className="error-icon-wrapper">⚠️</div>
      <div className="error-content">
        <h4 className="error-title">Connection Error</h4>
        <p className="error-message">{message || 'Unable to communicate with backend server.'}</p>
      </div>
      {onRetry && (
        <button className="btn-retry" onClick={onRetry}>
          🔄 Retry Connection
        </button>
      )}
    </div>
  );
}

export default ErrorDisplay;
