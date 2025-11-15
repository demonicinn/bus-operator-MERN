import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./BusOperatorDashboard.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function BusOperatorDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [formData, setFormData] = useState({
    busNumber: '',
    busModel: '',
    seatingCapacity: '',
    manufactureYear: '',
    licensePlate: '',
          
    registration_number: '',
    registration_expiry_date: '',
    engine_condition: '',
    gear_condition: '',
    aircon_condition: '',
    interior_condition: '',

    features: {
      ac: false,
      wifi: false,
      gps: false,
      usbCharging: false,
      entertainment: false,
      wheelChairAccess: false
    }
  });
  const [recentBuses, setRecentBuses] = useState([]);
  const [stats, setStats] = useState({
    totalBuses: 0,
    approvedBuses: 0,
    pendingBuses: 0,
    totalRequests: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    loadRecentBuses();
    loadOperatorStats();
  }, []);

  const loadOperatorStats = async () => {
    try {
      setLoadingStats(true);
      console.log('Loading operator statistics...');
      
      // Load all buses for stats
      const allBusesResponse = await api.bus.getMyBuses('', 1, 100);
      const scheduleRequestsResponse = await api.schedule.getMyScheduleRequests('', 1, 100);
      
      if (allBusesResponse.success) {
        const buses = allBusesResponse.data || [];
        setStats({
          totalBuses: buses.length,
          approvedBuses: buses.filter(bus => bus.status === 'approved').length,
          pendingBuses: buses.filter(bus => bus.status === 'pending').length,
          totalRequests: scheduleRequestsResponse.success ? (scheduleRequestsResponse.data || []).length : 0
        });
      }
    } catch (error) {
      console.error('Error loading operator stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadRecentBuses = async () => {
    try {
      setLoadingRecent(true);
      console.log('Loading recent buses...');
      
      const response = await api.bus.getMyBuses('', 1, 2);
      
      if (response.success) {
        setRecentBuses(response.data || []);
      } else {
        console.error('Failed to load recent buses:', response.error);
      }
    } catch (error) {
      console.error('Error loading recent buses:', error);
      setRecentBuses([]);
    } finally {
      setLoadingRecent(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const goToScheduleRequests = () => {
    navigate('/operator/schedule-request');
  };

  const goToMyBuses = () => {
    navigate('/operator/my-buses');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('features.')) {
      const featureName = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        features: {
          ...prev.features,
          [featureName]: checked
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleFeatureChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      features: {
        ...prev.features,
        [name]: checked
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.busNumber || !formData.busModel || !formData.seatingCapacity || 
        !formData.manufactureYear || !formData.licensePlate) {
      setError('Please fill in all required fields');
      return;
    }

    // Validate seating capacity
    const capacity = parseInt(formData.seatingCapacity);
    if (isNaN(capacity) || capacity < 1 || capacity > 100) {
      setError('Seating capacity must be a number between 1 and 100');
      return;
    }

    // Validate manufacture year
    const year = parseInt(formData.manufactureYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1990 || year > currentYear + 1) {
      setError(`Manufacture year must be between 1990 and ${currentYear + 1}`);
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Submitting bus data:', formData);
      
      const busData = {
        ...formData,
        seatingCapacity: parseInt(formData.seatingCapacity),
        manufactureYear: parseInt(formData.manufactureYear)
      };

      const response = await api.bus.createBus(busData);
      console.log('API Response:', response);

      if (response.success) {
        setSuccess('Bus added successfully! It will be available for scheduling once approved by admin.');
        // Clear form
        setFormData({
          busNumber: '',
          busModel: '',
          seatingCapacity: '',
          manufactureYear: '',
          licensePlate: '',
          
          registration_number: '',
          registration_expiry_date: '',
          engine_condition: '',
          gear_condition: '',
          aircon_condition: '',
          interior_condition: '',

          features: {
            ac: false,
            wifi: false,
            gps: false,
            usbCharging: false,
            entertainment: false,
            wheelChairAccess: false
          }
        });
        // Reload recent buses and stats
        loadRecentBuses();
        loadOperatorStats();
      } else {
        setError(response.error || 'Failed to add bus');
      }
    } catch (error) {
      console.error('Error adding bus:', error);
      setError('Failed to add bus. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return '#27ae60';
      case 'declined':
        return '#e74c3c';
      case 'pending':
      default:
        return '#f39c12';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="logo">🚌 Bus Operator Dashboard</div>
        <div className="user-info">
          {/* <span>Welcome, {user?.name || 'Operator'}</span> */}
          <ProfileHeader
            user={user}
            />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Quick Stats Section */}
      <div className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🚌</div>
            <div className="stat-info">
              <div className="stat-number">{loadingStats ? '...' : stats.totalBuses}</div>
              <div className="stat-label">Total Buses</div>
            </div>
          </div>
          <div className="stat-card approved">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <div className="stat-number">{loadingStats ? '...' : stats.approvedBuses}</div>
              <div className="stat-label">Approved</div>
            </div>
          </div>
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <div className="stat-number">{loadingStats ? '...' : stats.pendingBuses}</div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <div className="stat-number">{loadingStats ? '...' : stats.totalRequests}</div>
              <div className="stat-label">Schedule Requests</div>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button className="active-tab">Add Bus</button>
        <button onClick={goToScheduleRequests}>Schedule Requests</button>
        <button onClick={goToMyBuses}>My Buses</button>
        <button onClick={() => navigate('/operator/my-drivers')}>My Drivers</button>
        <button onClick={() => navigate('/operator/trip-audit')}>Trip Audit</button>
      </div>

      <div className="content">
        <div className="add-bus-form">
          <h2>Add New Bus</h2>
          
          {error && (
            <div className="error-message" style={{
              color: '#e74c3c',
              backgroundColor: '#fdf2f2',
              border: '1px solid #e74c3c',
              borderRadius: '4px',
              padding: '10px',
              marginBottom: '15px'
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
              marginBottom: '15px'
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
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
                  placeholder="e.g., 45"
                  min="1"
                  max="100"
                  value={formData.seatingCapacity}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Manufacturing Year *</label>
                <input 
                  type="number" 
                  name="manufactureYear"
                  placeholder="e.g., 2020"
                  min="1990"
                  max="2025"
                  value={formData.manufactureYear}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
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






            <p><strong>Compliance Details</strong></p>
            <div className="form-row">
              <div className="form-group">
                <label>Registration Number *</label>
                <input 
                  type="text" 
                  name="registration_number"
                  placeholder="e.g., DL 1PC 1234"
                  value={formData.registration_number}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Registration Expiry Date *</label>
                <input 
                  type="date" 
                  name="registration_expiry_date"
                  value={formData.registration_expiry_date}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Engine Condition *</label>
                <input 
                  type="text" 
                  name="engine_condition"
                  placeholder="e.g., Good"
                  value={formData.engine_condition}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Gear Condition *</label>
                <input 
                  type="text" 
                  name="gear_condition"
                  placeholder="e.g., Good"
                  value={formData.gear_condition}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Aircon Condition *</label>
                <input 
                  type="text" 
                  name="aircon_condition"
                  placeholder="e.g., Good"
                  value={formData.aircon_condition}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label>Interior Condition *</label>
                <input 
                  type="text" 
                  name="interior_condition"
                  placeholder="e.g., Good"
                  value={formData.interior_condition}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>




            <div className="form-group">
              <label>Features</label>
              <div className="features-checkboxes">
                <label className="feature-checkbox">
                  <input 
                    type="checkbox" 
                    name="ac"
                    checked={formData.features.ac}
                    onChange={handleFeatureChange}
                    disabled={isLoading}
                  />
                  <span>❄️ AC</span>
                </label>
                <label className="feature-checkbox">
                  <input 
                    type="checkbox" 
                    name="wifi"
                    checked={formData.features.wifi}
                    onChange={handleFeatureChange}
                    disabled={isLoading}
                  />
                  <span>📶 WiFi</span>
                </label>
                <label className="feature-checkbox">
                  <input 
                    type="checkbox" 
                    name="gps"
                    checked={formData.features.gps}
                    onChange={handleFeatureChange}
                    disabled={isLoading}
                  />
                  <span>📍 GPS</span>
                </label>
                <label className="feature-checkbox">
                  <input 
                    type="checkbox" 
                    name="usbCharging"
                    checked={formData.features.usbCharging}
                    onChange={handleFeatureChange}
                    disabled={isLoading}
                  />
                  <span>🔌 USB Charging</span>
                </label>
                <label className="feature-checkbox">
                  <input 
                    type="checkbox" 
                    name="entertainment"
                    checked={formData.features.entertainment}
                    onChange={handleFeatureChange}
                    disabled={isLoading}
                  />
                  <span>🎬 Entertainment</span>
                </label>
                <label className="feature-checkbox">
                  <input 
                    type="checkbox" 
                    name="wheelChairAccess"
                    checked={formData.features.wheelChairAccess}
                    onChange={handleFeatureChange}
                    disabled={isLoading}
                  />
                  <span>♿ Wheelchair Access</span>
                </label>
              </div>
            </div>

            <button 
              type="submit" 
              className="add-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Adding Bus...' : 'Add Bus'}
            </button>
          </form>
        </div>

        <div className="recent-buses">
          <h3>Recently Added Buses (Last 2)</h3>
          {loadingRecent ? (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              Loading...
            </div>
          ) : recentBuses.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
              No buses added yet.
            </div>
          ) : (
            recentBuses.map((bus) => (
              <div key={bus._id} className="bus-card" style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '10px',
                backgroundColor: '#fff'
              }}>
                <div className="bus-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{bus.busNumber} - {bus.busModel}</strong>
                    <span 
                      style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: 'white',
                        backgroundColor: getStatusColor(bus.status)
                      }}
                    >
                      {bus.status.toUpperCase()}
                    </span>
                  </div>
                  <p>Capacity: {bus.seatingCapacity} seats | Year: {bus.manufactureYear}</p>
                  <p>License: {bus.licensePlate}</p>
                  <p>Added: {formatDate(bus.createdAt)}</p>
                  <div className="bus-features">
                    {bus.features?.ac && <span className="feature">❄️ AC</span>}
                    {bus.features?.wifi && <span className="feature">📶 WiFi</span>}
                    {bus.features?.gps && <span className="feature">📍 GPS</span>}
                    {bus.features?.usbCharging && <span className="feature">🔌 USB</span>}
                    {bus.features?.entertainment && <span className="feature">🎬 Entertainment</span>}
                    {bus.features?.wheelChairAccess && <span className="feature">♿ Wheelchair</span>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default BusOperatorDashboard;