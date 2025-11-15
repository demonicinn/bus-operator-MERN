import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./SignupPage.css";

function SignupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, isAuthenticated, getRedirectPath, loading } = useAuth();
  
  // Get role from URL parameter, default to 'customer'
  const roleFromUrl = searchParams.get('role');
  const userRole = ['admin', 'operator', 'customer'].includes(roleFromUrl) ? roleFromUrl : 'customer';
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: userRole,
    terms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate(getRedirectPath(), { replace: true });
    }
  }, [isAuthenticated, loading, navigate, getRedirectPath]);

  const handleSignIn = () => {
    navigate("/login");
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    // Password validation
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match!");
      return;
    }

    if (!formData.terms) {
      setError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      if (result.success) {
        setSuccess('Account created successfully! Please login to continue.');
        // Clear form
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          role: userRole,
          terms: false
        });
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setError(result.error || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'operator':
        return 'Bus Operator';
      case 'customer':
        return 'Customer';
      default:
        return role;
    }
  };

  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="signup-container">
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
    <div className="signup-container">
      {/* Left Section */}
      <div className="signup-left">
        <div className="bus-icon">🚌</div>
        <h1>Join Our Bus Network</h1>
        <p>Create your account and start your journey with us</p>
        
        <div className="features">
          <div className="feature-item">
            <span className="icon">🎫</span>
            <div>
              <h4>Easy Booking</h4>
              <p>Book tickets in just a few clicks</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="icon">🌍</span>
            <div>
              <h4>Wide Network</h4>
              <p>Travel to multiple destinations</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="icon">🔒</span>
            <div>
              <h4>Secure Platform</h4>
              <p>Your data is safe with us</p>
            </div>
          </div>
        </div>

        <div className="role-info" style={{ marginTop: '20px', padding: '15px', background: '#f0f0f0', borderRadius: '6px' }}>
          <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#333' }}>Account Types:</h4>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}><strong>Customer:</strong> Book tickets and manage bookings</p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}><strong>Bus Operator:</strong> Add buses and create schedules</p>
          <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}><strong>Administrator:</strong> Manage the entire system</p>
        </div>
      </div>

      {/* Right Section */}
      <div className="signup-right">
        <div className="signup-card">
          <div className="avatar">👤</div>
          <h2>Create Account</h2>
          <p>
            Already have an account?{" "}
            <button 
              type="button" 
              className="signin-link" 
              onClick={handleSignIn}
              disabled={isLoading}
            >
              Sign in
            </button>
          </p>

          <form className="signup-form" onSubmit={handleSubmit}>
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

            {success && (
              <div className="success-message" style={{
                color: '#27ae60',
                backgroundColor: '#f0fdf4',
                border: '1px solid #27ae60',
                borderRadius: '4px',
                padding: '10px',
                marginBottom: '15px',
                fontSize: '14px'
              }}>
                {success}
              </div>
            )}

            <div className="input-group">
              <label>Full Name</label>
              <input 
                type="text" 
                name="name"
                placeholder="Enter your full name" 
                value={formData.name}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="input-group">
              <label>Email Address</label>
              <input 
                type="email" 
                name="email"
                placeholder="Enter your email address" 
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="input-group">
              <label>Account Type</label>
              <select 
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              >
                <option value="customer">Customer</option>
                <option value="operator">Bus Operator</option>
                <option value="admin">Administrator</option>
              </select>
              <small style={{ color: '#666', fontSize: '12px' }}>
                Currently creating: <strong>{getRoleDisplayName(formData.role)}</strong> account
              </small>
            </div>

            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                name="password"
                placeholder="Create a password (min 6 characters)" 
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <input 
                type="password" 
                name="confirmPassword"
                placeholder="Confirm your password" 
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>

            <div className="form-options">
              <label className="terms-checkbox">
                <input 
                  type="checkbox" 
                  name="terms"
                  checked={formData.terms}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  required
                />
                I agree to the{" "}
                <a href="#terms" target="_blank" rel="noopener noreferrer">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#privacy" target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </a>
              </label>
            </div>

            <button type="submit" className="btn" disabled={isLoading}>
              {isLoading ? '🔄 Creating Account...' : '✨ Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;