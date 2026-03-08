import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';

const ChangeHistory = ({ entityType, entityUid }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isDark } = useTheme();

  useEffect(() => {
    fetchHistory();
  }, [entityType, entityUid]);

  const fetchHistory = async () => {
    try {
      const response = await apiService.getChangeHistory(entityType, entityUid);
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching change history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{
      ...styles.center,
      color: isDark ? '#AAAAAA' : '#666666'
    }}>Loading history...</div>;
  }

  if (history.length === 0) {
    return <div style={{
      ...styles.empty,
      color: isDark ? '#AAAAAA' : '#666666'
    }}>No change history found</div>;
  }

  const containerStyle = {
    ...styles.container,
    backgroundColor: isDark ? '#2a2a2a' : '#F5F5F5'
  };

  const titleStyle = {
    ...styles.title,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const entryStyle = {
    ...styles.entry,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
    border: '1px solid ' + (isDark ? '#333333' : '#CCCCCC')
  };

  const headerStyle = {
    ...styles.header,
    borderBottom: '1px solid ' + (isDark ? '#222222' : '#EEEEEE')
  };

  const changedByStyle = {
    ...styles.changedBy,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const changedAtStyle = {
    ...styles.changedAt,
    color: isDark ? '#AAAAAA' : '#666666'
  };

  const fieldNameStyle = {
    ...styles.fieldName,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>Change History</h3>
      {history.map((entry) => (
        <div key={entry.uid} style={entryStyle}>
          <div style={headerStyle}>
            <span style={changedByStyle}>Changed by: {entry.changed_by}</span>
            <span style={changedAtStyle}>
              {new Date(entry.changed_at).toLocaleString()}
            </span>
          </div>
          <div style={styles.changes}>
            {Object.entries(entry.changes).map(([field, change]) => (
              <div key={field} style={styles.change}>
                <span style={fieldNameStyle}>{field}:</span>
                {change.old !== null && (
                  <span style={styles.oldValue}> {JSON.stringify(change.old)}</span>
                )}
                <span style={styles.arrow}> → </span>
                {change.new !== null && (
                  <span style={styles.newValue}>{JSON.stringify(change.new)}</span>
                )}
                {change.old === null && <span style={styles.addedLabel}> (added)</span>}
                {change.new === null && <span style={styles.removedLabel}> (removed)</span>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  container: {
    padding: '16px',
    borderRadius: '4px'
  },
  title: {
    fontSize: '18px',
    margin: '0 0 16px 0'
  },
  entry: {
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '12px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '8px',
    paddingBottom: '8px'
  },
  changedBy: {
    fontSize: '14px',
    fontWeight: 'bold'
  },
  changedAt: {
    fontSize: '12px'
  },
  changes: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  change: {
    fontSize: '14px',
    padding: '4px 0'
  },
  fieldName: {
    fontWeight: 'bold'
  },
  oldValue: {
    color: '#CC0000',
    textDecoration: 'line-through',
    fontFamily: 'monospace'
  },
  arrow: {
    color: '#666666'
  },
  newValue: {
    color: '#008800',
    fontFamily: 'monospace'
  },
  addedLabel: {
    color: '#008800',
    fontStyle: 'italic'
  },
  removedLabel: {
    color: '#CC0000',
    fontStyle: 'italic'
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '14px'
  },
  center: {
    textAlign: 'center',
    padding: '20px',
    fontSize: '14px'
  }
};

export default ChangeHistory;
