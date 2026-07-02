import React from 'react';

function FilterBar({ 
  statusFilter, 
  setStatusFilter, 
  categoryFilter, 
  setCategoryFilter, 
  priorityFilter,
  setPriorityFilter,
  searchQuery, 
  setSearchQuery 
}) {
  const tabs = ['all', 'open', 'in_progress', 'resolved'];
  const categories = ['all', 'technical', 'payment', 'account', 'general'];
  const priorities = ['all', 'low', 'medium', 'high', 'urgent'];

  return (
    <div className="filter-bar">
      <div className="filter-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={`filter-tab ${statusFilter === tab ? 'active' : ''}`}
            onClick={() => setStatusFilter(tab)}
          >
            {tab === 'in_progress' ? 'In Progress' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', width: '100%', flexWrap: 'wrap' }} className="filters-inputs-wrapper">
        {/* Category Dropdown */}
        <select
          id="category-filter"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="search-input"
          style={{ 
            maxWidth: '150px', 
            padding: '0.5rem',
            paddingRight: '1.5rem',
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            color: 'var(--text-main)',
            cursor: 'pointer',
            fontSize: '0.875rem'
          }}
        >
          {categories.map((cat) => (
            <option key={cat} value={cat} style={{ background: '#1b263b', color: 'var(--text-main)' }}>
              {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </option>
          ))}
        </select>

        {/* Priority Dropdown */}
        <select
          id="priority-filter"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="search-input"
          style={{ 
            maxWidth: '150px', 
            padding: '0.5rem',
            paddingRight: '1.5rem',
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            color: 'var(--text-main)',
            cursor: 'pointer',
            fontSize: '0.875rem'
          }}
        >
          {priorities.map((prio) => (
            <option key={prio} value={prio} style={{ background: '#1b263b', color: 'var(--text-main)' }}>
              {prio === 'all' ? 'All Priorities' : prio.charAt(0).toUpperCase() + prio.slice(1)}
            </option>
          ))}
        </select>

        {/* Search Input */}
        <div className="search-wrapper" style={{ flex: 1, minWidth: '150px' }}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by title/details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default FilterBar;
