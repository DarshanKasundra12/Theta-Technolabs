import React, { useState, useEffect, useCallback } from 'react';
import FilterBar from './FilterBar';
import TicketCard from './TicketCard';
import Pagination from './Pagination';
import EmptyState from './EmptyState';
import ErrorDisplay from './ErrorDisplay';
import TicketDetailModal from './TicketDetailModal';
import { TicketSkeleton } from './Skeleton';
import { useToast } from './ToastContext';

const API_BASE_URL = import.meta.env.VITE_API_URL;

function TicketList() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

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

  const resetAllFilters = () => {
    setStatusFilter('all');
    setCategoryFilter('all');
    setPriorityFilter('all');
    setSearchQuery('');
    setPage(1);
  };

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
      const url = new URL(API_BASE_URL, window.location.origin);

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
        throw new Error('Failed to fetch tickets from server');
      }
      const resData = await response.json();

      let fetchedTickets = [];
      let fetchedTotal = 0;
      let fetchedTotalPages = 1;

      if (Array.isArray(resData)) {
        fetchedTotal = resData.length;
        fetchedTotalPages = Math.ceil(resData.length / limit) || 1;
        const startIndex = (page - 1) * limit;
        fetchedTickets = resData.slice(startIndex, startIndex + limit);
      } else if (resData && Array.isArray(resData.data)) {
        fetchedTotal = typeof resData.total === 'number' ? resData.total : resData.data.length;
        fetchedTotalPages = typeof resData.totalPages === 'number' ? resData.totalPages : (Math.ceil(fetchedTotal / limit) || 1);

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
      console.error('Fetch tickets error:', err);
      const errorMsg = 'Could not connect to the backend server. Please verify the backend API is running.';
      setError(errorMsg);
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
        throw new Error(resData.error || 'Failed to update ticket status');
      }

      showToast(`Status updated to "${newStatus.replace('_', ' ')}"`, 'success');
      fetchTickets();
      window.dispatchEvent(new CustomEvent('tickets-changed'));
    } catch (err) {
      showToast(`Error updating status: ${err.message}`, 'error');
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

  const hasActiveFilters = statusFilter !== 'all' || categoryFilter !== 'all' || priorityFilter !== 'all' || searchQuery.trim() !== '';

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

      {error && <ErrorDisplay message={error} onRetry={fetchTickets} />}

      {!error && loading && tickets.length === 0 ? (
        <div className="ticket-list">
          <TicketSkeleton />
          <TicketSkeleton />
          <TicketSkeleton />
        </div>
      ) : (
        !error && (
          <>
            <div className="ticket-list">
              {tickets.length === 0 ? (
                <EmptyState onResetFilters={resetAllFilters} hasFilters={hasActiveFilters} />
              ) : (
                tickets.map((ticket) => (
                  <TicketCard
                    key={ticket._id}
                    ticket={ticket}
                    onStatusChange={handleStatusChange}
                    onSelectTicket={(id) => setSelectedTicketId(id)}
                  />
                ))
              )}
            </div>

            {tickets.length > 0 && (
              <Pagination
                page={page}
                totalPages={totalPages}
                total={totalTickets}
                limit={limit}
                onPageChange={setPage}
                onLimitChange={handleLimitChange}
              />
            )}
          </>
        )
      )}

      {selectedTicketId && (
        <TicketDetailModal
          ticketId={selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          onStatusUpdated={fetchTickets}
        />
      )}
    </section>
  );
}

export default TicketList;
