import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./LoginPage.css";

function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, getRedirectPath, loading } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate(getRedirectPath(), { replace: true });
    }
  }, [isAuthenticated, loading, navigate, getRedirectPath]);

  const handleCreateAccount = () => {
    navigate("/signup");
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        // Success! Navigation will be handled by useEffect
        console.log('Login successful');
      } else {
        setError(result.error || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="login-container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          fontSize: '18px'
        }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      {/* Left Section */}
      <div className="login-left">
        <div className="bus-icon">🚌</div>
        <h1>Bus Booking System</h1>
        <p>Travel comfortably and safely with our reliable bus services</p>
        
        <div className="features">
          <div className="feature-item">
            <span className="icon">⚡</span>
            <div>
              <h4>Fast Booking</h4>
              <p>Book your tickets in seconds</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="icon">💰</span>
            <div>
              <h4>Best Prices</h4>
              <p>Affordable fares for all routes</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="icon">🔒</span>
            <div>
              <h4>Safe & Secure</h4>
              <p>Your data and journey are protected</p>
            </div>
          </div>
        </div>

        {/* Login Credentials Info */}
        <div className="credentials-info" style={{ marginTop: '20px', padding: '15px', background: '#f0f0f0', borderRadius: '6px' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#333' }}>Demo Credentials:</h4>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}><strong>Admin:</strong> admin@bus.com / admin123</p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}><strong>Operator:</strong> operator@bus.com / operator123</p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}><strong>Customer:</strong> customer@bus.com / customer123</p>
          <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid #ccc' }} />
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#333' }}><strong>Create accounts with role:</strong></p>
          <p style={{ margin: '2px 0', fontSize: '11px', color: '#666' }}>• /signup?role=admin (Admin account)</p>
          <p style={{ margin: '2px 0', fontSize: '11px', color: '#666' }}>• /signup?role=operator (Operator account)</p>
          <p style={{ margin: '2px 0', fontSize: '11px', color: '#666' }}>• /signup (Customer account)</p>
        </div>
      </div>

      {/* Right Section */}
      <div className="login-right">
        <div className="login-card">
          <div className="avatar">👤</div>
          <h2>Sign in to your account</h2>
          <p>
            Or <button 
              type="button" 
              className="create-account-link" 
              onClick={handleCreateAccount}
              disabled={isLoading}
            >
              create a new account
            </button>
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            {error && (
              <div className="error-message" style={{
                color: '#e74c3c',
                backgroundColor: '#fdf2f2',
                border: '1px solid #e74c3c',
                borderRadius: '4px',
                padding: '10px',
                marginBottom: '15px',
                fontSize: '14px'
              }}>
                {error}
              </div>
            )}

            <div className="input-group">
              <label>Email address</label>
              <input 
                type="email" 
                name="email"
                placeholder="Enter your email" 
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                name="password"
                placeholder="Enter your password" 
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input 
                  type="checkbox" 
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  disabled={isLoading}
                /> Remember me
              </label>
              <a href="#forgot">Forgot your password?</a>
            </div>

            <button type="submit" className="btn" disabled={isLoading}>
              {isLoading ? '🔄 Signing in...' : '🔒 Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;