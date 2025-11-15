import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./SignupPage.css";

function SignupPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, isAuthenticated, getRedirectPath, loading } = useAuth();
  
  // Get role from URL parameter, default to 'customer' if nothing specified
  const roleFromUrl = searchParams.get('role');
  let userRole = 'customer'; // Default to customer (user)
  
  if (roleFromUrl === 'operator') {
    userRole = 'operator';
  } else if (roleFromUrl === 'admin') {
    userRole = 'admin';
  }
  // If no role parameter or invalid role, defaults to 'customer'
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    terms: false,
    role: userRole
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

  // Update role when URL parameter changes
  useEffect(() => {
    setFormData(prev => ({ ...prev, role: userRole }));
  }, [userRole]);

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
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      setError("Please fill in all required fields");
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
      // Create full name for backend
      const name = `${formData.firstName} ${formData.lastName}`.trim();
      
      const registrationData = {
        name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      };

      const result = await register(registrationData);
      
      if (result.success) {
        setSuccess('Account created successfully! You can now login with your credentials.');
        
        // Clear form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
          terms: false,
          role: userRole
        });

        // Redirect to login after a short delay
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
        <div className="logo">
          <img src="/bus-icon.png" alt="bus" />
          <h2>BusPlatform</h2>
        </div>
        <h3>Your Journey Starts Here</h3>

        <div className="features">
          <div className="feature-item">
            <span className="icon">🗺️</span>
            <div>
              <h4>Easy Route Planning</h4>
              <p>Find the best routes across the country</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="icon">⏱️</span>
            <div>
              <h4>Real-time Updates</h4>
              <p>Live tracking and schedule updates</p>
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
      </div>

      {/* Right Section */}
      <div className="signup-right">
        <h2>Create Account</h2>
        <p>Join thousands of travelers booking with us</p>
        
        {/* Role Indicator - only show if not customer */}
        {userRole !== 'customer' && (
          <div style={{ 
            padding: '10px 15px', 
            backgroundColor: userRole === 'admin' ? '#fee2e2' : '#dbeafe',
            border: '1px solid ' + (userRole === 'admin' ? '#fca5a5' : '#93c5fd'),
            borderRadius: '6px', 
            marginBottom: '20px',
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: 'bold',
            color: userRole === 'admin' ? '#991b1b' : '#1e40af'
          }}>
            Creating {userRole === 'admin' ? 'Admin' : 'Bus Operator'} Account
          </div>
        )}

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

        <form className="signup-form" onSubmit={handleSubmit}>
          <div className="input-row">
            <div className="input-group">
              <label>First Name</label>
              <input 
                type="text" 
                name="firstName"
                placeholder="John" 
                value={formData.firstName}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
            <div className="input-group">
              <label>Last Name</label>
              <input 
                type="text" 
                name="lastName"
                placeholder="Doe" 
                value={formData.lastName}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <span className="input-icon">@</span>
              <input 
                type="email" 
                name="email"
                placeholder="john@example.com" 
                value={formData.email}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Phone Number</label>
            <div className="input-with-icon">
              <span className="input-icon">📞</span>
              <input 
                type="tel" 
                name="phone"
                placeholder="+1 (555) 123-4567" 
                value={formData.phone}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-with-icon">
              <span className="input-icon">🔒</span>
              <input 
                type="password" 
                name="password"
                placeholder="••••••••" 
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={isLoading}
                minLength="6"
              />
            </div>
          </div>

          <div className="input-group">
            <label>Confirm Password</label>
            <div className="input-with-icon">
              <span className="input-icon">🔒</span>
              <input 
                type="password" 
                name="confirmPassword"
                placeholder="••••••••" 
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="checkbox">
            <input 
              type="checkbox" 
              name="terms"
              checked={formData.terms}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
            <label>I agree to the <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a></label>
          </div>

          <button 
            type="submit" 
            className="signup-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="signin-link">
          Already have an account? <a href="/login">Sign In</a>
        </div>

        <div className="demo-info" style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          fontSize: '12px',
          color: '#666'
        }}>
          <strong>Quick Account Creation:</strong><br />
          • <a href="/signup?role=customer">Create Customer Account</a><br />
          • <a href="/signup?role=operator">Create Operator Account</a><br />
          • <a href="/signup?role=admin">Create Admin Account</a>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;