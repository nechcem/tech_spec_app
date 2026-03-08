import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import ChangeHistory from '../components/ChangeHistory';
import { useTheme } from '../contexts/ThemeContext';

const SpecListDetailPage = ({ mode = 'view' }) => {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [specList, setSpecList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('details');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    version: '',
    approver_client: '',
    approved_client_date: '',
    approver_security: '',
    approved_security_date: '',
    approver_owner: '',
    approver_owner_date: ''
  });

  useEffect(() => {
    if (uid !== 'new') {
      fetchSpecList();
    } else {
      setLoading(false);
    }
  }, [uid]);

  const fetchSpecList = async () => {
    try {
      const response = await apiService.getSpecList(uid);
      const data = response.data;
      setSpecList(data);
      setFormData({
        name: data.name || '',
        version: data.version || '',
        approver_client: data.approver_client || '',
        approved_client_date: data.approved_client_date ? data.approved_client_date.split('T')[0] : '',
        approver_security: data.approver_security || '',
        approved_security_date: data.approved_security_date ? data.approved_security_date.split('T')[0] : '',
        approver_owner: data.approver_owner || '',
        approver_owner_date: data.approver_owner_date ? data.approver_owner_date.split('T')[0] : ''
      });
    } catch (error) {
      setError('Failed to load specification list');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        ...formData,
        approver_client: formData.approver_client || null,
        approver_security: formData.approver_security || null,
        approver_owner: formData.approver_owner || null,
        approved_client_date: formData.approved_client_date || null,
        approved_security_date: formData.approved_security_date || null,
        approver_owner_date: formData.approver_owner_date || null
      };

      if (uid === 'new') {
        await apiService.createSpecList(payload);
      } else {
        await apiService.updateSpecList(uid, payload);
      }
      navigate('/spec-lists');
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to save specification list');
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

  const tabStyle = {
    ...styles.tab,
    backgroundColor: isDark ? '#2a2a2a' : '#F5F5F5',
    border: '1px solid ' + (isDark ? '#555555' : '#000000'),
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const activeTabStyle = {
    ...styles.activeTab,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
    border: '1px solid ' + (isDark ? '#555555' : '#000000'),
    borderBottom: '2px solid ' + (isDark ? '#1a1a1a' : '#FFFFFF'),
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

  const secondaryButtonStyle = {
    ...styles.secondaryButton,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const tabsStyle = {
    ...styles.tabs,
    borderBottom: '1px solid ' + (isDark ? '#333333' : '#000000')
  };

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <h1 style={titleStyle}>
          {mode === 'view' ? 'View Spec List' : uid === 'new' ? 'New Spec List' : 'Edit Spec List'}
        </h1>
        <Link to="/spec-lists" style={styles.backLink}>
          ← Back to Lists
        </Link>
      </header>

      {error && <div style={styles.error}>{error}</div>}

      <div style={tabsStyle}>
        <button
          onClick={() => setActiveTab('details')}
          style={activeTab === 'details' ? activeTabStyle : tabStyle}
        >
          Details
        </button>
        {uid !== 'new' && (
          <button
            onClick={() => setActiveTab('history')}
            style={activeTab === 'history' ? activeTabStyle : tabStyle}
          >
            Change History
          </button>
        )}
      </div>

      {activeTab === 'details' && (
        <form onSubmit={handleSave} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={labelStyle}>Name *</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              style={inputStyle}
              required
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Version (YYYYMMDD) *</label>
            <input
              name="version"
              value={formData.version}
              onChange={handleChange}
              style={inputStyle}
              required
              disabled={mode === 'view'}
              pattern="^\d{8}$"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Client Approver</label>
            <input
              name="approver_client"
              value={formData.approver_client}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Client Approved Date</label>
            <input
              name="approved_client_date"
              type="date"
              value={formData.approved_client_date}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Security Approver</label>
            <input
              name="approver_security"
              value={formData.approver_security}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Security Approved Date</label>
            <input
              name="approved_security_date"
              type="date"
              value={formData.approved_security_date}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Owner Approver</label>
            <input
              name="approver_owner"
              value={formData.approver_owner}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Owner Approved Date</label>
            <input
              name="approver_owner_date"
              type="date"
              value={formData.approver_owner_date}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          {mode !== 'view' && (
            <div style={styles.buttonGroup}>
              <button
                type="submit"
                disabled={saving}
                style={saving ? styles.buttonDisabled : styles.primaryButton}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                style={secondaryButtonStyle}
              >
                Cancel
              </button>
            </div>
          )}

          {mode === 'view' && specList && (
            <div style={styles.buttonGroup}>
              <Link
                to={`/spec-lists/${specList.uid}/edit`}
                style={styles.primaryButton}
              >
                Edit
              </Link>
              <Link
                to={`/spec-lists/${specList.uid}/specifications`}
                style={secondaryButtonStyle}
              >
                View Specifications
              </Link>
            </div>
          )}
        </form>
      )}

      {activeTab === 'history' && specList && (
        <ChangeHistory entityType="spec_list" entityUid={specList.uid} />
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '24px',
    minHeight: '100vh'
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
  tabs: {
    display: 'flex',
    gap: '4px',
    marginBottom: '24px'
  },
  tab: {
    borderBottom: 'none',
    padding: '12px 24px',
    cursor: 'pointer',
    fontSize: '14px'
  },
  activeTab: {
    marginBottom: '-1px',
    padding: '12px 24px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxWidth: '600px'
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
  inputDisabled: {
    backgroundColor: '#F5F5F5',
    cursor: 'not-allowed'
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
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block'
  },
  secondaryButton: {
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block'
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

export default SpecListDetailPage;
