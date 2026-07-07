import React, { useState, useEffect } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import type { LeadFilters as ILeadFilters } from '../types';

interface LeadFiltersProps {
  filters: ILeadFilters;
  onFilterChange: (filters: ILeadFilters) => void;
  onReset: () => void;
  employees: string[];
}

export const LeadFilters: React.FC<LeadFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  employees
}) => {
  const [datePreset, setDatePreset] = useState('all');

  // Watch for external reset
  useEffect(() => {
    if (!filters.startDate && !filters.endDate) {
      setDatePreset('all');
    }
  }, [filters.startDate, filters.endDate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value });
  };

  const handleDatePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const preset = e.target.value;
    setDatePreset(preset);

    const today = new Date();
    let start = '';
    let end = '';

    if (preset === 'today') {
      start = today.toISOString().split('T')[0];
      end = today.toISOString().split('T')[0];
    } else if (preset === '7days') {
      const past = new Date();
      past.setDate(today.getDate() - 7);
      start = past.toISOString().split('T')[0];
      end = today.toISOString().split('T')[0];
    } else if (preset === '30days') {
      const past = new Date();
      past.setDate(today.getDate() - 30);
      start = past.toISOString().split('T')[0];
      end = today.toISOString().split('T')[0];
    } else if (preset === 'custom') {
      start = filters.startDate;
      end = filters.endDate;
    }

    onFilterChange({ ...filters, startDate: start, endDate: end });
  };

  return (
    <div className="glass-card filter-bar">
      <div className="filter-row">
        {/* Search */}
        <div className="form-group search-input-wrapper" style={{ flex: 2 }}>
          <Search size={18} className="search-icon" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search by name, email, or mobile..."
            className="input-control"
          />
        </div>

        {/* Status */}
        <div className="form-group">
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="input-control"
            title="Filter by Status"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Lost">Lost</option>
          </select>
        </div>

        {/* Assigned Employee */}
        <div className="form-group">
          <select
            name="assignedEmployee"
            value={filters.assignedEmployee}
            onChange={handleChange}
            className="input-control"
            title="Filter by Assignee"
          >
            <option value="all">All Employees</option>
            {employees.map(emp => (
              <option key={emp} value={emp}>{emp}</option>
            ))}
          </select>
        </div>

        {/* Date Preset Selector */}
        <div className="form-group">
          <select
            value={datePreset}
            onChange={handleDatePresetChange}
            className="input-control"
            title="Date Range"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="custom">Custom Range...</option>
          </select>
        </div>
      </div>

      {/* Conditionally show Custom Date Range */}
      {datePreset === 'custom' && (
        <div className="filter-row" style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleChange}
              className="input-control"
              title="Start Date"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleChange}
              className="input-control"
              title="End Date"
            />
          </div>
        </div>
      )}

      <div className="filter-actions" style={{ marginTop: datePreset === 'custom' ? '1rem' : '0.5rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={onReset}>
          <RotateCcw size={14} /> Reset Filters
        </button>
      </div>
    </div>
  );
};
