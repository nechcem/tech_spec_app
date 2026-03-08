import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const SpecListsPage = () => {
  const [specLists, setSpecLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    version: '',
    name: '',
    owner: '',
    approver_client: '',
    approver_security: '',
    approver_owner: ''
  });

  const { logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    fetchSpecLists();
  }, [filters]);

  const fetchSpecLists = async () => {
    try {
      // Build params object, only including non-empty filters
      const params = {};
      if (filters.version) {
        params.version = filters.version;
      }
      if (filters.name) {
        params.name = filters.name;
      }
      if (filters.owner) {
        params.owner = filters.owner;
      }
      if (filters.approver_client) {
        params.approver_client = filters.approver_client;
      }
      if (filters.approver_security) {
        params.approver_security = filters.approver_security;
      }
      if (filters.approver_owner) {
        params.approver_owner = filters.approver_owner;
      }

      const response = await apiService.getSpecLists(params);
      setSpecLists(response.data);
    } catch (error) {
      console.error('Error fetching spec lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleView = (uid) => {
    navigate(`/spec-lists/${uid}`);
  };

  const handleEdit = (uid) => {
    navigate(`/spec-lists/${uid}/edit`);
  };

  const handleCopy = (uid) => {
    navigate(`/spec-lists/${uid}/copy`);
  };

  const handleCreate = () => {
    navigate('/spec-lists/new');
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

  const secondaryButtonStyle = {
    ...styles.secondaryButton,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const filtersStyle = {
    ...styles.filters,
    backgroundColor: isDark ? '#2a2a2a' : '#F5F5F5'
  };

  const filterTitleStyle = {
    ...styles.filterTitle,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const filterInputStyle = {
    ...styles.filterInput,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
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
        <h1 style={titleStyle}>Technical Specification Lists</h1>
        <div style={styles.headerActions}>
          <button onClick={handleCreate} style={styles.primaryButton}>
            + New Spec List
          </button>
          <button onClick={logout} style={secondaryButtonStyle}>
            Logout
          </button>
        </div>
      </header>

      <div style={filtersStyle}>
        <h3 style={filterTitleStyle}>Filters</h3>
        <div style={styles.filterGrid}>
          <input
            placeholder="Version (YYYYMMDD)"
            value={filters.version}
            onChange={(e) => handleFilterChange('version', e.target.value)}
            style={filterInputStyle}
          />
          <input
            placeholder="Name"
            value={filters.name}
            onChange={(e) => handleFilterChange('name', e.target.value)}
            style={filterInputStyle}
          />
          <input
            placeholder="Owner"
            value={filters.owner}
            onChange={(e) => handleFilterChange('owner', e.target.value)}
            style={filterInputStyle}
          />
          <input
            placeholder="Approver Client"
            value={filters.approver_client}
            onChange={(e) => handleFilterChange('approver_client', e.target.value)}
            style={filterInputStyle}
          />
          <input
            placeholder="Approver Security"
            value={filters.approver_security}
            onChange={(e) => handleFilterChange('approver_security', e.target.value)}
            style={filterInputStyle}
          />
          <input
            placeholder="Approver Owner"
            value={filters.approver_owner}
            onChange={(e) => handleFilterChange('approver_owner', e.target.value)}
            style={filterInputStyle}
          />
        </div>
      </div>

      {specLists.length === 0 ? (
        <div style={emptyStyle}>No specification lists found</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Version</th>
              <th style={thStyle}>Owner</th>
              <th style={thStyle}>Client Approver</th>
              <th style={thStyle}>Security Approver</th>
              <th style={thStyle}>Specifications</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {specLists.map((spec) => (
              <tr key={spec.uid} style={trStyle}>
                <td style={tdStyle}>{spec.name}</td>
                <td style={tdStyle}>{spec.version}</td>
                <td style={tdStyle}>{spec.approver_owner || '-'}</td>
                <td style={tdStyle}>{spec.approver_client || '-'}</td>
                <td style={tdStyle}>{spec.approver_security || '-'}</td>
                <td style={tdStyle}>{spec.specifications_count || 0}</td>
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
                  {spec.approver_owner && (
                    <button
                      onClick={() => handleCopy(spec.uid)}
                      style={actionButtonStyle}
                    >
                      Copy
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
  headerActions: {
    display: 'flex',
    gap: '12px'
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
  filters: {
    padding: '16px',
    borderRadius: '4px',
    marginBottom: '24px'
  },
  filterTitle: {
    fontSize: '16px',
    margin: '0 0 12px 0'
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '12px'
  },
  filterInput: {
    padding: '8px',
    borderRadius: '4px',
    fontSize: '14px'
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

export default SpecListsPage;
