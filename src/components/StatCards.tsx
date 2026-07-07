import React from 'react';
import { 
  Users, 
  UserPlus, 
  PhoneCall, 
  CheckCircle2, 
  TrendingUp 
} from 'lucide-react';

interface StatCardsProps {
  stats?: {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    lost: number;
  };
}

export const StatCards: React.FC<StatCardsProps> = ({ stats }) => {
  const defaultStats = {
    total: 0,
    new: 0,
    contacted: 0,
    qualified: 0,
    lost: 0
  };

  const currentStats = stats || defaultStats;
  const qualificationRate = currentStats.total > 0 
    ? Math.round((currentStats.qualified / currentStats.total) * 100) 
    : 0;

  return (
    <div className="stats-grid">
      {/* Card 1: Total Leads */}
      <div className="glass-card stat-card">
        <div className="stat-info">
          <span className="stat-label">Total Leads</span>
          <span className="stat-value">{currentStats.total}</span>
        </div>
        <div className="stat-icon-container" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
          <Users size={24} />
        </div>
      </div>

      {/* Card 2: New Leads */}
      <div className="glass-card stat-card">
        <div className="stat-info">
          <span className="stat-label">New Leads</span>
          <span className="stat-value">{currentStats.new}</span>
        </div>
        <div className="stat-icon-container" style={{ backgroundColor: 'var(--color-info-light)', color: 'var(--color-info)' }}>
          <UserPlus size={24} />
        </div>
      </div>

      {/* Card 3: Contacted / Active */}
      <div className="glass-card stat-card">
        <div className="stat-info">
          <span className="stat-label">Contacted</span>
          <span className="stat-value">{currentStats.contacted}</span>
        </div>
        <div className="stat-icon-container" style={{ backgroundColor: 'var(--color-warning-light)', color: 'var(--color-warning)' }}>
          <PhoneCall size={24} />
        </div>
      </div>

      {/* Card 4: Qualified */}
      <div className="glass-card stat-card">
        <div className="stat-info">
          <span className="stat-label">Qualified</span>
          <span className="stat-value">{currentStats.qualified}</span>
        </div>
        <div className="stat-icon-container" style={{ backgroundColor: 'var(--color-success-light)', color: 'var(--color-success)' }}>
          <CheckCircle2 size={24} />
        </div>
      </div>

      {/* Card 5: Qualification Rate */}
      <div className="glass-card stat-card">
        <div className="stat-info">
          <span className="stat-label">Conversion Rate</span>
          <span className="stat-value">{qualificationRate}%</span>
        </div>
        <div className="stat-icon-container" style={{ backgroundColor: 'rgba(129, 140, 248, 0.1)', color: '#818cf8' }}>
          <TrendingUp size={24} />
        </div>
      </div>
    </div>
  );
};
