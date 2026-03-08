import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

const SpecListCopyPage = () => {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [specList, setSpecList] = useState(null);
  const [newVersion, setNewVersion] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSpecList();
    setNewVersion(getTodayDate());
  }, [uid]);

  const getTodayDate = () => {
    const today = new Date();
    return today.getFullYear().toString() +
           String(today.getMonth() + 1).padStart(2, '0') +
           String(today.getDate()).padStart(2, '0');
  };

  const fetchSpecList = async () => {
    try {
      const response = await apiService.getSpecList(uid);
      setSpecList(response.data);
    } catch (error) {
      setError('Failed to load specification list');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await apiService.copySpecList(uid, { new_version: newVersion });
      navigate('/spec-lists');
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to copy specification list');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{
      ...styles.center,
      backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
      color: isDark ? '#FFFFFF' : '#000000'
    }}>Loading...</div>;
  }

  const containerStyle = {
    ...styles.container,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF'
  };

  const headerStyle = {
    ...styles.header,
    borderBottom: '1px solid ' + (isDark ? '#333333' : '#000000')
  };

  const titleStyle = {
    ...styles.title,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const infoBoxStyle = {
    ...styles.infoBox,
    backgroundColor: isDark ? '#2a2a2a' : '#F5F5F5'
  };

  const infoTitleStyle = {
    ...styles.infoTitle,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const infoStyle = {
    ...styles.info,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const labelStyle = {
    ...styles.label,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const inputStyle = {
    ...styles.input,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const hintStyle = {
    ...styles.hint,
    color: isDark ? '#AAAAAA' : '#666666'
  };

  const secondaryButtonStyle = {
    ...styles.secondaryButton,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <h1 style={titleStyle}>Copy Specification List</h1>
        <Link to="/spec-lists" style={styles.backLink}>
          ← Back to Lists
        </Link>
      </header>

      <div style={infoBoxStyle}>
        <h3 style={infoTitleStyle}>Original Specification List</h3>
        <p style={infoStyle}><strong>Name:</strong> {specList?.name}</p>
        <p style={infoStyle}><strong>Version:</strong> {specList?.version}</p>
        <p style={infoStyle}><strong>Specifications:</strong> {specList?.specifications_count || 0} items</p>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={labelStyle}>New Version (YYYYMMDD) *</label>
          <input
            type="text"
            value={newVersion}
            onChange={(e) => setNewVersion(e.target.value)}
            style={inputStyle}
            required
            pattern="^\d{8}$"
            placeholder="YYYYMMDD"
          />
          <small style={hintStyle}>The version must be in YYYYMMDD format</small>
        </div>

        <div style={styles.buttonGroup}>
          <button
            type="submit"
            disabled={saving}
            style={saving ? styles.buttonDisabled : styles.primaryButton}
          >
            {saving ? 'Creating...' : 'Create Copy'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={secondaryButtonStyle}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    minHeight: '100vh',
    maxWidth: '600px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    paddingBottom: '16px'
  },
  title: {
    fontSize: '28px',
    margin: 0
  },
  backLink: {
    color: '#FF6600',
    textDecoration: 'none',
    fontSize: '16px'
  },
  infoBox: {
    padding: '16px',
    borderRadius: '4px',
    marginBottom: '24px'
  },
  infoTitle: {
    fontSize: '16px',
    margin: '0 0 12px 0'
  },
  info: {
    fontSize: '14px',
    margin: '8px 0'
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
    outline: 'none'
  },
  hint: {
    fontSize: '12px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    marginTop: '16px'
  },
  primaryButton: {
    backgroundColor: '#FF6600',
    color: '#FFFFFF',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  secondaryButton: {
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
    color: '#666666',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'not-allowed'
  },
  error: {
    backgroundColor: '#FFE6E6',
    color: '#CC0000',
    padding: '12px',
    borderRadius: '4px',
    fontSize: '14px',
    border: '1px solid #CC0000',
    marginBottom: '16px'
  },
  center: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    fontSize: '18px'
  }
};

export default SpecListCopyPage;
