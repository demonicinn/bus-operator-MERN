import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { adminAPI, scheduleAPI, driverAPI } from "../services/api";
import "./AdminScheduling.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function AdminScheduling() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [buses, setBuses] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [scheduleRequests, setScheduleRequests] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [filterDrivers, setFilterDrivers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingSchedule, setEditingSchedule] = useState(null);

  // Form data for creating/editing schedules
  const [formData, setFormData] = useState({
    busId: '',
    driverId: '',
    from: '',
    to: '',
    departureDate: '',
    arrivalDate: '',
    price: '',
  });

  // Load admin's buses, schedules, and pending schedule requests
  useEffect(() => {
    loadData();
    loadDrivers();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('Loading admin data...');
      
      // Load admin's approved buses
      const busResponse = await adminAPI.getAdminBuses('approved');
      console.log('Admin buses response:', busResponse);
      
      if (busResponse.success) {
        setBuses(busResponse.data);
      } else {
        console.error('Failed to load buses:', busResponse.error);
        setBuses([]);
      }

      // Load all approved schedules
      const schedulesResponse = await scheduleAPI.getApprovedSchedules();
      console.log('Schedules response:', schedulesResponse);
      
      if (schedulesResponse.success) {
        setSchedules(schedulesResponse.data);
      } else {
        console.error('Failed to load schedules:', schedulesResponse.error);
        setSchedules([]);
      }

      // Load pending schedule requests
      const requestsResponse = await adminAPI.getScheduleRequests('pending');
      console.log('Schedule requests response:', requestsResponse);
      
      if (requestsResponse.success) {
        setScheduleRequests(requestsResponse.data);
      } else {
        console.error('Failed to load schedule requests:', requestsResponse.error);
        setScheduleRequests([]);
      }

    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data');
      setBuses([]);
      setSchedules([]);
      setScheduleRequests([]);
    } finally {
      setLoading(false);
    }
  };


  const loadDrivers = async () => {
    try {
      setLoading(true);
      const response = await driverAPI.getMyAllDrivers();
      
      if (response.success) {
        setDrivers(response.data || []);
      } else {
        console.error('Failed to load drivers:', response.error);
      }
    } catch (error) {
      console.error('Error loading drivers:', error);
      setDrivers([]);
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

  const searchBusDrivers = (busId) => {
    let currentBus = buses.filter(bus => {
      if(bus._id === busId){
        return bus;
      }
    });

    if(currentBus){
      currentBus = currentBus[0];
        const busDrivers = drivers.filter(driver => {
          if(driver.createdBy === currentBus.createdBy._id){
            return driver;
          }
        });
        setFilterDrivers(busDrivers);
    }
  }


  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if(name === 'busId'){
      searchBusDrivers(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const resetForm = () => {
    setFormData({
      busId: '',
      driverId: '',
      from: '',
      to: '',
      departureDate: '',
      arrivalDate: '',
      price: '',
    });
    setEditingSchedule(null);
  };

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    
    if (
      !formData.busId || 
      !formData.driverId || 
      !formData.from || 
      !formData.to || 
      !formData.departureDate || 
      !formData.arrivalDate || 
      !formData.price
    ) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setCreating(true);
      setError('');
      setSuccess('');

      console.log('Creating schedule with data:', formData);

      // Calculate arrival time (2 hours after departure for example)
      const departureDate = new Date(formData.departureDate);
      const arrivalDate = new Date(formData.arrivalDate);
      // const arrivalDate = new Date(departureDate.getTime() + 2 * 60 * 60 * 1000);

      const scheduleData = {
        busId: formData.busId,
        driverId: formData.driverId,
        from: formData.from,
        to: formData.to,
        departureDate: departureDate.toISOString(),
        arrivalDate: arrivalDate.toISOString(),
        price: parseFloat(formData.price),
      };

      const response = await adminAPI.createSchedule(scheduleData);
      console.log('Create schedule response:', response);

      if (response.success) {
        setSuccess('Schedule created successfully!');
        resetForm();
        loadData(); // Reload data to show new schedule
      } else {
        setError(response.error || 'Failed to create schedule');
      }

    } catch (error) {
      console.error('Error creating schedule:', error);
      setError('Failed to create schedule');
    } finally {
      setCreating(false);
    }
  };

  const handleEditSchedule = (schedule) => {
    
    searchBusDrivers(schedule.busId._id);

    setEditingSchedule(schedule);
    setFormData({
      busId: schedule.busId._id,
      driverId: schedule.driver._id,
      from: schedule.from,
      to: schedule.to,
      departureDate: new Date(schedule.departureDate).toISOString().slice(0, 16),
      arrivalDate: new Date(schedule.arrivalDate).toISOString().slice(0, 16),
      price: schedule.price.toString(),
    });
    setError('');
    setSuccess('');
  };

  const handleUpdateSchedule = async (e) => {
    e.preventDefault();
    
    if (!formData.busId || !formData.driverId || !formData.from || !formData.to || !formData.departureDate || !formData.arrivalDate || !formData.price) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setEditing(true);
      setError('');
      setSuccess('');

      console.log('Updating schedule with data:', formData);

      // Calculate arrival time (2 hours after departure for example)
      const departureDate = new Date(formData.departureDate);
      const arrivalDate = new Date(formData.arrivalDate);
      // const arrivalDate = new Date(departureDate.getTime() + 2 * 60 * 60 * 1000);

      const scheduleData = {
        busId: formData.busId,
        driverId: formData.driverId,
        from: formData.from,
        to: formData.to,
        departureDate: departureDate.toISOString(),
        arrivalDate: arrivalDate.toISOString(),
        price: parseFloat(formData.price),
      };

      const response = await adminAPI.updateSchedule(editingSchedule._id, scheduleData);
      console.log('Update schedule response:', response);

      if (response.success) {
        setSuccess('Schedule updated successfully!');
        resetForm();
        loadData(); // Reload data to show updated schedule
      } else {
        setError(response.error || 'Failed to update schedule');
      }

    } catch (error) {
      console.error('Error updating schedule:', error);
      setError('Failed to update schedule');
    } finally {
      setEditing(false);
    }
  };

  const handleApproveRequest = async (requestId, price) => {
    try {
      console.log('Approving schedule request:', requestId, 'with price:', price);
      
      const response = await adminAPI.updateScheduleStatus(requestId, 'approved', price);
      console.log('Approve response:', response);

      if (response.success) {
        setSuccess('Schedule request approved successfully!');
        // Remove from pending requests and reload data
        setScheduleRequests(prev => prev.filter(req => req._id !== requestId));
        loadData();
      } else {
        setError(response.error || 'Failed to approve request');
      }
    } catch (error) {
      console.error('Error approving request:', error);
      setError('Failed to approve request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      console.log('Rejecting schedule request:', requestId);
      
      const response = await adminAPI.updateScheduleStatus(requestId, 'rejected');
      console.log('Reject response:', response);

      if (response.success) {
        setSuccess('Schedule request rejected successfully!');
        // Remove from pending requests
        setScheduleRequests(prev => prev.filter(req => req._id !== requestId));
      } else {
        setError(response.error || 'Failed to reject request');
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      setError('Failed to reject request');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading-container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <h2 className="logo">
          <span role="img" aria-label="bus">🚌</span> Admin Dashboard
        </h2>
        <div className="header-right">
          {/* <span className="welcome">Welcome, {user?.name || 'Admin'}</span> */}
          <ProfileHeader
                      user={user}
                      />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="dashboard-nav">
        <button className="nav-btn" onClick={() => navigate('/admin/add-bus')}>Add Bus</button>
        <button className="nav-btn" onClick={() => navigate('/admin/approve-requests')}>Approve Schedule Requests</button>
        <button className="nav-btn active">Scheduling</button>
      </nav>

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="admin-content">
          <h2>Scheduling</h2>

          {/* Error/Success Messages */}
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {/* Create/Edit Schedule Form */}
          <div className="schedule-form-section">
            <h3>{editingSchedule ? 'Edit Schedule' : 'Create New Schedule'}</h3>
            <form onSubmit={editingSchedule ? handleUpdateSchedule : handleCreateSchedule} className="schedule-form">
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="busId">Bus ID:</label>
                  <select
                    id="busId"
                    name="busId"
                    value={formData.busId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Bus</option>
                    {buses.map(bus => (
                      <option key={bus._id} value={bus._id}>
                        {bus.busNumber} - {bus.busModel} ({bus.seatingCapacity} seats)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="busId">Driver:</label>
                  <select
                    id="driverId"
                    name="driverId"
                    value={formData.driverId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select driver</option>
                    {filterDrivers.map(driver => (
                      <option key={driver._id} value={driver._id}>
                        {driver.name} - {driver.contact_number}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="from">From:</label>
                  <input
                    type="text"
                    id="from"
                    name="from"
                    value={formData.from}
                    onChange={handleInputChange}
                    placeholder="Departure city"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="to">To:</label>
                  <input
                    type="text"
                    id="to"
                    name="to"
                    value={formData.to}
                    onChange={handleInputChange}
                    placeholder="Destination city"
                    required
                  />
                </div>
                
              
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="departureDate">Departure:</label>
                  <input
                    type="datetime-local"
                    id="departureDate"
                    name="departureDate"
                    value={formData.departureDate}
                    onChange={handleInputChange}
                    required
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>
                
                <div className="form-group">
                  <label>Arrival Time</label>
                  <input 
                    type="datetime-local" 
                    name="arrivalDate"
                    value={formData.arrivalDate}
                    onChange={handleInputChange}
                    min={formData.departureDate || new Date().toISOString().slice(0, 16)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="price">Price (₹):</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Ticket price"
                    min="1"
                    required
                  />
                </div>
              </div>
              
              <div className="form-row">
              <div className="form-buttons">
                <button 
                  type="submit" 
                  className="add-schedule-btn"
                  disabled={(creating || editing) || buses.length === 0}
                >
                  {editingSchedule 
                    ? (editing ? 'Updating...' : 'Update Schedule')
                    : (creating ? 'Creating...' : 'Add to Schedule')
                  }
                </button>
                
                {editingSchedule && (
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
              </div>
            </form>
          </div>

          {/* Existing Schedules */}
          {schedules.length > 0 && (
            <div className="existing-schedules-section">
              <h3>Existing Schedules ({schedules.length})</h3>
              <div className="schedules-grid">
                {schedules.map(schedule => (
                  <div key={schedule._id} className="schedule-card">
                    <div className="schedule-header">
                      <h4>{schedule.from} → {schedule.to}</h4>
                      <span className="status approved">Active</span>
                    </div>
                    
                    <div className="schedule-details">
                      <p><strong>Bus:</strong> {schedule.busId?.busNumber} - {schedule.busId?.busModel}</p>
                      <p><strong>Driver:</strong> {schedule.driver?.name} - {schedule.driver?.contact_number}</p>
                      <p><strong>Departure:</strong> {new Date(schedule.departureDate).toLocaleString()}</p>
                      <p><strong>Arrival:</strong> {new Date(schedule.arrivalDate).toLocaleString()}</p>
                      <p><strong>Price:</strong> ₹{schedule.price}</p>
                      <p><strong>Available Seats:</strong> {schedule.availableSeats}/{schedule.totalSeats}</p>
                    </div>

                    <div className="schedule-actions">
                      <button
                        onClick={() => handleEditSchedule(schedule)}
                        className="edit-btn"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Schedule Requests */}
          {scheduleRequests.length > 0 && (
            <div className="schedule-requests-section">
              <h3>Pending Schedule Requests ({scheduleRequests.length})</h3>
              <div className="requests-grid">
                {scheduleRequests.map(request => (
                  <div key={request._id} className="request-card">
                    <div className="request-header">
                      <h4>{request.from} → {request.to}</h4>
                      <span className="status pending">Pending</span>
                    </div>
                    
                    <div className="request-details">
                      <p><strong>Bus:</strong> {request.bus?.busNumber} - {request.bus?.busModel}</p>
                      <p><strong>Driver:</strong> {request.driver?.name} - {request.driver?.contact_number}</p>
                      <p><strong>Operator:</strong> {request.operator?.name}</p>
                      <p><strong>Departure:</strong> {new Date(request.departureDate).toLocaleString()}</p>
                      <p><strong>Arrival:</strong> {new Date(request.arrivalDate).toLocaleString()}</p>
                      <p><strong>Requested:</strong> {new Date(request.createdAt).toLocaleDateString()}</p>
                    </div>

                    <div className="request-actions">
                      <div className="price-input">
                        <input
                          type="number"
                          placeholder="Set price (₹)"
                          min="1"
                          id={`price-${request._id}`}
                        />
                      </div>
                      <div className="action-buttons">
                        <button
                          onClick={() => {
                            const priceInput = document.getElementById(`price-${request._id}`);
                            const price = priceInput.value;
                            if (price && price > 0) {
                              handleApproveRequest(request._id, parseFloat(price));
                            } else {
                              setError('Please enter a valid price');
                            }
                          }}
                          className="approve-btn"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request._id)}
                          className="reject-btn"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin's Buses List */}
          <div className="admin-buses-section">
            <h3>Your Approved Buses ({buses.length})</h3>
            {buses.length === 0 ? (
              <div className="no-buses">
                <p>No approved buses found. <button onClick={() => navigate('/admin/add-bus')} className="link-btn">Add a bus</button> to create schedules.</p>
              </div>
            ) : (
              <div className="buses-grid">
                {buses.map(bus => (
                  <div key={bus._id} className="bus-card">
                    <h4>{bus.busNumber}</h4>
                    <p><strong>Model:</strong> {bus.busModel}</p>
                    <p><strong>Capacity:</strong> {bus.seatingCapacity} seats</p>
                    <p><strong>License:</strong> {bus.licensePlate}</p>
                    <p><strong>Status:</strong> <span className="status approved">{bus.status}</span></p>
                    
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
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminScheduling;