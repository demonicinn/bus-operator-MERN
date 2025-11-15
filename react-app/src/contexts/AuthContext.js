import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const token = localStorage.getItem('userToken');
        const userData = localStorage.getItem('userData');
        const isLoggedIn = localStorage.getItem('isLoggedIn');

        if (token && userData && isLoggedIn === 'true') {
          const parsedUser = JSON.parse(userData);
          console.log('👤 User data loaded from localStorage:', parsedUser);
          setUser(parsedUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        clearAuth();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Clear authentication data
  const clearAuth = () => {
    console.log('🧹 Clearing authentication data...');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    setUser(null);
    setIsAuthenticated(false);
    console.log('✅ Authentication data cleared');
  };

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      const response = await api.auth.login({ email, password });
      
      if (response.token) {
        // Store token
        localStorage.setItem('userToken', response.token);
        localStorage.setItem('isLoggedIn', 'true');
        
        // Use user data from response if available, otherwise decode from token
        let userData;
        if (response.user) {
          // Use complete user data from backend response
          userData = {
            id: response.user.id,
            name: response.user.name,
            email: response.user.email,
            role: response.user.role,
            token: response.token,
          };
        } else {
          // Fallback: Decode user info from token payload
          try {
            const base64Url = response.token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            const decodedToken = JSON.parse(jsonPayload);
            
            userData = {
              id: decodedToken.id,
              name: decodedToken.name,
              email,
              role: decodedToken.role,
              token: response.token,
            };
          } catch (decodeError) {
            // Fallback: try to determine role from email for demo purposes
            let role = 'customer';
            if (email.includes('admin')) role = 'admin';
            else if (email.includes('operator')) role = 'operator';
            
            userData = {
              email,
              role,
              token: response.token,
            };
          }
        }
        
        localStorage.setItem('userData', JSON.stringify(userData));
        localStorage.setItem('userRole', userData.role);
        
        console.log('👤 User logged in:', userData);
        
        setUser(userData);
        setIsAuthenticated(true);
        
        return { success: true, user: userData };
      }
      
      throw new Error('No token received');
    } catch (error) {
      clearAuth();
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);
      console.log('🚀 Starting registration with data:', userData);
      
      const response = await api.auth.register(userData);
      console.log('✅ Registration response:', response);
      
      if (response.message) {
        return { success: true, message: response.message };
      }
      
      throw new Error('Registration failed');
    } catch (error) {
      console.error('❌ Registration error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };


  // verify function
  const verifyEmail = async (userData) => {
    try {
      setLoading(true);
      console.log('🚀 Starting verify with data:', userData);
      
      const response = await api.auth.verify(userData);
      console.log('✅ Verification response:', response);
      
      if (response.message) {
        return { success: true, message: response.message };
      }
      
      throw new Error('Verification failed');
    } catch (error) {
      console.error('❌ Verification error:', error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    console.log('🚪 Logout called - clearing authentication data');
    clearAuth();
    console.log('✅ Logout completed');
    return { success: true };
  };

  // Get user role
  const getUserRole = () => {
    return user?.role || localStorage.getItem('userRole') || 'customer';
  };

  // Check if user has specific role
  const hasRole = (role) => {
    const userRole = getUserRole();
    if (Array.isArray(role)) {
      return role.includes(userRole);
    }
    return userRole === role;
  };

  // Check if user is admin
  const isAdmin = () => hasRole('admin');

  // Check if user is operator
  const isOperator = () => hasRole('operator');

  // Check if user is customer
  const isCustomer = () => hasRole('customer');

  // Get appropriate redirect path based on user role
  const getRedirectPath = () => {
    const role = getUserRole();
    switch (role) {
      case 'admin':
        return '/admin/add-bus';
      case 'operator':
        return '/operator/dashboard';
      case 'customer':
      default:
        return '/search-trips';
    }
  };

  // Update user data
  const updateUser = (newUserData) => {
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    localStorage.setItem('userData', JSON.stringify(updatedUser));
    
    if (newUserData.role) {
      localStorage.setItem('userRole', newUserData.role);
    }
  };

  const value = {
    // State
    user,
    loading,
    isAuthenticated,
    
    // Actions
    login,
    register,
    verifyEmail,
    logout,
    updateUser,
    
    // Utilities
    getUserRole,
    hasRole,
    isAdmin,
    isOperator,
    isCustomer,
    getRedirectPath,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;