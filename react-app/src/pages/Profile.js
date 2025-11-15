import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./OperatorMyBuses.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function Profile() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    password: '',
  });



  const handleLogout = () => {
    logout();
    navigate('/login');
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
      !formData.email ||
      !formData.role
    ) {
      setError("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      console.log('Submitting profile data:', formData);
      
      const profileData = {
        ...formData
      };

      let response = await api.auth.updateProfile(profileData);

      console.log("API Response:", response);


      if (response.success) {
        setSuccess("Profile updated successfully.");

        updateUser(response.data)

        // Clear form
        setFormData({
          password: "",
        });

      } else {
        setError(response.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error adding driver:', error);
      setError('Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
    
  };


  return (
    <div className="search-container">

      <header className="dashboard-header">
        <div className="logo">
          🚌 <span>{user.role === 'customer' ? 'Intercity Bus' : 'Bus Operator Dashboard'}</span>
        </div>

        {user.role === 'customer' &&
        <ul className="nav-links">
          <li><button onClick={() => navigate('/search-trips')} className="nav-button">Search Trips</button></li>
          <li><button onClick={() => navigate('/my-bookings')} className="nav-button">My Bookings</button></li>
          <li><button onClick={() => navigate('/support')} className="nav-button">Support</button></li>
        </ul>
        }

        <div className="user-info">
          <ProfileHeader
            user={user}
            />
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {user.role === 'admin' &&
      <div className="tabs">
        <button onClick={() => navigate('/admin/add-bus')}>Add Bus</button>
        <button onClick={() => navigate('/admin/approve-requests')}>Approve Schedule Requests</button>
        <button onClick={() => navigate('/admin/scheduling')}>Scheduling</button>
      </div>
      }

      {user.role === 'operator' &&
      <div className="tabs">
        <button onClick={() => navigate('/operator/dashboard')}>Add Bus</button>
        <button onClick={() => navigate('/operator/schedule-request')}>Schedule Requests</button>
        <button onClick={() => navigate('/operator/my-buses')}>My Buses</button>
        <button onClick={() => navigate('/operator/my-drivers')}>My Drivers</button>
        <button onClick={() => navigate('/operator/trip-audit')}>Trip Audit</button>
      </div>
      }

      {user.role === 'customer' &&
      <div className="tabs"></div>
      }

      <div className="buses-container">
        <div className="buses-header">
          <h2>My Profile</h2>
          
        </div>

          <AlertMessages
            error={error}
            success={success}
          />

        <div className="drivers-container">
          <h2 className="drivers-title">Update Profile</h2>
          
          <form className="" onSubmit={handleSubmit}>
              <div className="">
                
           
                <div className="form-group">
                  <label>Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Role</label>
                  <select 
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '4px',
                      border: '1px solid #ddd'
                    }}
                    required
                  >
                    <option value="">Select Role</option>
                    <option value="customer">Customer</option>
                    <option value="operator">Operator</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                </div>

          
                
                <div className="form-group">
                  <button 
                    type="submit" 
                    className="submit-btn"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Updating...' : 'Update'}
                  </button>
                </div>
              </div>
            </form>



          


          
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


export default Profile;