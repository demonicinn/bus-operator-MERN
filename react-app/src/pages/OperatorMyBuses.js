import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./OperatorMyBuses.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function MyBuses() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    loadBuses();
  }, [statusFilter, currentPage]);

  const loadBuses = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.bus.getMyBuses(statusFilter, currentPage, 10);
      
      if (response.success) {
        setBuses(response.data);
        setPagination(response.pagination);
      } else {
        setError('Failed to load buses');
      }
    } catch (error) {
      console.error('Error loading buses:', error);
      setError('Failed to load buses. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleDeleteBus = async (busId) => {
    if (!window.confirm('Are you sure you want to delete this bus?')) {
      return;
    }

    try {
      const response = await api.bus.deleteBus(busId);
      if (response.success) {
        // Reload buses
        loadBuses();
      } else {
        alert('Failed to delete bus: ' + response.error);
      }
    } catch (error) {
      console.error('Error deleting bus:', error);
      alert('Failed to delete bus. Please try again.');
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return '✅';
      case 'declined':
        return '❌';
      case 'pending':
      default:
        return '⏳';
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
        <div className="logo">
          🚌 <span>Bus Operator Dashboard</span>
        </div>
        <div className="user-info">
          {/* <span className="welcome-text">Welcome, {user?.name || 'Operator'}</span> */}
          <ProfileHeader
                      user={user}
                      />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="tabs">
        <button onClick={() => navigate('/operator/dashboard')}>Add Bus</button>
        <button onClick={() => navigate('/operator/schedule-request')}>Schedule Requests</button>
        <button className="active-tab">My Buses</button>
        <button onClick={() => navigate('/operator/my-drivers')}>My Drivers</button>
        <button onClick={() => navigate('/operator/trip-audit')}>Trip Audit</button>
      </div>

      <div className="buses-container">
        <div className="buses-header">
          <h2>My Buses</h2>
          <div className="filter-controls">
            <select 
              value={statusFilter} 
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: '4px',
                border: '1px solid #ddd'
              }}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="declined">Declined</option>
            </select>
          </div>
        </div>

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
            Loading your buses...
          </div>
        ) : buses.length === 0 ? (
          <div className="no-buses" style={{
            textAlign: 'center',
            padding: '40px',
            color: '#666'
          }}>
            <h3>No buses found</h3>
            <p>
              {statusFilter 
                ? `No buses with status "${statusFilter}"`
                : "You haven't added any buses yet."
              }
            </p>
            <button 
              onClick={() => navigate('/operator/dashboard')}
              style={{
                background: '#007bff',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '4px',
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              Add Your First Bus
            </button>
          </div>
        ) : (
          <>
            <div className="bus-list">
              {buses.map((bus) => (
                <div key={bus._id} className="bus-card" style={{
                  border: '1px solid #ddd',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '16px',
                  backgroundColor: '#fff',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  <div className="bus-header" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px'
                  }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#333' }}>
                        {bus.busNumber} - {bus.busModel}
                      </h3>
                      <p style={{ margin: '4px 0', color: '#666' }}>
                        License: {bus.licensePlate}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span 
                        style={{
                          padding: '6px 16px',
                          borderRadius: '20px',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          color: 'white',
                          backgroundColor: getStatusColor(bus.status),
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {getStatusIcon(bus.status)} {bus.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="bus-details" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '12px',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <strong>Capacity:</strong> {bus.seatingCapacity} seats
                    </div>
                    <div>
                      <strong>Year:</strong> {bus.manufactureYear}
                    </div>
                    <div>
                      <strong>Added:</strong> {formatDate(bus.createdAt)}
                    </div>
                  </div>

                  <div className="bus-features" style={{ marginBottom: '16px' }}>
                    <strong style={{ display: 'block', marginBottom: '8px' }}>Features:</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {bus.features?.ac && <span className="feature" style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>❄️ AC</span>}
                      {bus.features?.wifi && <span className="feature" style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>📶 WiFi</span>}
                      {bus.features?.gps && <span className="feature" style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>📍 GPS</span>}
                      {bus.features?.usbCharging && <span className="feature" style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>🔌 USB</span>}
                      {bus.features?.entertainment && <span className="feature" style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>🎬 Entertainment</span>}
                      {bus.features?.wheelChairAccess && <span className="feature" style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>♿ Wheelchair</span>}
                    </div>
                  </div>

                  <div className="bus-actions" style={{
                    display: 'flex',
                    gap: '12px',
                    borderTop: '1px solid #eee',
                    paddingTop: '12px'
                  }}>
                    {bus.status === 'pending' && (
                      <span style={{ color: '#f39c12', fontSize: '14px' }}>
                        ⏳ Waiting for admin approval
                      </span>
                    )}
                    {bus.status === 'approved' && (
                      <span style={{ color: '#27ae60', fontSize: '14px' }}>
                        ✅ Ready for scheduling
                      </span>
                    )}
                    {bus.status === 'declined' && (
                      <span style={{ color: '#e74c3c', fontSize: '14px' }}>
                        ❌ Declined by admin
                      </span>
                    )}
                    
                    <div style={{ marginLeft: 'auto' }}>
                      <button 
                        onClick={() => handleDeleteBus(bus._id)}
                        style={{
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination" style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '12px',
                marginTop: '20px'
              }}>
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    background: currentPage === 1 ? '#f5f5f5' : 'white',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                  }}
                >
                  Previous
                </button>
                
                <span>
                  Page {currentPage} of {pagination.pages}
                </span>
                
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(pagination.pages, prev + 1))}
                  disabled={currentPage === pagination.pages}
                  style={{
                    padding: '8px 16px',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    background: currentPage === pagination.pages ? '#f5f5f5' : 'white',
                    cursor: currentPage === pagination.pages ? 'not-allowed' : 'pointer'
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
export default MyBuses;