import axios from 'axios';
import type { Lead, LeadFilters, Note, PaginatedResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const leadService = {
  /**
   * Fetch leads with optional search, filtering, and pagination
   */
  getLeads: async (
    filters: LeadFilters,
    page: number,
    limit: number
  ): Promise<PaginatedResponse<Lead>> => {
    const params: Record<string, any> = { page, limit };

    if (filters.search) params.search = filters.search;
    if (filters.status && filters.status !== 'all') params.status = filters.status;
    if (filters.assignedEmployee && filters.assignedEmployee !== 'all') {
      params.assignedEmployee = filters.assignedEmployee;
    }
    if (filters.startDate) params.startDate = filters.startDate;
    if (filters.endDate) params.endDate = filters.endDate;

    const response = await api.get<PaginatedResponse<Lead>>('/leads', { params });
    return response.data;
  },

  /**
   * Fetch a single lead by its ID
   */
  getLeadById: async (id: string): Promise<Lead> => {
    const response = await api.get<Lead>(`/leads/${id}`);
    return response.data;
  },

  /**
   * Create a new lead
   */
  addLead: async (leadData: Partial<Lead>): Promise<Lead> => {
    const response = await api.post<Lead>('/leads', leadData);
    return response.data;
  },

  /**
   * Update lead basic information
   */
  updateLead: async (id: string, leadData: Partial<Lead>): Promise<Lead> => {
    const response = await api.put<Lead>(`/leads/${id}`, leadData);
    return response.data;
  },

  /**
   * Add a new note to a specific lead
   */
  addNote: async (leadId: string, text: string, createdBy: string): Promise<Note> => {
    const response = await api.post<Note>(`/leads/${leadId}/notes`, { text, createdBy });
    return response.data;
  },

  /**
   * Edit an existing note
   */
  editNote: async (leadId: string, noteId: string, text: string): Promise<Note> => {
    const response = await api.put<Note>(`/leads/${leadId}/notes/${noteId}`, { text });
    return response.data;
  },

  /**
   * Delete a note from a lead
   */
  deleteNote: async (leadId: string, noteId: string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/leads/${leadId}/notes/${noteId}`);
    return response.data;
  },
};
