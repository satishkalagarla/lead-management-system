export interface Note {
  id: string;
  text: string;
  createdBy: string;
  createdDate: string; // ISO datetime
}

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Lost';

export interface Lead {
  id: string;
  name: string;
  mobile: string;
  email: string;
  status: LeadStatus;
  assignedEmployee: string;
  createdDate: string; // YYYY-MM-DD
  address: string;
  courseInterested: string;
  leadSource: string;
  notes: Note[];
}

export interface LeadFilters {
  search: string;
  status: string; // 'all' or specific status
  assignedEmployee: string; // 'all' or specific employee
  startDate: string; // YYYY-MM-DD or empty
  endDate: string; // YYYY-MM-DD or empty
}

export interface PaginatedResponse<T> {
  leads: T[];
  total: number;
  page: number;
  limit: number;
  stats?: {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    lost: number;
  };
}
