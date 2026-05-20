import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Plus, CheckCircle2, Circle, Trash2, Edit3, LogOut, ShieldAlert,
  ListTodo, Loader2, Sparkles, X, Check, FileText
} from 'lucide-react';

const Dashboard = ({ user, setPage, handleLogout }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create Task state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Edit Task state
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Filter state
  const [filter, setFilter] = useState('all'); // all, pending, completed

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await api.tasks.getAll();
      setTasks(response.data.tasks);
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await api.tasks.create({ title, description });
      setTasks([response.data.task, ...tasks]);
      setTitle('');
      setDescription('');
      setShowCreateForm(false);
      setSuccess('Task created successfully!');
      clearAlerts();
    } catch (err) {
      setError(err.message || 'Failed to create task.');
    }
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'pending' ? 'completed' : 'pending';
    try {
      const response = await api.tasks.update(task._id, { status: newStatus });
      setTasks(tasks.map(t => t._id === task._id ? response.data.task : t));
      setSuccess(`Task marked as ${newStatus}!`);
      clearAlerts();
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  };

  const handleStartEdit = (task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
  };

  const handleUpdateTask = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const response = await api.tasks.update(editingTask._id, {
        title: editTitle,
        description: editDescription
      });
      setTasks(tasks.map(t => t._id === editingTask._id ? response.data.task : t));
      setEditingTask(null);
      setSuccess('Task updated successfully!');
      clearAlerts();
    } catch (err) {
      setError(err.message || 'Failed to update task details.');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setError('');

    try {
      await api.tasks.delete(id);
      setTasks(tasks.filter(t => t._id !== id));
      setSuccess('Task deleted successfully.');
      clearAlerts();
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  };

  const clearAlerts = () => {
    setTimeout(() => {
      setSuccess('');
    }, 3000);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return task.status === 'pending';
    if (filter === 'completed') return task.status === 'completed';
    return true;
  });

  return (
    <div style={styles.container} className="animate-fade-in-up">
      {/* Navigation */}
      <nav style={styles.navbar} className="glass-panel">
        <div style={styles.navLogo}>
          <ListTodo size={28} style={{ color: 'var(--color-primary)' }} />
          <span style={styles.navTitle}>PrimeTrade Portal</span>
        </div>
        <div style={styles.navProfile}>
          <span style={styles.userName}>{user.name}</span>
          <span className="badge badge-user">{user.role}</span>
          {user.role === 'admin' && (
            <button 
              onClick={() => setPage('admin')}
              className="btn btn-secondary"
              style={styles.adminLinkBtn}
            >
              <ShieldAlert size={16} />
              Admin Console
            </button>
          )}
          <button onClick={handleLogout} className="btn btn-danger" style={styles.logoutBtn}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </nav>

      {/* Hero Welcome Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>
            Welcome Back, {user.name.split(' ')[0]} <Sparkles size={20} style={styles.sparkle} />
          </h1>
          <p style={styles.headerSubtitle}>
            Manage your daily milestones and tasks securely.
          </p>
        </div>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn btn-primary"
          style={styles.newTaskBtn}
        >
          {showCreateForm ? <X size={18} /> : <Plus size={18} />}
          {showCreateForm ? 'Cancel' : 'New Task'}
        </button>
      </header>

      {/* Global Alerts */}
      {error && <div style={styles.errorAlert}>{error}</div>}
      {success && <div style={styles.successAlert}>{success}</div>}

      {/* Create Task Form */}
      {showCreateForm && (
        <div style={styles.formContainer} className="glass-panel animate-fade-in-up">
          <h3 style={styles.formHeader}>Create New Task</h3>
          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label>Task Title</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                placeholder="Add some details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div style={styles.formActions}>
              <button type="submit" className="btn btn-primary">
                Add Task
              </button>
              <button 
                type="button" 
                onClick={() => setShowCreateForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Task Modal Dialog */}
      {editingTask && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard} className="glass-panel animate-fade-in-up">
            <h3 style={styles.formHeader}>Edit Task details</h3>
            <form onSubmit={handleUpdateTask}>
              <div className="form-group">
                <label>Task Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div style={styles.formActions}>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
                <button 
                  type="button" 
                  onClick={() => setEditingTask(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter and Stats Bar */}
      <div style={styles.toolbar}>
        <div style={styles.filters}>
          <button 
            onClick={() => setFilter('all')}
            style={filter === 'all' ? styles.activeFilter : styles.inactiveFilter}
          >
            All Tasks ({tasks.length})
          </button>
          <button 
            onClick={() => setFilter('pending')}
            style={filter === 'pending' ? styles.activeFilter : styles.inactiveFilter}
          >
            Pending ({tasks.filter(t => t.status === 'pending').length})
          </button>
          <button 
            onClick={() => setFilter('completed')}
            style={filter === 'completed' ? styles.activeFilter : styles.inactiveFilter}
          >
            Completed ({tasks.filter(t => t.status === 'completed').length})
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div style={styles.loadingSpinner}>
          <Loader2 size={36} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
          <p>Loading your secure task workspace...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div style={styles.emptyContainer} className="glass-panel">
          <FileText size={48} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
          <h3>No tasks found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            {filter === 'all' 
              ? 'Create a new task to get started!' 
              : `No tasks matched the "${filter}" filter.`}
          </p>
        </div>
      ) : (
        /* Task Cards Grid */
        <div style={styles.grid}>
          {filteredTasks.map((task) => (
            <div key={task._id} className="glass-card" style={styles.card}>
              <div style={styles.cardHeader}>
                <button 
                  onClick={() => handleToggleStatus(task)}
                  style={styles.toggleBtn}
                  title="Toggle Task Status"
                >
                  {task.status === 'completed' ? (
                    <CheckCircle2 size={22} style={{ color: 'var(--color-success)' }} />
                  ) : (
                    <Circle size={22} style={{ color: 'var(--text-muted)' }} />
                  )}
                </button>
                <h3 style={{
                  ...styles.cardTitle,
                  textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                  color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-primary)'
                }}>
                  {task.title}
                </h3>
              </div>
              <p style={{
                ...styles.cardDesc,
                color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-secondary)'
              }}>
                {task.description || 'No description provided.'}
              </p>
              
              <div style={styles.cardFooter}>
                <span className={`badge badge-${task.status}`}>
                  {task.status}
                </span>
                <div style={styles.cardActions}>
                  <button 
                    onClick={() => handleStartEdit(task)}
                    style={styles.actionIconBtn} 
                    title="Edit Task"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDeleteTask(task._id)}
                    style={{ ...styles.actionIconBtn, color: 'var(--color-danger)' }} 
                    title="Delete Task"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    borderRadius: '16px',
    marginBottom: '32px',
  },
  navLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  navTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #ffffff, #9ca3af)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  navProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  userName: {
    fontWeight: '500',
    color: 'var(--text-primary)',
  },
  logoutBtn: {
    padding: '8px 16px',
    fontSize: '0.9rem',
  },
  adminLinkBtn: {
    padding: '8px 16px',
    fontSize: '0.9rem',
    gap: '6px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  headerTitle: {
    fontSize: '1.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  sparkle: {
    color: '#fbbf24',
  },
  headerSubtitle: {
    color: 'var(--text-secondary)',
    marginTop: '4px',
  },
  newTaskBtn: {
    padding: '10px 20px',
  },
  errorAlert: {
    background: 'rgba(239, 68, 68, 0.15)',
    color: 'var(--color-danger)',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid rgba(239, 68, 68, 0.25)',
  },
  successAlert: {
    background: 'rgba(20, 184, 166, 0.15)',
    color: 'var(--color-success)',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid rgba(20, 184, 166, 0.25)',
  },
  formContainer: {
    padding: '24px',
    borderRadius: '16px',
    marginBottom: '24px',
  },
  formHeader: {
    marginBottom: '16px',
    fontSize: '1.2rem',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '10px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  modalCard: {
    width: '100%',
    maxWidth: '500px',
    padding: '30px',
    borderRadius: '16px',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    borderBottom: '1px solid var(--border-light)',
    paddingBottom: '16px',
  },
  filters: {
    display: 'flex',
    gap: '8px',
  },
  activeFilter: {
    background: 'rgba(124, 58, 237, 0.12)',
    border: '1px solid rgba(124, 58, 237, 0.3)',
    color: 'var(--color-primary)',
    padding: '6px 12px',
    borderRadius: '6px',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '0.875rem',
  },
  inactiveFilter: {
    background: 'transparent',
    border: '1px solid transparent',
    color: 'var(--text-secondary)',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    transition: 'var(--transition-fast)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  card: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '180px',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '10px',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0',
    display: 'flex',
  },
  cardTitle: {
    fontSize: '1.1rem',
    lineHeight: '1.4',
    wordBreak: 'break-word',
  },
  cardDesc: {
    fontSize: '0.9rem',
    marginBottom: '16px',
    lineHeight: '1.5',
    flexGrow: 1,
    wordBreak: 'break-word',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid var(--border-light)',
    paddingTop: '12px',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
  },
  actionIconBtn: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--border-light)',
    color: 'var(--text-secondary)',
    padding: '6px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    transition: 'var(--transition-fast)',
  },
  loadingSpinner: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    padding: '60px 0',
    color: 'var(--text-secondary)',
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
    textAlign: 'center',
    borderRadius: '16px',
  },
};

export default Dashboard;
