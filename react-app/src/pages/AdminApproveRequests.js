import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { adminAPI } from "../services/api";
import "./AdminApproveRequests.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function AdminApproveRequests() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [scheduleRequests, setScheduleRequests] = useState([]);
  const [busRequests, setBusRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [processing, setProcessing] = useState({});

  // Load pending requests
  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      console.log('Loading pending requests...');
      
      // Load pending schedule requests
      const scheduleResponse = await adminAPI.getScheduleRequests('pending');
      console.log('Schedule requests response:', scheduleResponse);
      
      if (scheduleResponse.success) {
        setScheduleRequests(scheduleResponse.data);
      } else {
        console.error('Failed to load schedule requests:', scheduleResponse.error);
        setScheduleRequests([]);
      }

      // Load pending bus requests
      const busResponse = await adminAPI.getPendingBuses();
      console.log('Bus requests response:', busResponse);
      
      if (busResponse.success) {
        setBusRequests(busResponse.data);
      } else {
        console.error('Failed to load bus requests:', busResponse.error);
        setBusRequests([]);
      }

    } catch (error) {
      console.error('Error loading requests:', error);
      setError('Failed to load requests');
      setScheduleRequests([]);
      setBusRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('🔐 Admin logout clicked');
    logout();
    console.log('🏃 Redirecting to login...');
    navigate('/login');
  };

  const handleApproveSchedule = async (requestId, price) => {
    try {
      setProcessing(prev => ({ ...prev, [requestId]: 'approving' }));
      setError('');
      setSuccess('');

      console.log('Approving schedule request:', requestId, 'with price:', price);
      
      const response = await adminAPI.updateScheduleStatus(requestId, 'approved', price);
      console.log('Approve schedule response:', response);

      if (response.success) {
        setSuccess('Schedule request approved successfully!');
        // Remove from pending requests
        setScheduleRequests(prev => prev.filter(req => req._id !== requestId));
      } else {
        setError(response.error || 'Failed to approve schedule request');
      }
    } catch (error) {
      console.error('Error approving schedule request:', error);
      setError('Failed to approve schedule request');
    } finally {
      setProcessing(prev => ({ ...prev, [requestId]: null }));
    }
  };

  const handleDeclineSchedule = async (requestId) => {
    try {
      setProcessing(prev => ({ ...prev, [requestId]: 'declining' }));
      setError('');
      setSuccess('');

      console.log('Declining schedule request:', requestId);
      
      const response = await adminAPI.updateScheduleStatus(requestId, 'rejected');
      console.log('Decline schedule response:', response);

      if (response.success) {
        setSuccess('Schedule request declined successfully!');
        // Remove from pending requests
        setScheduleRequests(prev => prev.filter(req => req._id !== requestId));
      } else {
        setError(response.error || 'Failed to decline schedule request');
      }
    } catch (error) {
      console.error('Error declining schedule request:', error);
      setError('Failed to decline schedule request');
    } finally {
      setProcessing(prev => ({ ...prev, [requestId]: null }));
    }
  };

  const handleApproveBus = async (busId) => {
    try {
      setProcessing(prev => ({ ...prev, [busId]: 'approving' }));
      setError('');
      setSuccess('');

      console.log('Approving bus:', busId);
      
      const response = await adminAPI.updateBusStatus(busId, 'approved');
      console.log('Approve bus response:', response);

      if (response.success) {
        setSuccess('Bus approved successfully!');
        // Remove from pending requests
        setBusRequests(prev => prev.filter(bus => bus._id !== busId));
      } else {
        setError(response.error || 'Failed to approve bus');
      }
    } catch (error) {
      console.error('Error approving bus:', error);
      setError('Failed to approve bus');
    } finally {
      setProcessing(prev => ({ ...prev, [busId]: null }));
    }
  };

  const handleDeclineBus = async (busId) => {
    try {
      setProcessing(prev => ({ ...prev, [busId]: 'declining' }));
      setError('');
      setSuccess('');

      console.log('Declining bus:', busId);
      
      const response = await adminAPI.updateBusStatus(busId, 'declined');
      console.log('Decline bus response:', response);

      if (response.success) {
        setSuccess('Bus declined successfully!');
        // Remove from pending requests
        setBusRequests(prev => prev.filter(bus => bus._id !== busId));
      } else {
        setError(response.error || 'Failed to decline bus');
      }
    } catch (error) {
      console.error('Error declining bus:', error);
      setError('Failed to decline bus');
    } finally {
      setProcessing(prev => ({ ...prev, [busId]: null }));
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-container">
          <div className="loading">Loading requests...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="logo">
          🚌 <span>Admin Dashboard</span>
        </div>
        <div className="user-info">
          {/* <span className="welcome-text">Welcome, {user?.name || 'Admin'}</span> */}
          <ProfileHeader
            user={user}
            />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Tabs */}
      <div className="tabs">
        <button onClick={() => navigate('/admin/add-bus')}>Add Bus</button>
        <button className="active-tab">Approve Schedule Requests</button>
        <button onClick={() => navigate('/admin/scheduling')}>Scheduling</button>
      </div>

      {/* Main Container */}
      <div className="main-container">
        <h2>Approve Requests</h2>

        {/* Error/Success Messages */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Schedule Requests Section */}
        {scheduleRequests.length > 0 && (
          <div className="requests-section">
            <h3>Pending Schedule Requests ({scheduleRequests.length})</h3>
            <div className="requests-list">
              {scheduleRequests.map((request) => (
                <div key={request._id} className="request-card">
                  <div className="request-info">
                    <p><strong>Request ID:</strong> {request._id.slice(-8)}</p>
                    <p><strong>Bus:</strong> {request.bus?.busNumber} - {request.bus?.busModel}</p>
                    <p><strong>Operator:</strong> {request.operator?.name}</p>
                    <p><strong>Route:</strong> {request.from} → {request.to}</p>
                    <p><strong>Departure:</strong> {new Date(request.departureTime).toLocaleString()}</p>
                    <p><strong>Arrival:</strong> {new Date(request.arrivalTime).toLocaleString()}</p>
                    <p><strong>Requested:</strong> {new Date(request.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="request-actions">
                    <div className="price-input">
                      <input
                        type="number"
                        placeholder="Set price (₹)"
                        min="1"
                        id={`schedule-price-${request._id}`}
                      />
                    </div>
                    <div className="action-buttons">
                      <button
                        className="approve-btn"
                        onClick={() => {
                          const priceInput = document.getElementById(`schedule-price-${request._id}`);
                          const price = priceInput.value;
                          if (price && price > 0) {
                            handleApproveSchedule(request._id, parseFloat(price));
                          } else {
                            setError('Please enter a valid price');
                          }
                        }}
                        disabled={processing[request._id]}
                      >
                        {processing[request._id] === 'approving' ? 'Approving...' : 'Approve'}
                      </button>
                      <button
                        className="decline-btn"
                        onClick={() => handleDeclineSchedule(request._id)}
                        disabled={processing[request._id]}
                      >
                        {processing[request._id] === 'declining' ? 'Declining...' : 'Decline'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bus Requests Section */}
        {busRequests.length > 0 && (
          <div className="requests-section">
            <h3>Pending Bus Requests ({busRequests.length})</h3>
            <div className="requests-list">
              {busRequests.map((bus) => (
                <div key={bus._id} className="request-card">
                  <div className="request-info">
                    <p><strong>Bus Number:</strong> {bus.busNumber}</p>
                    <p><strong>Model:</strong> {bus.busModel}</p>
                    <p><strong>Capacity:</strong> {bus.seatingCapacity} seats</p>
                    <p><strong>License:</strong> {bus.licensePlate}</p>
                    <p><strong>Year:</strong> {bus.manufactureYear}</p>
                    <p><strong>Owner:</strong> {bus.createdBy?.name}</p>
                    <p><strong>Requested:</strong> {new Date(bus.createdAt).toLocaleDateString()}</p>
                    
                    {bus.features && (
                      <div className="features">
                        <strong>Features:</strong>
                        <div className="feature-tags">
                          {bus.features.ac && <span className="feature-tag">AC</span>}
                          {bus.features.wifi && <span className="feature-tag">WiFi</span>}
                          {bus.features.gps && <span className="feature-tag">GPS</span>}
                          {bus.features.usbCharging && <span className="feature-tag">USB</span>}
                          {bus.features.entertainment && <span className="feature-tag">Entertainment</span>}
                          {bus.features.wheelChairAccess && <span className="feature-tag">Wheelchair</span>}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="request-actions">
                    <div className="action-buttons">
                      <button
                        className="approve-btn"
                        onClick={() => handleApproveBus(bus._id)}
                        disabled={processing[bus._id]}
                      >
                        {processing[bus._id] === 'approving' ? 'Approving...' : 'Approve'}
                      </button>
                      <button
                        className="decline-btn"
                        onClick={() => handleDeclineBus(bus._id)}
                        disabled={processing[bus._id]}
                      >
                        {processing[bus._id] === 'declining' ? 'Declining...' : 'Decline'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Requests Message */}
        {scheduleRequests.length === 0 && busRequests.length === 0 && (
          <div className="no-requests">
            <h3>No Pending Requests</h3>
            <p>All requests have been processed. Check back later for new requests from operators.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminApproveRequests;