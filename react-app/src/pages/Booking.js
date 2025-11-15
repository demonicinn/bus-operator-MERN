import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Booking.css";
import ProfileHeader from "../Components/ProfileHeader.js";

const Booking = () => {
  const navigate = useNavigate();
  const { tripId } = useParams();
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    primaryPassenger: {
      fullName: '',
      age: '',
      gender: '',
      phone: ''
    },
    additionalPassenger: {
      fullName: '',
      age: '',
      gender: ''
    },
    contact: {
      email: '',
      phone: ''
    }
  });

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('userData');
    const tripData = localStorage.getItem('selectedTrip');
    
    if (!isLoggedIn || !userData) {
      // Redirect to login if not authenticated
      navigate('/login');
      return;
    }

    if (!tripData) {
      // Redirect back to search if no trip selected
      navigate('/search-trips');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setSelectedTrip(JSON.parse(tripData));
      
      // Initialize booking data with user info
      setBookingData(prev => ({
        ...prev,
        contact: {
          email: parsedUser.email || '',
          phone: parsedUser.phone || ''
        }
      }));
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error parsing data:', error);
      navigate('/search-trips');
    }
  }, [navigate, tripId]);

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('selectedTrip');
    
    // Redirect to login
    navigate('/login');
  };

  const handleBackToSearch = () => {
    navigate('/search-trips');
  };

  const handleInputChange = (section, field, value) => {
    setBookingData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    
    console.log('=== BOOKING SUBMISSION STARTED ===');
    console.log('Selected Trip:', selectedTrip);
    console.log('Booking Data:', bookingData);
    console.log('User:', user);
    
    // Basic validation
    if (!bookingData.primaryPassenger.fullName || !bookingData.primaryPassenger.age) {
      console.error('Validation failed: Primary passenger details missing');
      alert('Please fill in primary passenger details');
      return;
    }

    if (!bookingData.contact.email || !bookingData.contact.phone) {
      console.error('Validation failed: Contact details missing');
      alert('Please fill in contact details');
      return;
    }

    try {
      setIsLoading(true);
      
      // Get auth token
      const token = localStorage.getItem('userToken');
      if (!token) {
        console.error('No auth token found');
        alert('Please login again');
        navigate('/login');
        return;
      }

      // Prepare passenger details array for API (backend expects 'name', not 'fullName')
      const passengerDetails = [
        {
          name: bookingData.primaryPassenger.fullName,  // Backend expects 'name'
          age: parseInt(bookingData.primaryPassenger.age),
          gender: bookingData.primaryPassenger.gender.toLowerCase()  // Ensure lowercase
        }
      ];

      // Add additional passenger if provided
      if (bookingData.additionalPassenger.fullName) {
        passengerDetails.push({
          name: bookingData.additionalPassenger.fullName,  // Backend expects 'name'
          age: parseInt(bookingData.additionalPassenger.age),
          gender: bookingData.additionalPassenger.gender.toLowerCase()  // Ensure lowercase
        });
      }

      // Validate passenger details
      for (let i = 0; i < passengerDetails.length; i++) {
        const passenger = passengerDetails[i];
        if (!passenger.name || !passenger.age || !passenger.gender) {
          console.error('Invalid passenger details:', passenger);
          throw new Error(`Invalid passenger details for passenger ${i + 1}`);
        }
        if (passenger.age < 1 || passenger.age > 120) {
          throw new Error(`Invalid age for passenger ${i + 1}: ${passenger.age}`);
        }
        if (!['male', 'female', 'other'].includes(passenger.gender)) {
          throw new Error(`Invalid gender for passenger ${i + 1}: ${passenger.gender}`);
        }
      }

      const bookingPayload = {
        scheduleId: selectedTrip.scheduleId || selectedTrip._id,
        passengerDetails: passengerDetails,
        seats: passengerDetails.length
      };

      console.log('=== BOOKING SUBMISSION DEBUG ===');
      console.log('Selected Trip:', selectedTrip);
      console.log('Booking Data:', bookingData);
      console.log('Passenger Details for API:', passengerDetails);
      console.log('Final Booking Payload:', bookingPayload);
      console.log('API URL:', 'http://localhost:5000/api/booking');
      console.log('Auth Token:', token);

      const response = await fetch('http://localhost:5000/api/booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingPayload)
      });

      console.log('API Response Status:', response.status);
      console.log('API Response Headers:', response.headers);

      const result = await response.json();
      console.log('API Response Data:', result);

      if (!response.ok) {
        console.error('API Error Response:', result);
        throw new Error(result.error || result.message || 'Booking failed');
      }

      if (result.success && result.data) {
        console.log('Booking created successfully:', result.data);
        
        // Create booking object for payment page
        const booking = {
          id: result.data._id,
          trip: selectedTrip,
          passenger: bookingData,
          user: user,
          bookingDate: result.data.createdAt || new Date().toISOString(),
          status: result.data.status || 'pending',
          orderNumber: result.data._id,
          totalAmount: result.data.totalAmount,
          apiBooking: result.data // Store the full API response
        };

        // Save booking to localStorage for payment page
        localStorage.setItem('currentBooking', JSON.stringify(booking));
        console.log('Booking saved to localStorage for payment');

        // Navigate to payment page
        navigate(`/payment/${booking.id}`);
      } else {
        console.error('Unexpected API response format:', result);
        throw new Error('Unexpected response format from server');
      }

    } catch (error) {
      console.error('=== BOOKING ERROR ===');
      console.error('Error type:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        alert('Cannot connect to server. Please check if the backend is running on port 5000.');
      } else if (error.message.includes('401') || error.message.includes('unauthorized')) {
        alert('Session expired. Please login again.');
        navigate('/login');
      } else {
        alert(`Booking failed: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
      console.log('=== BOOKING SUBMISSION ENDED ===');
    }
  };

  if (isLoading) {
    return (
      <div className="booking-container">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          Loading...
        </div>
      </div>
    );
  }
  return (
    <div className="booking-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <span role="img" aria-label="bus">🚌</span> Intercity Bus
        </div>
        <ul className="nav-links">
          <li><button onClick={handleBackToSearch} className="nav-button">Back to Search</button></li>
          <li><button onClick={() => navigate('/my-bookings')} className="nav-button">My Bookings</button></li>
          <li><button onClick={() => navigate('/support')} className="nav-button">Support</button></li>
        </ul>
        <div className="nav-icons">
          <span role="img" aria-label="bell">🔔</span>
          <div className="user-menu">
            {/* <span role="img" aria-label="profile">👤</span> */}
            {user && (
              <div className="user-info">
                {/* <span>Hi, {user.name || user.firstName || user.email?.split('@')[0]}!</span> */}
                <ProfileHeader
                  user={user}
                  />
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="breadcrumb-container">
        <div className="breadcrumb">
          <span className="breadcrumb-item completed">Search</span>
          <span className="breadcrumb-arrow">›</span>
          <span className="breadcrumb-item active">Passenger Details</span>
          <span className="breadcrumb-arrow">›</span>
          <span className="breadcrumb-item">Payment</span>
        </div>
      </div>

      <div className="booking-content">
        {/* Trip Summary Card */}
        {selectedTrip && (
          <div className="trip-summary-card">
            <div className="trip-header">
              <h3>Trip Summary</h3>
              <div className="trip-route">
                <div className="route-info">
                  <div className="departure-info">
                    <h4>{new Date(selectedTrip.departureTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}</h4>
                    <p>{selectedTrip.from}</p>
                  </div>
                  <div className="journey-line">
                    <div className="duration-badge">
                      {selectedTrip.duration || '4h 30m'}
                    </div>
                  </div>
                  <div className="arrival-info">
                    <h4>{new Date(selectedTrip.arrivalTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}</h4>
                    <p>{selectedTrip.to}</p>
                  </div>
                </div>
                <div className="trip-meta">
                  <div className="bus-details">
                    <strong>{selectedTrip.bus?.busNumber || 'Express Bus'}</strong>
                    <div className="bus-rating">
                      <span>⭐ 4.2</span>
                      <span className="features">AC • WiFi</span>
                    </div>
                  </div>
                  <div className="trip-price">
                    <h3>SDG{selectedTrip.price || selectedTrip.schedule?.price || '200'}</h3>
                    <p>per person</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Passenger Details Form */}
        <div className="passenger-details-card">
          <h2>Passenger Details</h2>
          
          <form onSubmit={handleBookingSubmit} className="passenger-form">
            {/* Primary Passenger Section */}
            <div className="passenger-section">
              <div className="section-header">
                <span className="passenger-number">1</span>
                <h3>Primary Passenger</h3>
                <span className="required-label">Required</span>
              </div>
              
              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input 
                    type="text" 
                    placeholder="Enter full name" 
                    value={bookingData.primaryPassenger.fullName}
                    onChange={(e) => handleInputChange('primaryPassenger', 'fullName', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input 
                    type="number" 
                    placeholder="Enter age" 
                    value={bookingData.primaryPassenger.age}
                    onChange={(e) => handleInputChange('primaryPassenger', 'age', e.target.value)}
                    required
                    min="1"
                    max="120"
                  />
                </div>
                <div className="form-group">
                  <label>Gender *</label>
                  <select 
                    value={bookingData.primaryPassenger.gender}
                    onChange={(e) => handleInputChange('primaryPassenger', 'gender', e.target.value)}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="+249 XXX XXXXXX" 
                    value={bookingData.primaryPassenger.phone}
                    onChange={(e) => handleInputChange('primaryPassenger', 'phone', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Additional Passenger Section */}
            <div className="passenger-section">
              <div className="section-header">
                <span className="passenger-number">2</span>
                <h3>Additional Passenger</h3>
                <span className="optional-label">Optional</span>
              </div>
              
              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter full name" 
                    value={bookingData.additionalPassenger.fullName}
                    onChange={(e) => handleInputChange('additionalPassenger', 'fullName', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input 
                    type="number" 
                    placeholder="Enter age" 
                    value={bookingData.additionalPassenger.age}
                    onChange={(e) => handleInputChange('additionalPassenger', 'age', e.target.value)}
                    min="1"
                    max="120"
                  />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select 
                    value={bookingData.additionalPassenger.gender}
                    onChange={(e) => handleInputChange('additionalPassenger', 'gender', e.target.value)}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Contact Details Section */}
            <div className="contact-section">
              <div className="section-header">
                <span className="contact-icon">📧</span>
                <h3>Contact Details</h3>
                <span className="required-label">Required</span>
              </div>
              
              <div className="form-grid contact-grid">
                <div className="form-group">
                  <label>Email Address *</label>
                  <input 
                    type="email" 
                    placeholder="your@email.com" 
                    value={bookingData.contact.email}
                    onChange={(e) => handleInputChange('contact', 'email', e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input 
                    type="tel" 
                    placeholder="+249 XXX XXXXXX" 
                    value={bookingData.contact.phone}
                    onChange={(e) => handleInputChange('contact', 'phone', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="form-actions">
              <button type="button" onClick={handleBackToSearch} className="back-btn" disabled={isLoading}>
                ← Back to Search
              </button>
              <button type="submit" className="continue-btn" disabled={isLoading}>
                {isLoading ? 'Creating Booking...' : 'Continue to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Booking;