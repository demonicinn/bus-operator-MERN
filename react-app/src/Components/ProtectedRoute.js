import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, loading, getUserRole } = useAuth();
  
  // Show loading while checking authentication
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Loading...
      </div>
    );
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Check role requirement
  if (requiredRole) {
    const userRole = getUserRole();
    
    if (userRole !== requiredRole) {
      // Redirect to appropriate dashboard based on user's actual role
      switch (userRole) {
        case 'admin':
          return <Navigate to="/admin/add-bus" replace />;
        case 'operator':
          return <Navigate to="/operator/dashboard" replace />;
        case 'customer':
        default:
          return <Navigate to="/search-trips" replace />;
      }
    }
  }
  
  return children;
};

export default ProtectedRoute;