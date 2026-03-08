import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const LoginPage = () => {
  const [uid, setUid] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(uid, password);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
      setLoading(false);
    }
  };

  const containerStyle = {
    ...styles.container,
    backgroundColor: isDark ? '#1a1a1a' : '#000000'
  };

  const loginBoxStyle = {
    ...styles.loginBox,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const titleStyle = {
    ...styles.title,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const labelStyle = {
    ...styles.label,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const inputStyle = {
    ...styles.input,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  return (
    <div style={containerStyle}>
      <div style={loginBoxStyle}>
        <h1 style={titleStyle}>Technical Specification Tracker</h1>
        <h2 style={styles.subtitle}>Login</h2>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={labelStyle}>Username</label>
            <input
              type="text"
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              style={inputStyle}
              required
              autoComplete="username"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={loading ? styles.buttonDisabled : styles.button}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh'
  },
  loginBox: {
    padding: '40px',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(255, 102, 0, 0.1)',
    width: '100%',
    maxWidth: '400px'
  },
  title: {
    fontSize: '24px',
    marginBottom: '8px',
    textAlign: 'center'
  },
  subtitle: {
    color: '#FF6600',
    fontSize: '18px',
    marginBottom: '24px',
    textAlign: 'center'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  label: {
    fontSize: '14px',
    fontWeight: 'bold'
  },
  input: {
    padding: '12px',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    transition: 'borderColor 0.2s'
  },
  inputFocus: {
    borderColor: '#FF6600'
  },
  button: {
    backgroundColor: '#FF6600',
    color: '#FFFFFF',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'backgroundColor 0.2s'
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
    color: '#666666',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'not-allowed'
  },
  buttonHover: {
    backgroundColor: '#E65C00'
  },
  error: {
    backgroundColor: '#FFE6E6',
    color: '#CC0000',
    padding: '12px',
    borderRadius: '4px',
    fontSize: '14px',
    border: '1px solid #CC0000',
    marginBottom: '16px'
  }
};

export default LoginPage;
