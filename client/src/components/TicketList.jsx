import React, { useState, useEffect, useCallback } from 'react';
import FilterBar from './FilterBar';
import TicketCard from './TicketCard';

const API_BASE_URL = 'http://localhost:5000/api/tickets';

function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const url = new URL(API_BASE_URL);
      if (statusFilter !== 'all') {
        url.searchParams.append('status', statusFilter);
      }
      if (categoryFilter !== 'all') {
        url.searchParams.append('category', categoryFilter);
      }
      if (priorityFilter !== 'all') {
        url.searchParams.append('priority', priorityFilter);
      }
      if (searchQuery.trim() !== '') {
        url.searchParams.append('search', searchQuery);
      }

      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error('Failed to fetch tickets');
      }
      const resData = await response.json();
      setTickets(resData.data || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the server. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, priorityFilter, searchQuery]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to update status');
      }

      fetchTickets();
      window.dispatchEvent(new CustomEvent('tickets-changed'));
    } catch (err) {
      alert(`Error updating status: ${err.message}`);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  useEffect(() => {
    const handleUpdate = () => {
      fetchTickets();
    };

    window.addEventListener('tickets-changed', handleUpdate);
    return () => {
      window.removeEventListener('tickets-changed', handleUpdate);
    };
  }, [fetchTickets]);

  return (
    <section className="ticket-view-section">
      <FilterBar
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
          <span>✗</span> {error}
        </div>
      )}

      {loading && !tickets.length ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <span>Fetching active tickets...</span>
        </div>
      ) : (
        <div className="ticket-list">
          {tickets.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🎟️</span>
              <p className="empty-state-text">No tickets match the active filters or search terms.</p>
            </div>
          ) : (
            tickets.map((ticket) => (
              <TicketCard
                key={ticket._id}
                ticket={ticket}
                onStatusChange={handleStatusChange}
              />
            ))
          )}
        </div>
      )}
    </section>
  );
}

export default TicketList;
