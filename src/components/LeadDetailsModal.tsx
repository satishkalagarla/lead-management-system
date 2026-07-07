import React, { useEffect, useState } from 'react';
import { X, User, MapPin, BookOpen, Briefcase, Calendar, Globe, Phone, Mail } from 'lucide-react';
import type { Lead, Note } from '../types';
import { leadService } from '../services/api';
import { Spinner } from './ui/Spinner';
import { Alert } from './ui/Alert';
import { NotesSection } from './NotesSection';

interface LeadDetailsModalProps {
  leadId: string;
  onClose: () => void;
}

export const LeadDetailsModal: React.FC<LeadDetailsModalProps> = ({ leadId, onClose }) => {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeadDetails = async () => {
      try {
        setLoading(true);
        const data = await leadService.getLeadById(leadId);
        setLead(data);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch lead details');
      } finally {
        setLoading(false);
      }
    };

    fetchLeadDetails();
  }, [leadId]);

  const handleNotesUpdated = (updatedNotes: Note[]) => {
    if (lead) {
      setLead({ ...lead, notes: updatedNotes });
    }
  };

  const renderBadge = (status: string) => {
    const badgeClass = `badge badge-${status.toLowerCase()}`;
    return <span className={badgeClass}>{status}</span>;
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Lead Details</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <Spinner message="Loading lead details..." />
          ) : error ? (
            <Alert message={error} />
          ) : lead ? (
            <>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label"><User size={12} style={{ display: 'inline', marginRight: '4px' }}/> Name</span>
                  <span className="detail-value">{lead.name}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Status</span>
                  <span className="detail-value">{renderBadge(lead.status)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label"><Phone size={12} style={{ display: 'inline', marginRight: '4px' }}/> Mobile</span>
                  <span className="detail-value">{lead.mobile}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label"><Mail size={12} style={{ display: 'inline', marginRight: '4px' }}/> Email</span>
                  <span className="detail-value">{lead.email}</span>
                </div>
                <div className="detail-item detail-full-width">
                  <span className="detail-label"><MapPin size={12} style={{ display: 'inline', marginRight: '4px' }}/> Address</span>
                  <span className="detail-value">{lead.address || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label"><BookOpen size={12} style={{ display: 'inline', marginRight: '4px' }}/> Course Interested</span>
                  <span className="detail-value">{lead.courseInterested || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label"><Globe size={12} style={{ display: 'inline', marginRight: '4px' }}/> Lead Source</span>
                  <span className="detail-value">{lead.leadSource || 'N/A'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label"><Briefcase size={12} style={{ display: 'inline', marginRight: '4px' }}/> Assigned Employee</span>
                  <span className="detail-value">{lead.assignedEmployee}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label"><Calendar size={12} style={{ display: 'inline', marginRight: '4px' }}/> Created Date</span>
                  <span className="detail-value">{new Date(lead.createdDate).toLocaleDateString()}</span>
                </div>
              </div>

              <NotesSection 
                leadId={lead.id} 
                notes={lead.notes || []} 
                onNotesUpdated={handleNotesUpdated} 
              />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
