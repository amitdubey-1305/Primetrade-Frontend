import React, { useState } from 'react';
import { api } from '../services/api';
import { KeyRound, Mail, AlertTriangle, ArrowRight } from 'lucide-react';

const Login = ({ setPage, setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.auth.login({ email, password });
      
      // Save token & user
      localStorage.setItem('token', response.token);
      setUser(response.data.user);
      
      setSuccess('Logged in successfully!');
      
      setTimeout(() => {
        if (response.data.user.role === 'admin') {
          setPage('admin');
        } else {
          setPage('dashboard');
        }
      }, 800);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (role) => {
    if (role === 'admin') {
      setEmail('admin@primetrade.com');
      setPassword('admin123');
    } else {
      setEmail('user@primetrade.com');
      setPassword('user123');
    }
  };

  return (
    <div style={styles.container} className="animate-fade-in-up">
      <div style={styles.card} className="glass-panel">
        <div style={styles.header}>
          <h1 style={styles.title}>PrimeTrade</h1>
          <p style={styles.subtitle}>Sign in to access your secure dashboard</p>
        </div>

        {error && (
          <div style={styles.errorAlert}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={styles.successAlert}>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label>Email Address</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} style={styles.inputIcon} />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={styles.inputWrapper}>
              <KeyRound size={18} style={styles.inputIcon} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight size={18} />
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            Don't have an account?{' '}
            <span style={styles.link} onClick={() => setPage('register')}>
              Create Account
            </span>
          </p>
        </div>

        <div style={styles.quickLoginSection}>
          <p style={styles.quickLoginTitle}>Quick Demo Logins</p>
          <div style={styles.quickLoginButtons}>
            <button
              onClick={() => handleQuickLogin('admin')}
              className="btn btn-secondary"
              style={styles.quickLoginBtn}
            >
              Demo Admin
            </button>
            <button
              onClick={() => handleQuickLogin('user')}
              className="btn btn-secondary"
              style={styles.quickLoginBtn}
            >
              Demo User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '85vh',
    padding: '20px',
  },
  card: {
    width: '100%',
    maxWidth: '450px',
    padding: '40px',
    borderRadius: '20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  title: {
    fontSize: '2.5rem',
    background: 'linear-gradient(135deg, #a78bfa, #60a5fa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    fontWeight: '800',
    marginBottom: '8px',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '0.95rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'col',
    gap: '5px',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '16px',
    color: 'var(--text-muted)',
    pointerEvents: 'none',
  },
  input: {
    paddingLeft: '48px',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    marginTop: '10px',
  },
  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'rgba(239, 68, 68, 0.12)',
    border: '1px solid rgba(239, 68, 68, 0.25)',
    color: '#f87171',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '0.9rem',
  },
  successAlert: {
    background: 'rgba(20, 184, 166, 0.12)',
    border: '1px solid rgba(20, 184, 166, 0.25)',
    color: '#2dd4bf',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '0.9rem',
    textAlign: 'center',
  },
  footer: {
    textAlign: 'center',
    marginTop: '24px',
    borderBottom: '1px solid var(--border-light)',
    paddingBottom: '20px',
  },
  footerText: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
  link: {
    color: 'var(--color-primary)',
    fontWeight: '600',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  quickLoginSection: {
    marginTop: '20px',
    textAlign: 'center',
  },
  quickLoginTitle: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '10px',
    fontWeight: '600',
  },
  quickLoginButtons: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
  },
  quickLoginBtn: {
    fontSize: '0.85rem',
    padding: '8px 16px',
  },
};

export default Login;
