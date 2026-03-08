import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import ChangeHistory from '../components/ChangeHistory';
import CommentsSection from '../components/CommentsSection';
import { useTheme } from '../contexts/ThemeContext';

const SpecificationDetailPage = ({ mode = 'view' }) => {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [spec, setSpec] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('details');

  // Form state
  const [formData, setFormData] = useState({
    spec_list_uid: '',
    section_type: 'B',
    section_id: '',
    security_heading: '',
    system_value: '',
    description: '',
    recommended_value: '',
    security_rationale: '',
    guideline_to_validate: '',
    guideline_to_configure: '',
    security_value: '',
    notes: '',
    automatize: false,
    cis_id: '',
    version: '',
    status: 'New',
    comment: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      if (mode === 'create') {
        // For create mode, get the spec list to populate version
        try {
          const response = await apiService.getSpecList(uid);
          setFormData(prev => ({
            ...prev,
            spec_list_uid: uid,
            version: response.data.version
          }));
          setLoading(false);
        } catch (error) {
          console.error('Error fetching spec list:', error);
          // Set defaults if fetch fails
          setFormData(prev => ({
            ...prev,
            spec_list_uid: uid,
            version: ''
          }));
          setLoading(false);
        }
      } else {
        fetchSpecification();
      }
    };

    fetchData();
  }, [uid, mode]);

  const fetchSpecification = async () => {
    try {
      const response = await apiService.getSpecification(uid);
      const data = response.data;
      setSpec(data);
      setFormData({
        spec_list_uid: data.spec_list_uid || '',
        section_type: data.section_type || 'B',
        section_id: data.section_id || '',
        security_heading: data.security_heading || '',
        system_value: data.system_value || '',
        description: data.description || '',
        recommended_value: data.recommended_value || '',
        security_rationale: data.security_rationale || '',
        guideline_to_validate: data.guideline_to_validate || '',
        guideline_to_configure: data.guideline_to_configure || '',
        security_value: data.security_value || '',
        notes: data.notes || '',
        automatize: data.automatize || false,
        cis_id: data.cis_id || '',
        version: data.version || '',
        status: data.status || 'New',
        comment: data.comment || ''
      });
    } catch (error) {
      setError('Failed to load specification');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        ...formData,
        cis_id: formData.cis_id || null
      };

      if (mode === 'create') {
        await apiService.createSpecification(payload);
      } else {
        await apiService.updateSpecification(uid, payload);
      }

      navigate(`/spec-lists/${formData.spec_list_uid}/specifications`);
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to save specification');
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

  const textareaStyle = {
    ...styles.textarea,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const checkboxLabelStyle = {
    ...styles.checkboxLabel,
    color: isDark ? '#FFFFFF' : '#000000'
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
          {mode === 'view' ? 'View Specification' : uid === 'new' ? 'New Specification' : 'Edit Specification'}
        </h1>
        {spec && (
          <Link to={`/spec-lists/${spec.spec_list_uid}/specifications`} style={styles.backLink}>
            ← Back to Specifications
          </Link>
        )}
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
          <>
            <button
              onClick={() => setActiveTab('comments')}
              style={activeTab === 'comments' ? activeTabStyle : tabStyle}
            >
              Comments
            </button>
            <button
              onClick={() => setActiveTab('history')}
              style={activeTab === 'history' ? activeTabStyle : tabStyle}
            >
              Change History
            </button>
          </>
        )}
      </div>

      {activeTab === 'details' && (
        <form onSubmit={handleSave} style={styles.form}>
          <div style={styles.row}>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Spec List UID</label>
              <input
                name="spec_list_uid"
                value={formData.spec_list_uid}
                onChange={handleChange}
                style={inputStyle}
                disabled
              />
            </div>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Version (YYYYMMDD)</label>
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
          </div>

          <div style={styles.row}>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Section Type *</label>
              <select
                name="section_type"
                value={formData.section_type}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              >
                <option value="B">Basic (B)</option>
                <option value="S">Security (S)</option>
                <option value="I">Infrastructure (I)</option>
              </select>
            </div>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Section ID *</label>
              <input
                name="section_id"
                value={formData.section_id}
                onChange={handleChange}
                style={inputStyle}
                required
                disabled={mode === 'view'}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Status *</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              >
                <option value="Done">Done</option>
                <option value="Out of scope">Out of scope</option>
                <option value="New">New</option>
                <option value="Changed">Changed</option>
                <option value="Removed">Removed</option>
              </select>
            </div>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>CIS ID</label>
              <input
                name="cis_id"
                value={formData.cis_id}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Security Heading</label>
            <input
              name="security_heading"
              value={formData.security_heading}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={textareaStyle}
              rows={3}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.row}>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>System Value</label>
              <input
                name="system_value"
                value={formData.system_value}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              />
            </div>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Recommended Value</label>
              <input
                name="recommended_value"
                value={formData.recommended_value}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Security Value</label>
            <input
              name="security_value"
              value={formData.security_value}
              onChange={handleChange}
              style={inputStyle}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Security Rationale</label>
            <textarea
              name="security_rationale"
              value={formData.security_rationale}
              onChange={handleChange}
              style={textareaStyle}
              rows={2}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.row}>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Guideline to Validate</label>
              <input
                name="guideline_to_validate"
                value={formData.guideline_to_validate}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              />
            </div>
            <div style={styles.formGroupHalf}>
              <label style={labelStyle}>Guideline to Configure</label>
              <input
                name="guideline_to_configure"
                value={formData.guideline_to_configure}
                onChange={handleChange}
                style={inputStyle}
                disabled={mode === 'view'}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              style={textareaStyle}
              rows={2}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={labelStyle}>Comment</label>
            <textarea
              name="comment"
              value={formData.comment}
              onChange={handleChange}
              style={textareaStyle}
              rows={2}
              disabled={mode === 'view'}
            />
          </div>

          <div style={styles.checkboxGroup}>
            <input
              name="automatize"
              type="checkbox"
              checked={formData.automatize}
              onChange={handleChange}
              disabled={mode === 'view'}
            />
            <label style={checkboxLabelStyle}>Automatize</label>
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

          {mode === 'view' && spec && (
            <div style={styles.buttonGroup}>
              <Link
                to={`/specifications/${spec.uid}/edit`}
                style={styles.primaryButton}
              >
                Edit
              </Link>
            </div>
          )}
        </form>
      )}

      {activeTab === 'comments' && spec && (
        <CommentsSection specSectionUid={spec.uid} />
      )}

      {activeTab === 'history' && spec && (
        <ChangeHistory entityType="specification" entityUid={spec.uid} />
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
    gap: '16px'
  },
  row: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '100%'
  },
  formGroupHalf: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '48%',
    minWidth: '250px'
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
    width: '100%'
  },
  textarea: {
    padding: '12px',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    width: '100%',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  checkboxLabel: {
    fontSize: '14px'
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

export default SpecificationDetailPage;
