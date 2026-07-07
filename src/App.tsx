import { useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, Users, Settings, LogOut, Hexagon, Plus } from 'lucide-react';
import type { Lead, LeadFilters as ILeadFilters, PaginatedResponse } from './types';
import { leadService } from './services/api';

import { StatCards } from './components/StatCards';
import { LeadFilters } from './components/LeadFilters';
import { LeadTable } from './components/LeadTable';
import { LeadDetailsModal } from './components/LeadDetailsModal';
import { LeadEditModal } from './components/LeadEditModal';
import { LeadCreateModal } from './components/LeadCreateModal';
import { Spinner } from './components/ui/Spinner';
import { Alert } from './components/ui/Alert';

const EMPLOYEES = ['Alice Smith', 'Bob Johnson', 'Carol Williams', 'System Admin'];

const DEFAULT_FILTERS: ILeadFilters = {
  search: '',
  status: 'all',
  assignedEmployee: 'all',
  startDate: '',
  endDate: ''
};

export default function App() {
  const [filters, setFilters] = useState<ILeadFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  
  const [data, setData] = useState<PaginatedResponse<Lead> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [viewLeadId, setViewLeadId] = useState<string | null>(null);
  const [editLeadId, setEditLeadId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchLeads = useCallback(async () => {
    try {
      setLoading(true);
      const res = await leadService.getLeads(filters, page, limit);
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch leads. Ensure the mock server is running on port 3001.');
    } finally {
      setLoading(false);
    }
  }, [filters, page, limit]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleFilterChange = (newFilters: ILeadFilters) => {
    setFilters(newFilters);
    setPage(1); // Reset to page 1 on filter change
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleSaveEdit = () => {
    setEditLeadId(null);
    fetchLeads(); // Refresh table
  };

  return (
    <div className="app-container">
      {/* Background Animations */}
      <div className="animated-bg-waves" />
      <div className="animated-bg-waves wave2" />
      <div className="glow-orb-1" />
      <div className="glow-orb-2" />

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand-section">
          <div className="brand-logo">
            <Hexagon size={24} />
          </div>
          <span className="brand-name">ERP Flow</span>
        </div>
        
        <ul className="nav-links">
          <li>
            <a href="#" className="nav-link active">
              <Users size={18} /> Lead Management
            </a>
          </li>
          <li>
            <a href="#" className="nav-link">
              <LayoutDashboard size={18} /> Dashboard
            </a>
          </li>
          <li style={{ marginTop: 'auto' }}>
            <a href="#" className="nav-link">
              <Settings size={18} /> Settings
            </a>
          </li>
          <li>
            <a href="#" className="nav-link" style={{ color: 'var(--color-error)' }}>
              <LogOut size={18} /> Logout
            </a>
          </li>
        </ul>
      </aside>

      {/* Main Workspace */}
      <main className="main-content">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Lead Management</h1>
            <p className="page-subtitle">Track, filter, and manage your student enrollment pipeline.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>
            <Plus size={18} /> Add Lead
          </button>
        </header>

        {error && <Alert message={error} />}

        <StatCards stats={data?.stats} />

        <LeadFilters 
          filters={filters} 
          onFilterChange={handleFilterChange} 
          onReset={handleResetFilters}
          employees={EMPLOYEES}
        />

        {loading && !data ? (
          <div className="glass-card"><Spinner /></div>
        ) : (
          <LeadTable 
            leads={data?.leads || []}
            total={data?.total || 0}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(l) => { setLimit(l); setPage(1); }}
            onViewLead={(lead) => setViewLeadId(lead.id)}
            onEditLead={(lead) => setEditLeadId(lead.id)}
          />
        )}
      </main>

      {/* Modals */}
      {viewLeadId && (
        <LeadDetailsModal 
          leadId={viewLeadId} 
          onClose={() => setViewLeadId(null)} 
        />
      )}
      
      {editLeadId && (
        <LeadEditModal 
          leadId={editLeadId} 
          onClose={() => setEditLeadId(null)}
          onSave={handleSaveEdit}
          employees={EMPLOYEES}
        />
      )}

      {isCreateModalOpen && (
        <LeadCreateModal
          onClose={() => setIsCreateModalOpen(false)}
          onSave={() => {
            setIsCreateModalOpen(false);
            fetchLeads();
          }}
          employees={EMPLOYEES}
        />
      )}
    </div>
  );
}
