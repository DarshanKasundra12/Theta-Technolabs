import React, { useState, useEffect, useCallback } from 'react';
import FilterBar from './FilterBar';
import TicketCard from './TicketCard';
import Pagination from './Pagination';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/tickets';

function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination states
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTickets, setTotalTickets] = useState(0);

  // Reset to page 1 whenever filters change
  const handleStatusFilterChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleCategoryFilterChange = (val) => {
    setCategoryFilter(val);
    setPage(1);
  };

  const handlePriorityFilterChange = (val) => {
    setPriorityFilter(val);
    setPage(1);
  };

  const handleSearchQueryChange = (val) => {
    setSearchQuery(val);
    setPage(1);
  };

  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const baseUrl = API_BASE_URL;
      const url = new URL(baseUrl, window.location.origin);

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
        url.searchParams.append('search', searchQuery.trim());
      }

      url.searchParams.append('page', page);
      url.searchParams.append('limit', limit);

      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error('Failed to fetch tickets');
      }
      const resData = await response.json();

      let fetchedTickets = [];
      let fetchedTotal = 0;
      let fetchedTotalPages = 1;

      if (Array.isArray(resData)) {
        // Direct array response fallback
        fetchedTotal = resData.length;
        fetchedTotalPages = Math.ceil(resData.length / limit) || 1;
        const startIndex = (page - 1) * limit;
        fetchedTickets = resData.slice(startIndex, startIndex + limit);
      } else if (resData && Array.isArray(resData.data)) {
        // Standard object response: { success: true, total: 33, data: [...] }
        fetchedTotal = typeof resData.total === 'number' ? resData.total : resData.data.length;
        fetchedTotalPages = typeof resData.totalPages === 'number' ? resData.totalPages : (Math.ceil(fetchedTotal / limit) || 1);

        // Failsafe: If backend returned more items than limit (unpaginated backend), enforce page slicing on frontend
        if (resData.data.length > limit || typeof resData.total !== 'number') {
          const startIndex = (page - 1) * limit;
          fetchedTickets = resData.data.slice(startIndex, startIndex + limit);
        } else {
          fetchedTickets = resData.data;
        }
      }

      setTickets(fetchedTickets);
      setTotalTickets(fetchedTotal);
      setTotalPages(fetchedTotalPages);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not connect to the server. Please check if the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, priorityFilter, searchQuery, page, limit]);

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
        setStatusFilter={handleStatusFilterChange}
        categoryFilter={categoryFilter}
        setCategoryFilter={handleCategoryFilterChange}
        priorityFilter={priorityFilter}
        setPriorityFilter={handlePriorityFilterChange}
        searchQuery={searchQuery}
        setSearchQuery={handleSearchQueryChange}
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
        <>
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

          <Pagination
            page={page}
            totalPages={totalPages}
            total={totalTickets}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={handleLimitChange}
          />
        </>
      )}
    </section>
  );
}

export default TicketList;
