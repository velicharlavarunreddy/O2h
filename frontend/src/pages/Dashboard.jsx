import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTasks, updateTaskStatus, deleteTask, getStats } from '../services/taskService';
import TaskCard from '../components/TaskCard';
import DashboardStats from '../components/DashboardStats';

const Dashboard = () => {
  const navigate = useNavigate();

  // Task list and pagination state
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Query parameters state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [order, setOrder] = useState('DESC');
  const [currentPage, setCurrentPage] = useState(1);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1); // Reset to page 1 on new search
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Fetch data
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const taskData = await getTasks({
        q: debouncedSearch,
        status: statusFilter,
        sortBy,
        order,
        page: currentPage,
        limit: 6
      });
      setTasks(taskData.tasks);
      setPagination(taskData.pagination);

      const statsData = await getStats();
      setStats(statsData);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch tasks or stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [debouncedSearch, statusFilter, sortBy, order, currentPage]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateTaskStatus(id, status);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update task status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(id);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to delete task');
      }
    }
  };

  const handleSortChange = (e) => {
    const [field, dir] = e.target.value.split(':');
    setSortBy(field);
    setOrder(dir);
    setCurrentPage(1);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Overview</h1>
        <button onClick={() => navigate('/add')} className="btn-add-task-header">
          + Add New Task
        </button>
      </div>

      {/* Statistics Section */}
      <DashboardStats stats={stats} />

      {/* Control panel (Search, filter, sort) */}
      <div className="controls-panel">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters-box">
          <span className="control-label">Status:</span>
          <div className="filter-buttons">
            <button
              onClick={() => { setStatusFilter(''); setCurrentPage(1); }}
              className={`btn-filter ${statusFilter === '' ? 'active' : ''}`}
            >
              All
            </button>
            <button
              onClick={() => { setStatusFilter('Pending'); setCurrentPage(1); }}
              className={`btn-filter ${statusFilter === 'Pending' ? 'active' : ''}`}
            >
              Pending
            </button>
            <button
              onClick={() => { setStatusFilter('In Progress'); setCurrentPage(1); }}
              className={`btn-filter ${statusFilter === 'In Progress' ? 'active' : ''}`}
            >
              In Progress
            </button>
            <button
              onClick={() => { setStatusFilter('Completed'); setCurrentPage(1); }}
              className={`btn-filter ${statusFilter === 'Completed' ? 'active' : ''}`}
            >
              Completed
            </button>
          </div>
        </div>

        <div className="sort-box">
          <span className="control-label">Sort:</span>
          <select onChange={handleSortChange} value={`${sortBy}:${order}`}>
            <option value="created_at:DESC">Newest First</option>
            <option value="created_at:ASC">Oldest First</option>
            <option value="title:ASC">Title (A-Z)</option>
            <option value="title:DESC">Title (Z-A)</option>
          </select>
        </div>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {/* Tasks Section */}
      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
          <p>Loading your tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h3>No Tasks Found</h3>
          <p>Create a task to get started or adjust your filters.</p>
        </div>
      ) : (
        <>
          <div className="tasks-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdateStatus={handleUpdateStatus}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn-page"
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage} of {pagination.totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, pagination.totalPages))}
                disabled={currentPage === pagination.totalPages}
                className="btn-page"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
