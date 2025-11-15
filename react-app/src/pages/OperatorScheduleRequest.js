import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./OperatorScheduleRequest.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function ScheduleRequest() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [formData, setFormData] = useState({
    bus: '',
    driver: '',
    from: '',
    to: '',
    departureTime: '',
    arrivalTime: ''
  });
  const [myBuses, setMyBuses] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingBuses, setLoadingBuses] = useState(true);

  useEffect(() => {
    loadMyBuses();
    loadMyRequests();
    loadDrivers();
  }, []);

  const loadMyBuses = async () => {
    try {
      setLoadingBuses(true);
      const response = await api.bus.getMyBuses('approved');
      if (response.success) {
        setMyBuses(response.data);
      } else {
        setError('Failed to load your buses');
      }
    } catch (error) {
      console.error('Error loading buses:', error);
      setError('Failed to load your buses');
    } finally {
      setLoadingBuses(false);
    }
  };

  const loadMyRequests = async () => {
    try {
      const response = await api.schedule.getMyScheduleRequests();
      if (response.success) {
        setMyRequests(response.data);
      }
    } catch (error) {
      console.error('Error loading schedule requests:', error);
    }
  };


  const loadDrivers = async () => {
    try {
      setIsLoading(true);
      const response = await api.driver.getMyAllDrivers();
      
      if (response.success) {
        setDrivers(response.data || []);
      } else {
        console.error('Failed to load drivers:', response.error);
      }
    } catch (error) {
      console.error('Error loading drivers:', error);
      setDrivers([]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.bus || !formData.driver || !formData.from || !formData.to || !formData.departureTime || !formData.arrivalTime) {
      setError('Please fill in all fields');
      return;
    }

    // Check if departure time is before arrival time
    const departure = new Date(formData.departureTime);
    const arrival = new Date(formData.arrivalTime);
    
    if (departure >= arrival) {
      setError('Arrival time must be after departure time');
      return;
    }

    // Check if departure time is in the future
    const now = new Date();
    if (departure <= now) {
      setError('Departure time must be in the future');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.schedule.createScheduleRequest({
        bus: formData.bus,
        driver: formData.driver,
        from: formData.from,
        to: formData.to,
        departureTime: formData.departureTime,
        arrivalTime: formData.arrivalTime
      });

      if (response.success) {
        setSuccess('Schedule request submitted successfully! Waiting for admin approval.');
        // Clear form
        setFormData({
          bus: '',
          driver: '',
          from: '',
          to: '',
          departureTime: '',
          arrivalTime: ''
        });
        // Reload requests
        loadMyRequests();
      } else {
        setError(response.error || 'Failed to submit schedule request');
      }
    } catch (error) {
      console.error('Error submitting schedule request:', error);
      setError('Failed to submit schedule request. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return '#27ae60';
      case 'rejected':
        return '#e74c3c';
      case 'pending':
      default:
        return '#f39c12';
    }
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

      <div className="tabs">
        <button onClick={() => navigate('/operator/dashboard')}>Add Bus</button>
        <button className="active-tab">Schedule Requests</button>
        <button onClick={() => navigate('/operator/my-buses')}>My Buses</button>
        <button onClick={() => navigate('/operator/my-drivers')}>My Drivers</button>
        <button onClick={() => navigate('/operator/trip-audit')}>Trip Audit</button>
      </div>

      <div className="schedule-container">
        <div className="schedule-form-section">
          <h2>Create Schedule Request</h2>
          
          {loadingBuses ? (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              Loading your approved buses...
            </div>
          ) : myBuses.length === 0 ? (
            <div className="no-buses-message" style={{
              padding: '20px',
              backgroundColor: '#fff3cd',
              border: '1px solid #ffeaa7',
              borderRadius: '8px',
              marginBottom: '20px',
              color: '#856404'
            }}>
              <h4>No Approved Buses Found</h4>
              <p>You need to have at least one approved bus before creating schedule requests.</p>
              <button 
                onClick={() => navigate('/operator/dashboard')}
                style={{
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Add New Bus
              </button>
            </div>
          ) : (
            <form className="schedule-form" onSubmit={handleSubmit}>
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

              <div className="form-row">
                <div className="form-group">
                  <label>Select Bus</label>
                  <select 
                    name="bus"
                    value={formData.bus}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  >
                    <option value="">Choose a bus</option>
                    {myBuses.map((bus) => (
                      <option key={bus._id} value={bus._id}>
                        {bus.busNumber} - {bus.busModel} ({bus.seatingCapacity} seats)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Select Driver</label>
                  <select 
                    name="driver"
                    value={formData.driver}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  >
                    <option value="">Select Driver</option>
                      {drivers.map(driver => (
                        <option key={driver._id} value={driver._id}>
                          {driver.name} - {driver.contact_number}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Departure Time</label>
                  <input 
                    type="datetime-local" 
                    name="departureTime"
                    value={formData.departureTime}
                    onChange={handleInputChange}
                    min={new Date().toISOString().slice(0, 16)}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>From</label>
                  <input 
                    type="text" 
                    name="from"
                    placeholder="e.g., Khartoum" 
                    value={formData.from}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="form-group">
                  <label>To</label>
                  <input 
                    type="text" 
                    name="to"
                    placeholder="e.g., Dongola" 
                    value={formData.to}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Arrival Time</label>
                <input 
                  type="datetime-local" 
                  name="arrivalTime"
                  value={formData.arrivalTime}
                  onChange={handleInputChange}
                  min={formData.departureTime || new Date().toISOString().slice(0, 16)}
                  required
                  disabled={isLoading}
                />
              </div>

              <button 
                type="submit" 
                className="submit-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          )}
        </div>

        {/* My Schedule Requests */}
        <div className="schedule-requests-section">
          <h2>My Schedule Requests</h2>
          {myRequests.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
              No schedule requests found.
            </div>
          ) : (
            <div className="requests-list">
              {myRequests.map((request) => (
                <div key={request._id} className="request-card" style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '15px',
                  marginBottom: '10px',
                  backgroundColor: '#fff'
                }}>
                  <div className="request-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '10px'
                  }}>
                    <h4 style={{ margin: 0 }}>
                      {request.from} → {request.to}
                    </h4>
                    <span 
                      className="status-badge"
                      style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: 'white',
                        backgroundColor: getStatusColor(request.status)
                      }}
                    >
                      {request.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="request-details">
                    <p><strong>Bus:</strong> {request.bus?.busNumber} - {request.bus?.busModel}</p>
                    <p><strong>Driver:</strong> {request.driver?.name} - {request.driver?.contact_number}</p>
                    <p><strong>Departure:</strong> {formatDateTime(request.departureTime)}</p>
                    <p><strong>Arrival:</strong> {formatDateTime(request.arrivalTime)}</p>
                    <p><strong>Submitted:</strong> {formatDateTime(request.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScheduleRequest;