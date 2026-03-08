import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useTheme } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import SpecListsPage from './pages/SpecListsPage';
import SpecListDetailPage from './pages/SpecListDetailPage';
import SpecificationsPage from './pages/SpecificationsPage';
import SpecificationDetailPage from './pages/SpecificationDetailPage';
import SpecListCopyPage from './pages/SpecListCopyPage';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={styles.center}>Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Main App Component
const App = () => {
  const { isDark, toggleTheme } = useTheme();
  const { logout } = useAuth();

  const headerStyle = {
    ...styles.header,
    backgroundColor: isDark ? '#1a1a1a' : '#FF6600',
    borderBottom: isDark ? 'none' : '1px solid #000000'
  };

  const titleStyle = {
    ...styles.title,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const themeButtonStyle = {
    ...styles.themeButton,
    border: '1px solid ' + (isDark ? '#FFFFFF' : '#000000'),
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const logoutButtonStyle = {
    ...styles.logoutButton,
    border: '1px solid ' + (isDark ? '#FFFFFF' : '#000000'),
    color: isDark ? '#000000' : '#000000',
    ':hover': {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#F5F5F5'
    }
  };

  return (
    <div style={{...styles.app, ...(isDark ? styles.darkApp : {})}}>
      <Router>
          <div style={headerStyle}>
            <div style={styles.headerLeft}>
              <h1 style={titleStyle}>Technical Specification Tracker</h1>
            </div>
            <div style={styles.headerRight}>
              <button onClick={toggleTheme} style={themeButtonStyle}>
                {isDark ? '☀' : '🌙'}
              </button>
              <button onClick={logout} style={logoutButtonStyle}>
                Logout
              </button>
            </div>
          </div>

          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <SpecListsPage />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists" element={
              <ProtectedRoute>
                <SpecListsPage />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists/:uid" element={
              <ProtectedRoute>
                <SpecListDetailPage mode="view" />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists/new" element={
              <ProtectedRoute>
                <SpecListDetailPage mode="create" />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists/:uid/edit" element={
              <ProtectedRoute>
                <SpecListDetailPage mode="edit" />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists/:uid/copy" element={
              <ProtectedRoute>
                <SpecListCopyPage />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists/:uid/specifications" element={
              <ProtectedRoute>
                <SpecificationsPage />
              </ProtectedRoute>
            } />

            <Route path="/spec-lists/:uid/specifications/new" element={
              <ProtectedRoute>
                <SpecificationDetailPage mode="create" />
              </ProtectedRoute>
            } />

            <Route path="/specifications/:uid" element={
              <ProtectedRoute>
                <SpecificationDetailPage mode="view" />
              </ProtectedRoute>
            } />

            <Route path="/specifications/:uid/edit" element={
              <ProtectedRoute>
                <SpecificationDetailPage mode="edit" />
              </ProtectedRoute>
            } />

            {/* Default redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
      </Router>
    </div>
  );
};

const styles = {
  app: {
    minHeight: '100vh',
    backgroundColor: '#FFFFFF',
    transition: 'background-color 0.3s ease',
    color: '#000000'
  },
  darkApp: {
    backgroundColor: '#1a1a1a',
    color: '#FFFFFF'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  title: {
    fontSize: '20px',
    margin: 0,
    fontWeight: 'bold'
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  themeButton: {
    backgroundColor: 'transparent',
    fontSize: '24px',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    color: '#000000',
    padding: '8px 16px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  center: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh'
  }
};

export default App;
