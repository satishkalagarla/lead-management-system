import React, { useEffect, useState } from 'react';
import { X, Save } from 'lucide-react';
import type { Lead } from '../types';
import { leadService } from '../services/api';
import { Spinner } from './ui/Spinner';
import { Alert } from './ui/Alert';

interface LeadEditModalProps {
  leadId: string;
  onClose: () => void;
  onSave: (updatedLead: Lead) => void;
  employees: string[];
}

export const LeadEditModal: React.FC<LeadEditModalProps> = ({ leadId, onClose, onSave, employees }) => {
  const [formData, setFormData] = useState<Partial<Lead>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchLead = async () => {
      try {
        setLoading(true);
        const data = await leadService.getLeadById(leadId);
        setFormData(data);
        setFetchError(null);
      } catch (err: any) {
        setFetchError(err.response?.data?.message || 'Failed to fetch lead for editing');
      } finally {
        setLoading(false);
      }
    };
    fetchLead();
  }, [leadId]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = 'Name is required';
    
    if (!formData.mobile?.trim()) {
      errors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile)) {
      errors.mobile = 'Mobile must be a 10-digit number';
    }

    if (!formData.email?.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    if (!formData.status) errors.status = 'Status is required';
    if (!formData.assignedEmployee) errors.assignedEmployee = 'Assigned employee is required';

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear validation error on change
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);
      const updatedLead = await leadService.updateLead(leadId, formData);
      onSave(updatedLead);
    } catch (err: any) {
      setFetchError(err.response?.data?.message || 'Failed to update lead');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Edit Lead</h2>
          <button className="modal-close-btn" onClick={onClose} disabled={saving} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <Spinner message="Loading form..." />
          ) : fetchError ? (
            <Alert message={fetchError} />
          ) : (
            <form id="edit-lead-form" onSubmit={handleSubmit}>
              <div className="detail-grid">
                
                <div className="form-group">
                  <label className="form-label">Lead Name <span style={{color: 'var(--color-error)'}}>*</span></label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    className={`input-control ${validationErrors.name ? 'input-error' : ''}`}
                  />
                  {validationErrors.name && <span className="input-error-msg">{validationErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Status <span style={{color: 'var(--color-error)'}}>*</span></label>
                  <select
                    name="status"
                    value={formData.status || ''}
                    onChange={handleChange}
                    className={`input-control ${validationErrors.status ? 'input-error' : ''}`}
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Lost">Lost</option>
                  </select>
                  {validationErrors.status && <span className="input-error-msg">{validationErrors.status}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number <span style={{color: 'var(--color-error)'}}>*</span></label>
                  <input
                    type="text"
                    name="mobile"
                    value={formData.mobile || ''}
                    onChange={handleChange}
                    className={`input-control ${validationErrors.mobile ? 'input-error' : ''}`}
                  />
                  {validationErrors.mobile && <span className="input-error-msg">{validationErrors.mobile}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Email <span style={{color: 'var(--color-error)'}}>*</span></label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email || ''}
                    onChange={handleChange}
                    className={`input-control ${validationErrors.email ? 'input-error' : ''}`}
                  />
                  {validationErrors.email && <span className="input-error-msg">{validationErrors.email}</span>}
                </div>

                <div className="form-group detail-full-width">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address || ''}
                    onChange={handleChange}
                    className="input-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Course Interested</label>
                  <input
                    type="text"
                    name="courseInterested"
                    value={formData.courseInterested || ''}
                    onChange={handleChange}
                    className="input-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Assigned Employee <span style={{color: 'var(--color-error)'}}>*</span></label>
                  <select
                    name="assignedEmployee"
                    value={formData.assignedEmployee || ''}
                    onChange={handleChange}
                    className={`input-control ${validationErrors.assignedEmployee ? 'input-error' : ''}`}
                  >
                    <option value="">Select Employee</option>
                    {employees.map(emp => (
                      <option key={emp} value={emp}>{emp}</option>
                    ))}
                  </select>
                  {validationErrors.assignedEmployee && <span className="input-error-msg">{validationErrors.assignedEmployee}</span>}
                </div>

              </div>
            </form>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="edit-lead-form" className="btn btn-primary" disabled={loading || saving || !!fetchError}>
            {saving ? 'Saving...' : <><Save size={16} /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
};
