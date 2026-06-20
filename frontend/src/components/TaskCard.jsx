import React from 'react';

const TaskCard = ({ task, onUpdateStatus, onDelete }) => {
  const { id, title, description, status, created_at } = task;

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Completed': return 'status-completed';
      case 'In Progress': return 'status-inprogress';
      default: return 'status-pending';
    }
  };

  return (
    <div className="task-card">
      <div className="task-card-header">
        <h3 className="task-card-title">{title}</h3>
        <span className={`status-badge ${getStatusClass(status)}`}>{status}</span>
      </div>
      <p className="task-card-desc">{description}</p>
      <div className="task-card-footer">
        <div className="task-card-date">Created: {formatDate(created_at)}</div>
        <div className="task-card-actions">
          {status !== 'Completed' && (
            <button
              onClick={() => onUpdateStatus(id, 'Completed')}
              className="btn-complete"
              title="Mark Completed"
            >
              ✓ Complete
            </button>
          )}
          <button
            onClick={() => onDelete(id)}
            className="btn-delete"
            title="Delete Task"
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
