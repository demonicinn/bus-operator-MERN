import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./AdminApproveRequests.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function AdminApproveRequests() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [pendingBuses, setPendingBuses] = useState([]);
  const [scheduleRequests, setScheduleRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('buses'); // 'buses' or 'schedules'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (activeTab === 'buses') {
        // Load pending buses
        const response = await api.bus.getMyBuses('pending');
        if (response.success) {
          setPendingBuses(response.data);
        } else {
          setError('Failed to load pending buses');
        }
      } else {
        // Load schedule requests
        const response = await api.schedule.getAllScheduleRequests();
        if (response.success) {
          setScheduleRequests(response.data);
        } else {
          setError('Failed to load schedule requests');
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBusApproval = async (busId, status) => {
    try {
      setProcessing(prev => ({ ...prev, [busId]: true }));
      
      const response = await api.bus.updateBusStatus(busId, status);
      if (response.success) {
        // Remove from pending list
        setPendingBuses(prev => prev.filter(bus => bus._id !== busId));
        
        // Show success message
        alert(`Bus ${status} successfully!`);
      } else {
        alert('Failed to update bus status: ' + response.error);
      }
    } catch (error) {
      console.error('Error updating bus status:', error);
      alert('Failed to update bus status. Please try again.');
    } finally {
      setProcessing(prev => ({ ...prev, [busId]: false }));
    }
  };

  const handleScheduleApproval = async (scheduleId, price) => {
    try {
      setProcessing(prev => ({ ...prev, [scheduleId]: true }));
      
      const response = await api.schedule.approveScheduleRequest(scheduleId, price);
      if (response.success) {
        // Remove from requests list
        setScheduleRequests(prev => prev.filter(req => req._id !== scheduleId));
        alert('Schedule request approved successfully!');
      } else {
        alert('Failed to approve schedule: ' + response.error);
      }
    } catch (error) {
      console.error('Error approving schedule:', error);
      alert('Failed to approve schedule. Please try again.');
    } finally {
      setProcessing(prev => ({ ...prev, [scheduleId]: false }));
    }
  };

  const handleScheduleRejection = async (scheduleId, reason) => {
    try {
      setProcessing(prev => ({ ...prev, [scheduleId]: true }));
      
      const response = await api.schedule.rejectScheduleRequest(scheduleId, reason);
      if (response.success) {
        // Remove from requests list
        setScheduleRequests(prev => prev.filter(req => req._id !== scheduleId));
        alert('Schedule request rejected successfully!');
      } else {
        alert('Failed to reject schedule: ' + response.error);
      }
    } catch (error) {
      console.error('Error rejecting schedule:', error);
      alert('Failed to reject schedule. Please try again.');
    } finally {
      setProcessing(prev => ({ ...prev, [scheduleId]: false }));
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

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
        <button 
          className={activeTab === 'buses' ? 'active-tab' : ''}
          onClick={() => setActiveTab('buses')}
        >
          Approve Buses
        </button>
        <button 
          className={activeTab === 'schedules' ? 'active-tab' : ''}
          onClick={() => setActiveTab('schedules')}
        >
          Approve Schedules
        </button>
        <button onClick={() => navigate('/admin/scheduling')}>Scheduling</button>
      </div>

      <div className="requests-container">
        <h2>
          {activeTab === 'buses' ? 'Pending Bus Approvals' : 'Pending Schedule Requests'}
        </h2>

        {error && (
          <div className="error-message" style={{
            color: '#e74c3c',
            backgroundColor: '#fdf2f2',
            border: '1px solid #e74c3c',
            borderRadius: '4px',
            padding: '15px',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '200px',
            fontSize: '18px'
          }}>
            Loading...
          </div>
        ) : activeTab === 'buses' ? (
          // Bus Approvals Tab
          pendingBuses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <h3>No pending bus approvals</h3>
              <p>All buses have been reviewed.</p>
            </div>
          ) : (
            <div className="requests-list">
              {pendingBuses.map((bus) => (
                <div key={bus._id} className="request-card" style={{
                  border: '1px solid #ddd',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '16px',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <div className="request-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#333' }}>
                        {bus.busNumber} - {bus.busModel}
                      </h3>
                      <p style={{ margin: '4px 0', color: '#666' }}>
                        Submitted by: {bus.createdBy?.name || bus.createdBy?.email || 'Unknown'}
                      </p>
                    </div>
                    <span style={{
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: 'white',
                      backgroundColor: '#f39c12'
                    }}>
                      ⏳ PENDING
                    </span>
                  </div>

                  <div className="bus-details" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                    marginBottom: '16px'
                  }}>
                    <div><strong>License Plate:</strong> {bus.licensePlate}</div>
                    <div><strong>Capacity:</strong> {bus.seatingCapacity} seats</div>
                    <div><strong>Year:</strong> {bus.manufactureYear}</div>
                    <div><strong>Submitted:</strong> {formatDate(bus.createdAt)}</div>
                  </div>

                  <div className="bus-features" style={{ marginBottom: '20px' }}>
                    <strong style={{ display: 'block', marginBottom: '8px' }}>Features:</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {bus.features?.ac && <span className="feature">❄️ AC</span>}
                      {bus.features?.wifi && <span className="feature">📶 WiFi</span>}
                      {bus.features?.gps && <span className="feature">📍 GPS</span>}
                      {bus.features?.usbCharging && <span className="feature">🔌 USB</span>}
                      {bus.features?.entertainment && <span className="feature">🎬 Entertainment</span>}
                      {bus.features?.wheelChairAccess && <span className="feature">♿ Wheelchair</span>}
                    </div>
                  </div>

                  <div className="approval-actions" style={{
                    display: 'flex',
                    gap: '12px',
                    borderTop: '1px solid #eee',
                    paddingTop: '16px'
                  }}>
                    <button 
                      onClick={() => handleBusApproval(bus._id, 'approved')}
                      disabled={processing[bus._id]}
                      style={{
                        background: '#27ae60',
                        color: 'white',
                        border: 'none',
                        padding: '12px 24px',
                        borderRadius: '6px',
                        cursor: processing[bus._id] ? 'not-allowed' : 'pointer',
                        opacity: processing[bus._id] ? 0.6 : 1
                      }}
                    >
                      {processing[bus._id] ? 'Processing...' : '✅ Approve'}
                    </button>
                    <button 
                      onClick={() => handleBusApproval(bus._id, 'declined')}
                      disabled={processing[bus._id]}
                      style={{
                        background: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        padding: '12px 24px',
                        borderRadius: '6px',
                        cursor: processing[bus._id] ? 'not-allowed' : 'pointer',
                        opacity: processing[bus._id] ? 0.6 : 1
                      }}
                    >
                      {processing[bus._id] ? 'Processing...' : '❌ Decline'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          // Schedule Requests Tab
          scheduleRequests.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
              <h3>No pending schedule requests</h3>
              <p>All schedule requests have been reviewed.</p>
            </div>
          ) : (
            <div className="requests-list">
              {scheduleRequests.map((request) => (
                <div key={request._id} className="request-card" style={{
                  border: '1px solid #ddd',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '16px',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <div className="request-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#333' }}>
                        {request.from} → {request.to}
                      </h3>
                      <p style={{ margin: '4px 0', color: '#666' }}>
                        Operator: {request.operator?.name || request.operator?.email || 'Unknown'}
                      </p>
                    </div>
                    <span style={{
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: 'white',
                      backgroundColor: request.status === 'pending' ? '#f39c12' : 
                                      request.status === 'approved' ? '#27ae60' : '#e74c3c'
                    }}>
                      {request.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="schedule-details" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                    marginBottom: '16px'
                  }}>
                    <div><strong>Bus:</strong> {request.bus?.busNumber} - {request.bus?.busModel}</div>
                    <div><strong>Departure:</strong> {formatDateTime(request.departureTime)}</div>
                    <div><strong>Arrival:</strong> {formatDateTime(request.arrivalTime)}</div>
                    <div><strong>Submitted:</strong> {formatDate(request.createdAt)}</div>
                  </div>

                  {request.status === 'pending' && (
                    <div className="approval-actions" style={{
                      display: 'flex',
                      gap: '12px',
                      borderTop: '1px solid #eee',
                      paddingTop: '16px',
                      alignItems: 'center'
                    }}>
                      <input 
                        type="number"
                        placeholder="Price (SDG)"
                        min="1"
                        step="1"
                        style={{
                          padding: '8px 12px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          width: '120px'
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const price = parseInt(e.target.value);
                            if (price && price > 0) {
                              handleScheduleApproval(request._id, price);
                            } else {
                              alert('Please enter a valid price');
                            }
                          }
                        }}
                      />
                      <button 
                        onClick={(e) => {
                          const priceInput = e.target.parentElement.querySelector('input');
                          const price = parseInt(priceInput.value);
                          if (price && price > 0) {
                            handleScheduleApproval(request._id, price);
                          } else {
                            alert('Please enter a valid price');
                          }
                        }}
                        disabled={processing[request._id]}
                        style={{
                          background: '#27ae60',
                          color: 'white',
                          border: 'none',
                          padding: '12px 24px',
                          borderRadius: '6px',
                          cursor: processing[request._id] ? 'not-allowed' : 'pointer',
                          opacity: processing[request._id] ? 0.6 : 1
                        }}
                      >
                        {processing[request._id] ? 'Processing...' : '✅ Approve'}
                      </button>
                      <button 
                        onClick={() => {
                          const reason = prompt('Reason for rejection:');
                          if (reason) {
                            handleScheduleRejection(request._id, reason);
                          }
                        }}
                        disabled={processing[request._id]}
                        style={{
                          background: '#e74c3c',
                          color: 'white',
                          border: 'none',
                          padding: '12px 24px',
                          borderRadius: '6px',
                          cursor: processing[request._id] ? 'not-allowed' : 'pointer',
                          opacity: processing[request._id] ? 0.6 : 1
                        }}
                      >
                        {processing[request._id] ? 'Processing...' : '❌ Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default AdminApproveRequests;