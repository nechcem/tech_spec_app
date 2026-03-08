import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

const CSVImportModal = ({ specListUid, specListVersion, onClose, onImportSuccess }) => {
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [preview, setPreview] = useState([]);
  const [error, setError] = useState('');
  const [results, setResults] = useState({ success: 0, failed: 0 });
  const { isDark } = useTheme();

  const parseCSV = (csvText) => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const row = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx] ? values[idx].trim() : '';
      });
      if (Object.keys(row).length > 0) {
        data.push(row);
      }
    }

    return data;
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        const data = parseCSV(text);
        setPreview(data.slice(0, 5));
        setFile(selectedFile);
        setError('');
      };
      reader.readAsText(selectedFile);
    } else if (selectedFile) {
      setError('Please select a CSV file');
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setImporting(true);
    setError('');

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target.result;
      const data = parseCSV(text);
      let successCount = 0;
      let failedCount = 0;

      for (const row of data) {
        try {
          const specData = {
            spec_list_uid: specListUid,
            section_type: row['Section Type'] || row['section_type'] || 'B',
            section_id: row['Section ID'] || row['section_id'] || '',
            security_heading: row['Security Heading'] || row['security_heading'] || '',
            system_value: row['System Value'] || row['system_value'] || '',
            description: row['Description'] || row['description'] || '',
            recommended_value: row['Recommended Value'] || row['recommended_value'] || '',
            security_rationale: row['Security Rationale'] || row['security_rationale'] || '',
            guideline_to_validate: row['Guideline to Validate'] || row['guideline_to_validate'] || '',
            guideline_to_configure: row['Guideline to Configure'] || row['guideline_to_configure'] || '',
            security_value: row['Security Value'] || row['security_value'] || '',
            notes: row['Notes'] || row['notes'] || '',
            automatize: row['Automatize'] === 'true' || row['Automatize'] === 'TRUE' || false,
            cis_id: row['CIS ID'] || row['cis_id'] || '',
            version: specListVersion,
            status: row['Status'] || row['status'] || 'New',
            comment: row['Comment'] || row['comment'] || ''
          };

          const response = await fetch('/api/specifications', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + localStorage.getItem('tech_spec_jwt_token')
            },
            body: JSON.stringify(specData)
          });

          if (response.ok) {
            successCount++;
          } else {
            failedCount++;
          }
        } catch (err) {
          failedCount++;
        }
      }

      setResults({ success: successCount, failed: failedCount });
      setImporting(false);

      if (successCount > 0 && onImportSuccess) {
        onImportSuccess();
      }
    };
    reader.readAsText(file);
  };

  const modalStyle = {
    ...styles.modal,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF'
  };

  const titleStyle = {
    ...styles.title,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const closeButtonStyle = {
    ...styles.closeButton,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const sectionStyle = {
    ...styles.section,
    backgroundColor: isDark ? '#1a1a1a' : '#F5F5F5'
  };

  const textStyle = {
    ...styles.text,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const headingStyle = {
    ...styles.heading,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const thStyle = {
    ...styles.th,
    backgroundColor: isDark ? '#FFFFFF' : '#000000',
    color: isDark ? '#000000' : '#FFFFFF'
  };

  const tdStyle = {
    ...styles.td,
    color: isDark ? '#FFFFFF' : '#000000',
    borderBottom: '1px solid ' + (isDark ? '#333333' : '#E0E0E0')
  };

  const secondaryButtonStyle = {
    ...styles.secondaryButton,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  return (
    <div style={styles.overlay}>
      <div style={modalStyle}>
        <div style={styles.header}>
          <h2 style={titleStyle}>Import from CSV</h2>
          <button onClick={onClose} style={closeButtonStyle}>x</button>
        </div>

        <div style={styles.content}>
          <div style={sectionStyle}>
            <p style={textStyle}>Required columns: Section Type, Section ID</p>
            <p style={textStyle}>Optional columns: Security Heading, System Value, Description, Recommended Value, Security Rationale, Guideline to Validate, Guideline to Configure, Security Value, Notes, Automatize, CIS ID, Status, Comment</p>
          </div>

          <div style={sectionStyle}>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              style={styles.fileInput}
              disabled={importing}
            />
          </div>

          {preview.length > 0 && (
            <div style={sectionStyle}>
              <h3 style={headingStyle}>Preview (first 5 rows)</h3>
              <div style={styles.tableContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {Object.keys(preview[0]).map((col, i) => (
                        <th key={i} style={thStyle}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i}>
                        {Object.values(row).map((cell, j) => (
                          <td key={j} style={tdStyle}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {error && <div style={styles.error}>{error}</div>}

          <div style={sectionStyle}>
            <h3 style={headingStyle}>Results</h3>
            <div style={styles.result}>
              <div style={textStyle}>Success: {results.success}</div>
              <div style={textStyle}>Failed: {results.failed}</div>
            </div>
          </div>

          <div style={styles.footer}>
            <button
              onClick={handleImport}
              disabled={!file || importing}
              style={!file || importing ? styles.buttonDisabled : styles.primaryButton}
            >
              {importing ? 'Importing...' : 'Import'}
            </button>
            <button onClick={onClose} style={secondaryButtonStyle}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
  },
  modal: {
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    maxWidth: '700px',
    width: '85%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '1px solid #000000'
  },
  title: {
    fontSize: '20px',
    margin: 0
  },
  closeButton: {
    backgroundColor: 'none',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    padding: '0'
  },
  content: {
    padding: '20px',
    overflowY: 'auto'
  },
  section: {
    marginBottom: '20px',
    padding: '15px',
    borderRadius: '4px'
  },
  heading: {
    fontSize: '16px',
    margin: '0 0 12px 0'
  },
  text: {
    fontSize: '14px',
    margin: '6px 0'
  },
  fileInput: {
    width: '100%',
    padding: '8px',
    borderRadius: '4px'
  },
  tableContainer: {
    overflowX: 'auto',
    border: '1px solid #000000',
    maxHeight: '300px'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px'
  },
  th: {
    padding: '8px',
    textAlign: 'left',
    whiteSpace: 'nowrap'
  },
  td: {
    padding: '8px',
    fontSize: '13px'
  },
  error: {
    backgroundColor: '#FFE6E6',
    color: '#CC0000',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '16px'
  },
  result: {
    marginBottom: '12px'
  },
  footer: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    padding: '20px',
    borderTop: '1px solid #000000'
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
  }
};

export default CSVImportModal;
