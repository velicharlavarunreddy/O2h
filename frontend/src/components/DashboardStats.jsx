import React from 'react';

const DashboardStats = ({ stats }) => {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats || {};

  return (
    <div className="stats-grid">
      <div className="stat-card total">
        <div className="stat-label">Total Tasks</div>
        <div className="stat-value">{total}</div>
      </div>
      <div className="stat-card pending">
        <div className="stat-label">Pending</div>
        <div className="stat-value">{pending}</div>
      </div>
      <div className="stat-card in-progress">
        <div className="stat-label">In Progress</div>
        <div className="stat-value">{inProgress}</div>
      </div>
      <div className="stat-card completed">
        <div className="stat-label">Completed</div>
        <div className="stat-value">{completed}</div>
      </div>
    </div>
  );
};

export default DashboardStats;
