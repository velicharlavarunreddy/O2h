import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTask } from '../services/taskService';

const AddTask = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Pending');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Field touch state for validation styling
  const [titleTouched, setTitleTouched] = useState(false);
  const [descriptionTouched, setDescriptionTouched] = useState(false);

  const isTitleInvalid = titleTouched && !title.trim();
  const isDescriptionInvalid = descriptionTouched && description.trim().length < 20;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Trigger validation styling
    setTitleTouched(true);
    setDescriptionTouched(true);

    if (!title.trim()) {
      setError('Task Title is required');
      return;
    }

    if (description.trim().length < 20) {
      setError('Description must be at least 20 characters long');
      return;
    }

    setLoading(true);
    try {
      await createTask({
        title: title.trim(),
        description: description.trim(),
        status
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <div className="form-card-header">
          <button onClick={() => navigate('/')} className="btn-back">
            ← Back to Dashboard
          </button>
          <h2>Create New Task</h2>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Task Title <span className="required-star">*</span></label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTitleTouched(true)}
              placeholder="e.g. Build Login Page"
              className={isTitleInvalid ? 'input-error' : ''}
              required
            />
            {isTitleInvalid && <span className="field-error">Title is required.</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description <span className="required-star">*</span>
              <span className="char-counter">
                ({description.trim().length}/20 chars min)
              </span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => setDescriptionTouched(true)}
              placeholder="Describe the task details (minimum 20 characters)..."
              rows="5"
              className={isDescriptionInvalid ? 'input-error' : ''}
              required
            ></textarea>
            {isDescriptionInvalid && (
              <span className="field-error">
                Description is too short. Minimum 20 characters required.
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-cancel"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading || isTitleInvalid || isDescriptionInvalid}
            >
              {loading ? 'Creating...' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTask;
