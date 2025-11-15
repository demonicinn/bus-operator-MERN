import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./OperatorMyBuses.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function MyDrivers() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [drivers, setDrivers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    contact_number: "",
    license_number: "",
    license_expiry_date: "",
    health_condition: "",
  });


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Fetch initial data (replace with API call later)
  useEffect(() => {
    loadDrivers();
  }, [currentPage]);

  const loadDrivers = async () => {
    try {
      setIsLoading(true);
      const response = await api.driver.getMyDrivers(currentPage, 10);
      
      if (response.success) {
        setDrivers(response.data || []);
        setPagination(response.pagination);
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



  const openModal = (driver = null) => {
    setEditingDriver(driver);
    setFormData(
      driver || {
        name: "",
        age: "",
        contact_number: "",
        license_number: "",
        license_expiry_date: "",
        health_condition: "",
      }
    );
    setShowModal(true);

    setError('');
    setSuccess('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingDriver(null);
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
      !formData.name ||
      !formData.age ||
      !formData.contact_number ||
      !formData.license_number ||
      !formData.license_expiry_date ||
      !formData.health_condition
    ) {
      setError("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Submitting driver data:', formData);
      
      const driverData = {
        ...formData
      };

      let response;

      // If editing an existing driver
      if (editingDriver) {
        response = await api.driver.updateDriver(editingDriver._id, driverData);
      } else {
        // Adding a new driver
        response = await api.driver.createDriver(driverData);
      }

      console.log("API Response:", response);


      if (response.success) {
        if (editingDriver) {
          setSuccess("Driver updated successfully.");
        } else {
          setSuccess("Driver added successfully.");
        }

        loadDrivers();

        // Clear form
        setFormData({
          name: "",
          age: "",
          contact_number: "",
          license_number: "",
          license_expiry_date: "",
          health_condition: "",
        });
      } else {
        setError(response.error || 'Failed to add driver');
      }
    } catch (error) {
      console.error('Error adding driver:', error);
      setError('Failed to add driver. Please try again.');
    } finally {
      setIsLoading(false);
    }
    closeModal();
  };


  const deleteDriver = async (id) => {
    if (window.confirm("Are you sure you want to delete this driver?")) {

      let response = await api.driver.deleteDriver(id);
      if (response.success) {
        setSuccess("Driver deleted successfully.");
        loadDrivers();
      } else {
        setError(response.error || 'Failed to delete driver');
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
        <button className="active-tab">My Drivers</button>
        <button onClick={() => navigate('/operator/trip-audit')}>Trip Audit</button>
      </div>

      <div className="buses-container">
        <div className="buses-header">
          <h2>My Drivers</h2>
          
        </div>

        {!showModal && 
          <AlertMessages
            error={error}
            success={success}
          />
        }


        <div className="drivers-container">
          <h2 className="drivers-title">Drivers</h2>
          <button className="btn btn-add" onClick={() => openModal()}>
            + Add Driver
          </button>

          <table className="drivers-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Age</th>
                <th>Contact</th>
                <th>License No.</th>
                <th>Expiry</th>
                <th>Health</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {drivers.length ? (
                drivers.map((driver) => {
                  driver.license_expiry_date = new Date(driver.license_expiry_date).toISOString().split('T')[0];

                  return (
                  <tr key={driver._id}>
                    <td>{driver.name}</td>
                    <td>{driver.age}</td>
                    <td>{driver.contact_number}</td>
                    <td>{driver.license_number}</td>
                    <td>{driver.license_expiry_date}</td>
                    <td>{driver.health_condition}</td>
                    <td>
                      <button className="btn btn-edit" onClick={() => openModal(driver)}>
                        Edit
                      </button>
                      <button className="btn btn-delete" onClick={() => deleteDriver(driver._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                )})
              ) : (
                <tr>
                  <td colSpan="8" className="empty-state">
                    No drivers found.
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
                  {editingDriver ? "Edit Driver" : "Add Driver"}
                </h3>

                <AlertMessages
                  error={error}
                  success={success}
                />
                
                <form onSubmit={handleSubmit} className="modal-form">
                  {[
                    "name",
                    "age",
                    "contact_number",
                    "license_number",
                    "license_expiry_date",
                    "health_condition",
                  ].map((field) => {
                    let inputType = "text";

                    if (field === "age" || field === "contact_number") inputType = "number";
                    else if (field === "license_expiry_date") inputType = "date";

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




export default MyDrivers;