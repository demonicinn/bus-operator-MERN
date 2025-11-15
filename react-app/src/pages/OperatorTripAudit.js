import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./OperatorMyBuses.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function MyTrips() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [trips, setTrips] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);

  const [searchData, setSearchData] = useState({
    bus: "",
    driver: "",
    trip_date: ""
  });

  const [formData, setFormData] = useState({
    remarks: "",
  });


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Fetch initial data (replace with API call later)
  useEffect(() => {
    loadBuses();
    loadDrivers();
  }, []);


  const loadBuses = async () => {
    try {
      setIsLoading(true);
      const response = await api.bus.getMyAllBuses();
      
      if (response.success) {
        setBuses(response.data || []);
      } else {
        console.error('Failed to load buses:', response.error);
      }
    } catch (error) {
      console.error('Error loading buses:', error);
      setBuses([]);
    } finally {
      setIsLoading(false);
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


  const loadTrips = async () => {
    try {
      setIsLoading(true);
      const response = await api.schedule.getMyApprovedTrip(searchData.bus, searchData.driver, searchData.trip_date);
      
      if (response.success) {
        setTrips(response.data || []);
      } else {
        console.error('Failed to load trips:', response.error);
      }
    } catch (error) {
      console.error('Error loading trips:', error);
      setTrips([]);
    } finally {
      setIsLoading(false);
    }
  };


  const openModal = (trip = null) => {
    setEditingTrip(trip);
    setFormData(
      trip || {
        remarks: "",
      }
    );
    setShowModal(true);

    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTrip(null);
  };

  const handleSearchInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setSearchData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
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


  const handleSearch = (e) => {
    e.preventDefault();

    if (
      !searchData.bus &&
      !searchData.driver &&
      !searchData.trip_date
    ) {
      setError("Please fill atleast one field");
      return;
    }

    loadTrips();
  }


  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    // Basic validation
    if (!formData.remarks) {
      setError("Remark field is required");
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Submitting trip data:', formData);
      
      const tripData = {
        ...formData
      };

      let response = await api.schedule.updateTrip(editingTrip._id, tripData);

      console.log("API Response:", response);


      if (response.success) {
        if (editingTrip) {
          setSuccess("Trip updated successfully.");
        } else {
          setSuccess("Trip added successfully.");
        }

        loadTrips();

        // Clear form
        setFormData({
          remarks: "",
        });
        
      } else {
        setError(response.error || 'Failed to add trip');
      }
    } catch (error) {
      console.error('Error adding trip:', error);
      setError('Failed to add trip. Please try again.');
    } finally {
      setIsLoading(false);
    }
    closeModal();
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
        <button onClick={() => navigate('/operator/my-buses')}>My Buses</button>
        <button onClick={() => navigate('/operator/my-drivers')}>My Drivers</button>
        <button className="active-tab">Trip Audit</button>
      </div>

      <div className="buses-container">
        <div className="buses-header">
          <h2>My Trips</h2>
          
        </div>

        {!showModal && 
          <AlertMessages
            error={error}
            success={success}
          />
        }

        <div className="drivers-container">
          <h2 className="drivers-title">Trips</h2>
          
          <form className="schedule-form" onSubmit={handleSearch}>
              <div className="form-row">
                <div className="form-group">
                  <label>Select Bus</label>
                  <select 
                    name="bus"
                    value={searchData.bus}
                    onChange={handleSearchInputChange}
                    disabled={isLoading}
                  >
                    <option value="">Choose a bus</option>
                    {buses.map((bus) => (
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
                    value={searchData.driver}
                    onChange={handleSearchInputChange}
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
                  <label>Trip Date</label>
                  <input 
                    type="date" 
                    name="trip_date"
                    value={searchData.trip_date}
                    onChange={handleSearchInputChange}
                    disabled={isLoading}
                  />
                </div>
                
                <div className="form-group">
                  <button 
                    type="submit" 
                    className="submit-btn"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </div>
            </form>



          <table className="drivers-table">
            <thead>
              <tr>
                <th>From</th>
                <th>To</th>
                <th>No. of Tickets</th>
                <th>Trip Date</th>
                <th>Bus</th>
                <th>Driver</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {trips.length ? (
                trips.map((trip) => {
                  let trip_date = new Date(trip.departureDate).toISOString().split('T')[0];

                  return (
                  <tr key={trip._id}>
                    <td>{trip.from}</td>
                    <td>{trip.to}</td>
                    <td>{trip.totalSeats}</td>
                    <td>{trip_date}</td>
                    <td>{trip.busId.busNumber} - {trip.busId.busModel}</td>
                    <td>{trip.driver.name} - {trip.driver.contact_number}</td>
                    <td>
                      <button className="btn btn-edit" onClick={() => openModal(trip)}>
                        Add Remark
                      </button>
                    </td>
                  </tr>
                )})
              ) : (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No trips found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>


          {showModal && (
            <div className="modal-overlay">
              <div className="modal">
                <AlertMessages
                  error={error}
                  success={success}
                />

                <form onSubmit={handleSubmit} className="modal-form">
                
                  {[
                    "remarks",
                  ].map((field) => {
                    let inputType = "text";

                    let fieldName = field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                    return (
                      <div className="form-group" key={field}>
                        <label>
                          {fieldName} *
                        </label>
                        <input
                          type={inputType}
                          name={field}
                          placeholder={fieldName}
                          value={formData[field]}
                          onChange={handleInputChange}
                          required
                          disabled={isLoading}
                        />
                      </div>
                    );
                  })}

                  <div className="modal-actions">
                    <button type="submit" className="btn btn-save">
                      Save
                    </button>
                    <button type="button" onClick={closeModal} className="btn btn-cancel">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}



const AlertMessages = ({error, success}) => {
  return (
    <>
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
    </>
  )
};


export default MyTrips;