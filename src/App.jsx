import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import { Loader2 } from 'lucide-react';

function App() {
  const [page, setPage] = useState('login'); // login, register, dashboard, admin
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check auth status on load
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.auth.getMe();
        setUser(response.data.user);
        
        // Direct to correct dashboard based on role
        if (response.data.user.role === 'admin') {
          setPage('admin');
        } else {
          setPage('dashboard');
        }
      } catch (err) {
        console.error('Session verification failed:', err);
        // Clear invalid token
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setPage('login');
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Loader2 size={48} className="spinner" style={{ animation: 'spin 1s linear infinite', color: 'var(--color-primary)' }} />
        <h2 style={styles.loadingText}>Establishing Secure Session...</h2>
      </div>
    );
  }

  // Render correct view based on login state and route
  const renderPage = () => {
    if (!user) {
      if (page === 'register') {
        return <Register setPage={setPage} />;
      }
      return <Login setPage={setPage} setUser={setUser} />;
    }

    // Authenticated views
    if (page === 'admin' && user.role === 'admin') {
      return <AdminPanel user={user} setPage={setPage} handleLogout={handleLogout} />;
    }

    // Default authenticated view is User Dashboard
    return <Dashboard user={user} setPage={setPage} handleLogout={handleLogout} />;
  };

  return (
    <div style={styles.app}>
      <header style={styles.brandingHeader}>
        <span style={styles.brandingBadge}>
          Secure MERN Sandbox
        </span>
      </header>
      
      <main style={styles.mainContent}>
        {renderPage()}
      </main>

      <footer style={styles.footer}>
        <p>&copy; {new Date().getFullYear()} PrimeTrade Systems. All rights reserved.</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
          REST APIs secured with JWT, Helmet, and Rate Limiters. Designed with React + Vanilla CSS.
        </p>
      </footer>
    </div>
  );
}

const styles = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },
  brandingHeader: {
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'flex-start',
    pointerEvents: 'none',
  },
  brandingBadge: {
    fontSize: '0.75rem',
    fontWeight: '700',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(59, 130, 246, 0.15))',
    border: '1px solid rgba(124, 58, 237, 0.2)',
    color: '#a78bfa',
    padding: '6px 12px',
    borderRadius: '20px',
  },
  mainContent: {
    flexGrow: 1,
  },
  footer: {
    textAlign: 'center',
    padding: '40px 20px',
    borderTop: '1px solid var(--border-light)',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginTop: 'auto',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'col',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    gap: '20px',
    backgroundColor: '#0a0b10',
    color: '#ffffff',
  },
  loadingText: {
    fontFamily: "'Outfit', sans-serif",
    fontWeight: '500',
    fontSize: '1.25rem',
    letterSpacing: '-0.01em',
  },
};

export default App;
