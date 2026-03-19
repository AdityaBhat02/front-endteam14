import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, requiredRole = null, fallbackPath = '/login' }) => {
  const { isAuthenticated, isLoading, hasRole } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{
          fontSize: '3em',
          animation: 'spin 1s linear infinite'
        }}>⚡</div>
        <p>Loading...</p>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={fallbackPath} replace />;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #f0f2f5 100%)',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{ fontSize: '4em' }}>🚫</div>
        <h1>Access Denied</h1>
        <p>You don't have permission to access this page.</p>
        <p style={{ fontSize: '0.9em', color: '#666' }}>
          Required role: <strong>{Array.isArray(requiredRole) ? requiredRole.join(', ') : requiredRole}</strong>
        </p>
        <a href="/" style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '8px'
        }}>
          Go to Home
        </a>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
