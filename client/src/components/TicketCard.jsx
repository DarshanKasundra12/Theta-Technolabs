import React, { useState } from 'react';

function TicketCard({ ticket, onStatusChange, onSelectTicket }) {
  const [updating, setUpdating] = useState(false);

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getPriorityStyle = (prio) => {
    switch (prio) {
      case 'urgent':
        return { backgroundColor: 'rgba(236, 72, 153, 0.15)', color: '#f472b6', border: '1px solid rgba(236, 72, 153, 0.3)' };
      case 'high':
        return { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)' };
      case 'medium':
        return { backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.2)' };
      case 'low':
      default:
        return { backgroundColor: 'rgba(99, 102, 241, 0.1)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.2)' };
    }
  };

  const formatCategory = (cat) => {
    if (!cat) return 'General';
    return cat.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const handleSelectChange = async (e) => {
    e.stopPropagation();
    const newStatus = e.target.value;
    try {
      setUpdating(true);
      await onStatusChange(ticket._id, newStatus);
    } finally {
      setUpdating(false);
    }
  };

  const handleCardClick = () => {
    if (onSelectTicket) {
      onSelectTicket(ticket._id);
    }
  };

  return (
    <article className={`ticket-card status-${ticket.status}`} onClick={handleCardClick} style={{ cursor: 'pointer' }}>
      <div className="ticket-header">
        <div>
          <h3 className="ticket-title" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>{ticket.title}</span>
            <span style={{ fontSize: '0.8rem', opacity: 0.6 }} title="View details">🔍</span>
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
            <span style={{ 
              fontSize: '0.7rem', 
              padding: '0.15rem 0.5rem', 
              borderRadius: '4px', 
              background: 'rgba(255, 255, 255, 0.05)', 
              color: '#94a3b8',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              {formatCategory(ticket.category)}
            </span>
            <span style={{ 
              fontSize: '0.7rem', 
              padding: '0.15rem 0.5rem', 
              borderRadius: '4px',
              fontWeight: '600',
              textTransform: 'uppercase',
              ...getPriorityStyle(ticket.priority)
            }}>
              {ticket.priority || 'medium'}
            </span>
          </div>
        </div>
        <span className={`badge badge-${ticket.status}`}>
          {ticket.status === 'in_progress' ? 'In Progress' : ticket.status}
        </span>
      </div>

      <p className="ticket-desc">{ticket.description}</p>

      <div className="ticket-footer" onClick={(e) => e.stopPropagation()}>
        <span className="ticket-meta">
          Updated {formatDate(ticket.updatedAt)}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button 
            className="btn-copy" 
            onClick={() => onSelectTicket && onSelectTicket(ticket._id)}
            style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
          >
            👁️ Details
          </button>
          <div className="status-select-wrapper">
            <label className="status-select-label" htmlFor={`status-select-${ticket._id}`}>
              Status:
            </label>
            <select
              id={`status-select-${ticket._id}`}
              className="status-select"
              value={ticket.status}
              onChange={handleSelectChange}
              disabled={updating}
            >
              <option value="open" style={{ background: '#1b263b', color: 'var(--text-main)' }}>Open</option>
              <option value="in_progress" style={{ background: '#1b263b', color: 'var(--text-main)' }}>In Progress</option>
              <option value="resolved" style={{ background: '#1b263b', color: 'var(--text-main)' }}>Resolved</option>
            </select>
          </div>
        </div>
      </div>
    </article>
  );
}

export default TicketCard;
