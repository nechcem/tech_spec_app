import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import CSVImportModal from '../components/CSVImportModal';
import { useTheme } from '../contexts/ThemeContext';

const SpecificationsPage = () => {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [specList, setSpecList] = useState(null);
  const [specifications, setSpecifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showImportModal, setShowImportModal] = useState(false);
  const [filters, setFilters] = useState({
    section_type: '',
    status: ''
  });

  useEffect(() => {
    fetchSpecList();
  }, [uid]);

  useEffect(() => {
    fetchSpecifications();
  }, [uid, filters]);

  const fetchSpecList = async () => {
    try {
      const response = await apiService.getSpecList(uid);
      setSpecList(response.data);
    } catch (error) {
      console.error('Error fetching spec list:', error);
    }
  };

  const fetchSpecifications = async () => {
    try {
      // Build params object, only including non-empty filters
      const params = {
        spec_list_uid: uid
      };
      if (filters.section_type) {
        params.section_type = filters.section_type;
      }
      if (filters.status) {
        params.status = filters.status;
      }

      const response = await apiService.getSpecifications(params);
      setSpecifications(response.data);
    } catch (error) {
      console.error('Error fetching specifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleView = (specUid) => {
    navigate(`/specifications/${specUid}`);
  };

  const handleEdit = (specUid) => {
    navigate(`/specifications/${specUid}/edit`);
  };

  const handleCreate = () => {
    navigate(`/spec-lists/${uid}/specifications/new`);
  };

  const handleOpenImport = () => {
    setShowImportModal(true);
  };

  const handleCloseImport = () => {
    setShowImportModal(false);
  };

  const handleImportSuccess = () => {
    // Refresh specifications after import
    fetchSpecifications();
    setShowImportModal(false);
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

  const subtitleStyle = {
    ...styles.subtitle,
    color: isDark ? '#AAAAAA' : '#666666'
  };

  const filtersStyle = {
    ...styles.filters,
    backgroundColor: isDark ? '#2a2a2a' : '#F5F5F5'
  };

  const filterInputStyle = {
    ...styles.filterInput,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const secondaryButtonStyle = {
    ...styles.secondaryButton,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const thStyle = {
    ...styles.th,
    backgroundColor: isDark ? '#FFFFFF' : '#000000',
    color: isDark ? '#000000' : '#FFFFFF'
  };

  const trStyle = {
    ...styles.tr,
    borderBottom: '1px solid ' + (isDark ? '#333333' : '#CCCCCC')
  };

  const tdStyle = {
    ...styles.td,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const actionButtonStyle = {
    ...styles.actionButton,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const emptyStyle = {
    ...styles.empty,
    color: isDark ? '#AAAAAA' : '#666666'
  };

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div>
          <h1 style={titleStyle}>
            {specList?.name} - Specifications
          </h1>
          <p style={subtitleStyle}>Version: {specList?.version}</p>
        </div>
        <Link to="/spec-lists" style={styles.backLink}>
          ← Back to Lists
        </Link>
      </header>

      <div style={filtersStyle}>
        <div style={styles.filterGrid}>
          <select
            value={filters.section_type}
            onChange={(e) => handleFilterChange('section_type', e.target.value)}
            style={filterInputStyle}
          >
            <option value="">All Section Types</option>
            <option value="B">Basic (B)</option>
            <option value="S">Security (S)</option>
            <option value="I">Infrastructure (I)</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            style={filterInputStyle}
          >
            <option value="">All Statuses</option>
            <option value="Done">Done</option>
            <option value="Out of scope">Out of scope</option>
            <option value="New">New</option>
            <option value="Changed">Changed</option>
            <option value="Removed">Removed</option>
          </select>
        </div>

        <div style={styles.actionButtons}>
          <button onClick={handleCreate} style={styles.primaryButton}>
            + New Specification
          </button>
          <button onClick={handleOpenImport} style={secondaryButtonStyle}>
            📥 Import CSV
          </button>
        </div>
      </div>

      {specifications.length === 0 ? (
        <div style={emptyStyle}>No specifications found</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={thStyle}>Section</th>
              <th style={thStyle}>Section ID</th>
              <th style={thStyle}>Heading</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>CIS ID</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {specifications.map((spec) => (
              <tr key={spec.uid} style={trStyle}>
                <td style={tdStyle}>{spec.section_type}</td>
                <td style={tdStyle}>{spec.section_id}</td>
                <td style={tdStyle}>{spec.security_heading || '-'}</td>
                <td style={tdStyle}>
                  <span style={getStatusStyle(spec.status)}>
                    {spec.status}
                  </span>
                </td>
                <td style={tdStyle}>{spec.cis_id || '-'}</td>
                <td style={tdStyle}>
                  <button
                    onClick={() => handleView(spec.uid)}
                    style={actionButtonStyle}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(spec.uid)}
                    style={actionButtonStyle}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showImportModal && specList && (
        <CSVImportModal
          specListUid={uid}
          specListVersion={specList.version}
          onClose={handleCloseImport}
          onImportSuccess={handleImportSuccess}
        />
      )}
    </div>
  );
};

const getStatusStyle = (status) => {
  const colors = {
    'Done': { backgroundColor: '#D4EDDA', color: '#155724' },
    'Out of scope': { backgroundColor: '#F8D7DA', color: '#721C24' },
    'New': { backgroundColor: '#D1ECF1', color: '#0C5460' },
    'Changed': { backgroundColor: '#FFF3CD', color: '#856404' },
    'Removed': { backgroundColor: '#F5F5F5', color: '#6C757D' }
  };
  const style = colors[status] || {};
  return {
    ...style,
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold'
  };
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
  subtitle: {
    fontSize: '16px',
    margin: '8px 0 0 0'
  },
  backLink: {
    color: '#FF6600',
    textDecoration: 'none',
    fontSize: '16px'
  },
  filters: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    borderRadius: '4px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  filterGrid: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  filterInput: {
    padding: '8px',
    borderRadius: '4px',
    fontSize: '14px',
    minWidth: '150px'
  },
  primaryButton: {
    backgroundColor: '#FF6600',
    color: '#FFFFFF',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  secondaryButton: {
    padding: '10px 20px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  actionButtons: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  th: {
    padding: '12px',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: 'bold'
  },
  tr: {
    borderBottom: '1px solid #CCCCCC'
  },
  td: {
    padding: '12px',
    fontSize: '14px'
  },
  actionButton: {
    padding: '6px 12px',
    borderRadius: '4px',
    fontSize: '12px',
    cursor: 'pointer',
    marginRight: '4px'
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px'
  },
  center: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    fontSize: '18px'
  }
};

export default SpecificationsPage;
