import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  Users, ShieldAlert, ListTodo, Trash2, UserPlus, LogOut, ArrowLeft,
  Loader2, ToggleLeft, ToggleRight, Trash, Search, Mail, Calendar, Edit3
} from 'lucide-react';

const AdminPanel = ({ user, setPage, handleLogout }) => {
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // users, tasks
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await api.users.getAll();
      setUsers(response.data.users);
    } catch (err) {
      setError(err.message || 'Failed to fetch user directory.');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchAllTasks = async () => {
    setLoadingTasks(true);
    try {
      const response = await api.tasks.getAll();
      setTasks(response.data.tasks);
    } catch (err) {
      setError(err.message || 'Failed to fetch global tasks.');
    } finally {
      setLoadingTasks(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchAllTasks();
  }, []);

  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    
    if (targetUser._id === user.id) {
      setError('You cannot modify your own administrative role.');
      clearAlerts();
      return;
    }

    try {
      const response = await api.users.updateRole(targetUser._id, { role: newRole });
      setUsers(users.map(u => u._id === targetUser._id ? response.data.user : u));
      setSuccess(`Updated ${targetUser.name}'s role to ${newRole}!`);
      clearAlerts();
      
      // Refresh tasks if roles changed, as owners display might adjust
      fetchAllTasks();
    } catch (err) {
      setError(err.message || 'Failed to update user role.');
      clearAlerts();
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (targetUser._id === user.id) {
      setError('You cannot delete your own admin account.');
      clearAlerts();
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete user "${targetUser.name}"? This will delete all their tasks.`)) {
      return;
    }

    try {
      await api.users.delete(targetUser._id);
      setUsers(users.filter(u => u._id !== targetUser._id));
      setSuccess(`User "${targetUser.name}" deleted successfully.`);
      clearAlerts();
      
      // Refresh tasks list because cascading delete removed their tasks
      fetchAllTasks();
    } catch (err) {
      setError(err.message || 'Failed to delete user.');
      clearAlerts();
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await api.tasks.delete(id);
      setTasks(tasks.filter(t => t._id !== id));
      setSuccess('Task deleted successfully.');
      clearAlerts();
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
      clearAlerts();
    }
  };

  const clearAlerts = () => {
    setTimeout(() => {
      setSuccess('');
      setError('');
    }, 4000);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.user && t.user.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div style={styles.container} className="animate-fade-in-up">
      {/* Navbar */}
      <nav style={styles.navbar} className="glass-panel">
        <div style={styles.navLogo}>
          <ShieldAlert size={28} style={{ color: 'var(--color-primary)' }} />
          <span style={styles.navTitle}>PrimeTrade Admin Console</span>
        </div>
        <div style={styles.navProfile}>
          <button 
            onClick={() => setPage('dashboard')}
            className="btn btn-secondary"
            style={styles.backBtn}
          >
            <ArrowLeft size={16} />
            User Portal
          </button>
          <button onClick={handleLogout} className="btn btn-danger" style={styles.logoutBtn}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </nav>

      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>System Management Dashboard</h1>
          <p style={styles.headerSubtitle}>
            Perform security audits, manage user roles, and monitor all tasks.
          </p>
        </div>
      </header>

      {/* Alerts */}
      {error && <div style={styles.errorAlert}>{error}</div>}
      {success && <div style={styles.successAlert}>{success}</div>}

      {/* Tabs Control and Search */}
      <div style={styles.controlPanel}>
        <div style={styles.tabs}>
          <button 
            onClick={() => { setActiveTab('users'); setSearchTerm(''); }}
            style={activeTab === 'users' ? styles.activeTab : styles.inactiveTab}
          >
            <Users size={18} />
            Users Management ({users.length})
          </button>
          <button 
            onClick={() => { setActiveTab('tasks'); setSearchTerm(''); }}
            style={activeTab === 'tasks' ? styles.activeTab : styles.inactiveTab}
          >
            <ListTodo size={18} />
            Global Tasks Monitor ({tasks.length})
          </button>
        </div>

        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input 
            type="text" 
            placeholder={activeTab === 'users' ? "Search users by name/email..." : "Search tasks by title/owner..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      {/* Users Tab Panel */}
      {activeTab === 'users' && (
        loadingUsers ? (
          <div style={styles.loading}>
            <Loader2 size={36} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
            <p>Fetching user roles and profiles...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div style={styles.emptyState} className="glass-panel">
            <Users size={48} style={{ color: 'var(--text-muted)' }} />
            <h3>No users found</h3>
            <p>No matching user credentials exist in the system database.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper} className="glass-panel">
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Registration Date</th>
                  <th style={styles.thAction}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((targetUser) => (
                  <tr key={targetUser._id} style={styles.tr}>
                    <td style={styles.td}>
                      <span style={styles.primaryText}>{targetUser.name}</span>
                      {targetUser._id === user.id && <span style={styles.selfTag}>You</span>}
                    </td>
                    <td style={styles.td}>
                      <span style={styles.secondaryText}>{targetUser.email}</span>
                    </td>
                    <td style={styles.td}>
                      <span className={`badge badge-${targetUser.role}`}>
                        {targetUser.role}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.secondaryText}>
                        {new Date(targetUser.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </td>
                    <td style={styles.tdAction}>
                      <button
                        onClick={() => handleToggleRole(targetUser)}
                        disabled={targetUser._id === user.id}
                        style={{
                          ...styles.actionBtn,
                          opacity: targetUser._id === user.id ? 0.3 : 1,
                          cursor: targetUser._id === user.id ? 'not-allowed' : 'pointer'
                        }}
                        title={targetUser.role === 'admin' ? "Demote to User" : "Promote to Admin"}
                      >
                        {targetUser.role === 'admin' ? (
                          <ToggleRight size={26} style={{ color: 'var(--color-primary)' }} />
                        ) : (
                          <ToggleLeft size={26} style={{ color: 'var(--text-muted)' }} />
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(targetUser)}
                        disabled={targetUser._id === user.id}
                        style={{
                          ...styles.deleteActionBtn,
                          opacity: targetUser._id === user.id ? 0.3 : 1,
                          cursor: targetUser._id === user.id ? 'not-allowed' : 'pointer'
                        }}
                        title="Delete User Account"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Tasks Tab Panel */}
      {activeTab === 'tasks' && (
        loadingTasks ? (
          <div style={styles.loading}>
            <Loader2 size={36} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
            <p>Fetching database tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div style={styles.emptyState} className="glass-panel">
            <ListTodo size={48} style={{ color: 'var(--text-muted)' }} />
            <h3>No tasks found</h3>
            <p>No tasks are currently registered in the database schema.</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {filteredTasks.map((task) => (
              <div key={task._id} className="glass-card" style={styles.card}>
                <div>
                  <div style={styles.cardHeader}>
                    <h3 style={styles.cardTitle}>{task.title}</h3>
                    <span className={`badge badge-${task.status}`}>
                      {task.status}
                    </span>
                  </div>
                  <p style={styles.cardDesc}>{task.description || 'No description.'}</p>
                  
                  {/* Display Task Owner */}
                  <div style={styles.ownerSection}>
                    <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                    <span style={styles.ownerText}>
                      Owner: <strong>{task.user?.name || 'Deleted User'}</strong> ({task.user?.email || 'N/A'})
                    </span>
                  </div>
                </div>

                <div style={styles.cardFooter}>
                  <span style={styles.taskDate}>
                    Created: {new Date(task.createdAt).toLocaleDateString()}
                  </span>
                  <button 
                    onClick={() => handleDeleteTask(task._id)}
                    style={styles.cardDeleteBtn}
                    title="Force Delete Task"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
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
  logoutBtn: {
    padding: '8px 16px',
    fontSize: '0.9rem',
  },
  backBtn: {
    padding: '8px 16px',
    fontSize: '0.9rem',
    gap: '6px',
  },
  header: {
    marginBottom: '32px',
  },
  headerTitle: {
    fontSize: '2rem',
    background: 'linear-gradient(135deg, #f87171, #f43f5e)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: '800',
  },
  headerSubtitle: {
    color: 'var(--text-secondary)',
    marginTop: '6px',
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
  controlPanel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '24px',
    borderBottom: '1px solid var(--border-light)',
    paddingBottom: '20px',
  },
  tabs: {
    display: 'flex',
    gap: '12px',
  },
  activeTab: {
    background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(59, 130, 246, 0.15))',
    border: '1px solid rgba(124, 58, 237, 0.3)',
    color: 'var(--text-primary)',
    padding: '10px 20px',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  inactiveTab: {
    background: 'transparent',
    border: '1px solid transparent',
    color: 'var(--text-secondary)',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'var(--transition-fast)',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '320px',
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    paddingLeft: '48px',
    background: 'rgba(255, 255, 255, 0.02)',
  },
  loading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    padding: '60px 0',
    color: 'var(--text-secondary)',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 24px',
    textAlign: 'center',
    borderRadius: '16px',
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '16px',
    padding: '8px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '16px',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    borderBottom: '1px solid var(--border-light)',
    fontSize: '0.9rem',
  },
  thAction: {
    padding: '16px',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    borderBottom: '1px solid var(--border-light)',
    fontSize: '0.9rem',
    textAlign: 'right',
  },
  tr: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
    transition: 'var(--transition-fast)',
  },
  td: {
    padding: '16px',
    verticalAlign: 'middle',
    fontSize: '0.95rem',
  },
  tdAction: {
    padding: '16px',
    verticalAlign: 'middle',
    textAlign: 'right',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '12px',
    minHeight: '60px',
  },
  primaryText: {
    fontWeight: '500',
    color: 'var(--text-primary)',
  },
  secondaryText: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
  },
  selfTag: {
    marginLeft: '10px',
    background: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid var(--border-light)',
    color: 'var(--text-muted)',
    fontSize: '0.7rem',
    padding: '2px 6px',
    borderRadius: '4px',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    display: 'inline-flex',
    alignItems: 'center',
  },
  deleteActionBtn: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: 'var(--color-danger)',
    padding: '6px',
    borderRadius: '6px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
  },
  card: {
    padding: '24px',
    minHeight: '220px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '12px',
  },
  cardTitle: {
    fontSize: '1.15rem',
    wordBreak: 'break-word',
  },
  cardDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
    marginBottom: '16px',
    wordBreak: 'break-word',
  },
  ownerSection: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-light)',
    borderRadius: '8px',
    padding: '8px 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',
  },
  ownerText: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid var(--border-light)',
    paddingTop: '12px',
  },
  taskDate: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  cardDeleteBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-danger)',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
};

export default AdminPanel;
