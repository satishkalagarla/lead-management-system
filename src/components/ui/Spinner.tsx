import React from 'react';

interface SpinnerProps {
  message?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ message = 'Loading records...' }) => {
  return (
    <div className="spinner-container" data-testid="loading-spinner">
      <div className="spinner"></div>
      <p>{message}</p>
    </div>
  );
};
