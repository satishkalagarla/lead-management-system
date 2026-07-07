import React from 'react';
import { Eye, Edit2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lead } from '../types';

interface LeadTableProps {
  leads: Lead[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onViewLead: (lead: Lead) => void;
  onEditLead: (lead: Lead) => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({
  leads,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onViewLead,
  onEditLead,
}) => {
  const totalPages = Math.ceil(total / limit) || 1;

  const renderStatusBadge = (status: string) => {
    const badgeClass = `badge badge-${status.toLowerCase()}`;
    return <span className={badgeClass}>{status}</span>;
  };

  return (
    <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Lead Name</th>
              <th>Mobile Number</th>
              <th>Email</th>
              <th>Lead Status</th>
              <th>Assigned Employee</th>
              <th>Created Date</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '3rem' }}>
                  <div style={{ color: 'var(--text-muted)' }}>No leads found matching the criteria.</div>
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id}>
                  <td className="lead-name-cell">{lead.name}</td>
                  <td>{lead.mobile}</td>
                  <td>{lead.email}</td>
                  <td>{renderStatusBadge(lead.status)}</td>
                  <td>{lead.assignedEmployee}</td>
                  <td>{new Date(lead.createdDate).toLocaleDateString()}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button 
                        className="btn btn-secondary btn-icon" 
                        onClick={() => onViewLead(lead)}
                        title="View Lead Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="btn btn-secondary btn-icon" 
                        onClick={() => onEditLead(lead)}
                        title="Edit Lead"
                      >
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination-container" style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
        <div className="pagination-info">
          Showing {Math.min((page - 1) * limit + 1, total)} to {Math.min(page * limit, total)} of {total} records
        </div>
        
        <div className="pagination-controls">
          <div className="pagination-select-wrapper">
            <span>Rows per page:</span>
            <select 
              value={limit} 
              onChange={(e) => onLimitChange(Number(e.target.value))}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', gap: '0.25rem', marginLeft: '1rem' }}>
            <button 
              className="btn btn-secondary btn-icon"
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              className="btn btn-secondary btn-icon"
              disabled={page === totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
