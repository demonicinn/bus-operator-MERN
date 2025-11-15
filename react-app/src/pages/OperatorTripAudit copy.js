import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./OperatorMyBuses.css";

function MyTrips() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [trips, setTrips] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [destinations, setDestinations] = useState([]);
  
  const [showModal, setShowModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [formData, setFormData] = useState({
    bus: "",
    driver: "",
    trip_date: "",
    number_of_tickets: "",
    from: "",
    to: "",
    remarks: "",
  });


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Fetch initial data (replace with API call later)
  useEffect(() => {
    loadTrips();
  }, [currentPage]);

  useEffect(() => {
    loadBuses();
    loadDrivers();
    loadAvailableDestinations();
  }, []);


  

  const loadTrips = async () => {
    try {
      setIsLoading(true);
      const response = await api.trip.getMyTrip(currentPage, 10);
      
      if (response.success) {
        setTrips(response.data || []);
        setPagination(response.pagination);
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


  const loadAvailableDestinations = async () => {
    try {
      setIsLoading(true);
      console.log('Loading available destinations from approved schedules...');
      
      // Get all approved schedules without any parameters to get full list
      const response = await api.schedule.getApprovedSchedules();
      
      if (response.success) {
        const schedules = response.data || [];
        console.log('Raw schedules data:', schedules);
        
        // Filter schedules to show only future trips (departure time > current time)
        const currentTime = new Date();
        const futureSchedules = schedules.filter(schedule => {
          const departureTime = new Date(schedule.departureDate || schedule.departureTime);
          return departureTime > currentTime;
        });
        
        console.log('Future schedules:', futureSchedules.length, 'out of', schedules.length);
        
        // Extract unique destinations from future schedules only
        const uniqueDestinations = new Set();
        
        futureSchedules.forEach(schedule => {
          if (schedule.from) uniqueDestinations.add(schedule.from);
          if (schedule.to) uniqueDestinations.add(schedule.to);
        });
        
        const destinationList = Array.from(uniqueDestinations).sort();
        setDestinations(destinationList);
        console.log('Available destinations:', destinationList);
      } else {
        console.error('Failed to load destinations:', response.error);
        setError('Failed to load available destinations');
      }
    } catch (error) {
      console.error('Error loading destinations:', error);
      setError('Failed to load destinations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };


  const openModal = (trip = null) => {
    if(trip){
      trip.bus = trip.bus._id;
      trip.driver = trip.driver._id;
    }


    setEditingTrip(trip);
    setFormData(
      trip || {
        bus: "",
        driver: "",
        trip_date: "",
        number_of_tickets: "",
        from: "",
        to: "",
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
    
    // Validation
    // Basic validation
    if (
      !formData.bus ||
      !formData.driver ||
      !formData.trip_date ||
      !formData.number_of_tickets ||
      !formData.from ||
      !formData.to ||
      !formData.remarks
    ) {
      setError("Please fill in all required fields");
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

      let response;

      // If editing an existing trip
      if (editingTrip) {
        response = await api.trip.updateTrip(editingTrip._id, tripData);
      } else {
        // Adding a new trip
        response = await api.trip.createTrip(tripData);
      }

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
          bus: "",
          driver: "",
          trip_date: "",
          number_of_tickets: "",
          from: "",
          to: "",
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


  const deleteTrip = async (id) => {
    if (window.confirm("Are you sure you want to delete this trip?")) {

      let response = await api.trip.deleteTrip(id);
      if (response.success) {
        setSuccess("Trip deleted successfully.");
        loadTrips();
      } else {
        setError(response.error || 'Failed to delete trip');
      }
    }
  };




  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="logo">
          🚌 <span>Bus Operator Dashboard</span>
        </div>
        <div className="user-info">
          <span className="welcome-text">Welcome, {user?.name || 'Operator'}</span>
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
          <button className="btn btn-add" onClick={() => openModal()}>
            + Add Trip
          </button>

          <table className="drivers-table">
            <thead>
              <tr>
                <th>From</th>
                <th>To</th>
                <th>No. of Tickets</th>
                <th>Trip Date</th>
                <th>Bus</th>
                <th>Driver</th>
                <th>Remarks</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {trips.length ? (
                trips.map((trip) => {
                  trip.trip_date = new Date(trip.trip_date).toISOString().split('T')[0];

                  return (
                  <tr key={trip._id}>
                    <td>{trip.from}</td>
                    <td>{trip.to}</td>
                    <td>{trip.number_of_tickets}</td>
                    <td>{trip.trip_date}</td>
                    <td>{trip.bus.busNumber} - {trip.bus.busModel}</td>
                    <td>{trip.driver.name} - {trip.driver.contact_number}</td>
                    <td>{trip.remarks}</td>
                    <td>
                      <button className="btn btn-edit" onClick={() => openModal(trip)}>
                        Edit
                      </button>
                      <button className="btn btn-delete" onClick={() => deleteTrip(trip._id)}>
                        Delete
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




          {showModal && (
            <div className="modal-overlay">
              <div className="modal">
                <h3 className="modal-title">
                  {editingTrip ? "Edit Trip" : "Add Trip"}
                </h3>

                <AlertMessages
                  error={error}
                  success={success}
                />
                

                <form onSubmit={handleSubmit} className="modal-form">
                  {/* Adding bus and driver select dropdowns */}
                    {/* const [buses, setBuses] = useState([]);
                    const [drivers, setDrivers] = useState([]); */}
                  <div className="form-group">
                    <label>Bus</label>
                    <select
                      id="bus"
                      name="bus"
                      value={formData.bus}
                      onChange={handleInputChange}
                      required
                      disabled={isLoading}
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
                    <label>Driver</label>
                    <select
                      id="driver"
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
                    <label>From</label>
                    <select
                      id="from"
                      name="from"
                      value={formData.from}
                      onChange={handleInputChange}
                      required
                      disabled={isLoading}
                    >
                      <option value="">Select departure city</option>
                      {destinations.map((destination) => (
                        <option key={destination} value={destination}>
                          {destination}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>To</label>
                    <select
                      id="to"
                      name="to"
                      value={formData.to}
                      onChange={handleInputChange}
                      required
                      disabled={isLoading}
                    >
                      <option value="">Select destination city</option>
                      {destinations
                        .filter(destination => destination !== formData.from)
                        .map((destination) => (
                          <option key={destination} value={destination}>
                            {destination}
                          </option>
                        ))}
                    </select>
                  </div>


                  {[
                    "trip_date",
                    "number_of_tickets",
                    "remarks",
                  ].map((field) => {
                    let inputType = "text";

                    if (field === "number_of_tickets") inputType = "number";
                    else if (field === "trip_date") inputType = "date";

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