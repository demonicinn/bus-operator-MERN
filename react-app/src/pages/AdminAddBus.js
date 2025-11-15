import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./AdminAddBus.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function AdminAddBus() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const [formData, setFormData] = useState({
    busNumber: '',
    busModel: '',
    seatingCapacity: '',
    manufactureYear: '',
    licensePlate: '',
    features: {
      ac: false,
      wifi: false,
      gps: false,
      usbCharging: false,
      entertainment: false,
      wheelChairAccess: false
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Available features for selection (matching backend model)
  const availableFeatures = [
    { key: 'ac', label: 'AC (Air Conditioning)' },
    { key: 'wifi', label: 'WiFi' },
    { key: 'gps', label: 'GPS Tracking' },
    { key: 'usbCharging', label: 'USB Charging Ports' },
    { key: 'entertainment', label: 'Entertainment System' },
    { key: 'wheelChairAccess', label: 'Wheelchair Accessible' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFeatureToggle = (featureKey) => {
    setFormData(prev => ({
      ...prev,
      features: {
        ...prev.features,
        [featureKey]: !prev.features[featureKey]
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const busData = {
        ...formData,
        seatingCapacity: parseInt(formData.seatingCapacity),
        manufactureYear: parseInt(formData.manufactureYear)
      };

      console.log('🚌 Submitting bus data:', busData);
      
      const response = await api.bus.createBus(busData);
      console.log('✅ Bus created successfully:', response);
      
      setSuccess('Bus added successfully!');
      
      // Reset form
      setFormData({
        busNumber: '',
        busModel: '',
        seatingCapacity: '',
        manufactureYear: '',
        licensePlate: '',
        features: {
          ac: false,
          wifi: false,
          gps: false,
          usbCharging: false,
          entertainment: false,
          wheelChairAccess: false
        }
      });
      
    } catch (error) {
      console.error('❌ Error creating bus:', error);
      setError(error.message || 'Failed to add bus. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('🔐 Admin logout clicked');
    logout();
    console.log('🏃 Redirecting to login...');
    navigate('/login');
  };
  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo">
          🚌 <span>Admin Dashboard</span>
        </div>
        <div className="user-info">
          {/* <span className="welcome-text">Welcome, Admin</span> */}
          <ProfileHeader
            user={user}
            />

          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Tabs */}
      <div className="tabs">
        <button className="active-tab">Add Bus</button>
        <button onClick={() => navigate('/admin/approve-requests')}>Approve Schedule Requests</button>
        <button onClick={() => navigate('/admin/scheduling')}>Scheduling</button>
      </div>

      {/* Main Form Container */}
      <div className="form-container">
        <h2>Add New Bus</h2>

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

        <form className="bus-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Bus Number *</label>
              <input 
                type="text" 
                name="busNumber"
                placeholder="e.g., BUS001" 
                value={formData.busNumber}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
            <div className="form-group">
              <label>Bus Model *</label>
              <input 
                type="text" 
                name="busModel"
                placeholder="e.g., Mercedes Benz O500" 
                value={formData.busModel}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Seating Capacity *</label>
              <input 
                type="number" 
                name="seatingCapacity"
                placeholder="e.g., 50" 
                value={formData.seatingCapacity}
                onChange={handleInputChange}
                required
                min="1"
                max="100"
                disabled={isLoading}
              />
            </div>
            <div className="form-group">
              <label>Manufacturing Year *</label>
              <input 
                type="number" 
                name="manufactureYear"
                placeholder="e.g., 2020" 
                value={formData.manufactureYear}
                onChange={handleInputChange}
                required
                min="1990"
                max={new Date().getFullYear()}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group full-width">
              <label>License Plate *</label>
              <input 
                type="text" 
                name="licensePlate"
                placeholder="e.g., ABC-123" 
                value={formData.licensePlate}
                onChange={handleInputChange}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Features Selection */}
          <div className="features">
            <label>Bus Features (Select multiple)</label>
            <div className="features-grid">
              {availableFeatures.map((feature) => (
                <div key={feature.key} className="feature-item">
                  <input
                    type="checkbox"
                    id={feature.key}
                    checked={formData.features[feature.key]}
                    onChange={() => handleFeatureToggle(feature.key)}
                    disabled={isLoading}
                  />
                  <label htmlFor={feature.key} className="feature-label">
                    {feature.label}
                  </label>
                </div>
              ))}
            </div>
            <div className="selected-features">
              <strong>Selected Features ({Object.values(formData.features).filter(Boolean).length}):</strong>
              {Object.values(formData.features).filter(Boolean).length > 0 ? (
                <div className="selected-list">
                  {availableFeatures
                    .filter(feature => formData.features[feature.key])
                    .map((feature, index, array) => (
                      <span key={feature.key} className="selected-feature-tag">
                        {feature.label}
                        {index < array.length - 1 && ', '}
                      </span>
                    ))}
                </div>
              ) : (
                <span className="no-features">No features selected</span>
              )}
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Adding Bus...' : 'Add Bus'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminAddBus;