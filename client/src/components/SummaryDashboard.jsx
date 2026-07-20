import React, { useState, useEffect, useCallback } from 'react';


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/tickets';

function SummaryDashboard() {
  const [summary, setSummary] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0 });

  const fetchSummary = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/summary/stats`);
      if (!response.ok) {
        throw new Error('Failed to fetch summary data');
      }
      const resData = await response.json();
      setSummary(resData.data || { total: 0, open: 0, in_progress: 0, resolved: 0 });
    } catch (err) {
      console.error('Error fetching summary:', err);
    }
  }, []);

  useEffect(() => {
    fetchSummary();

    const handleUpdate = () => {
      fetchSummary();
    };

    window.addEventListener('tickets-changed', handleUpdate);
    return () => {
      window.removeEventListener('tickets-changed', handleUpdate);
    };
  }, [fetchSummary]);

  return (
    <section className="metrics-grid">
      <div className="metric-card total">
        <div className="metric-icon-wrapper">📋</div>
        <div className="metric-info">
          <span className="metric-label">Total Tickets</span>
          <span className="metric-value">{summary.total}</span>
        </div>
      </div>
      <div className="metric-card open">
        <div className="metric-icon-wrapper">🔵</div>
        <div className="metric-info">
          <span className="metric-label">Open</span>
          <span className="metric-value">{summary.open}</span>
        </div>
      </div>
      <div className="metric-card in-progress">
        <div className="metric-icon-wrapper">🟡</div>
        <div className="metric-info">
          <span className="metric-label">In Progress</span>
          <span className="metric-value">{summary.in_progress}</span>
        </div>
      </div>
      <div className="metric-card resolved">
        <div className="metric-icon-wrapper">🟢</div>
        <div className="metric-info">
          <span className="metric-label">Resolved</span>
          <span className="metric-value">{summary.resolved}</span>
        </div>
      </div>
    </section>
  );
}

export default SummaryDashboard;
