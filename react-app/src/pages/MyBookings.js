import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProfileCard from "../Components/ProfileCard.js";
import StatCard from "../Components/StatCard.js";
import BookingCard from "../Components/BookingCard.js";
import BookingDetailsModal from "../Components/BookingDetailsModal.js";
import EditBookingModal from "../Components/EditBookingModal.js";
import "./MyBookings.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [error, setError] = useState('');

  const refreshBookings = () => {
    const userToken = localStorage.getItem('userToken');
    if (userToken) {
      setIsLoading(true);
      fetchBookingsFromAPI(userToken);
    }
  };

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('userData');
    const userToken = localStorage.getItem('userToken');
    
    if (!isLoggedIn || !userData || !userToken) {
      // Redirect to login if not authenticated
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);

      // Fetch bookings from API
      fetchBookingsFromAPI(userToken);
    } catch (error) {
      console.error('Error loading user data:', error);
      navigate('/login');
    }
  }, [navigate]);

  const fetchBookingsFromAPI = async (token) => {
    try {
      const response = await fetch('http://localhost:5001/api/booking/my', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const result = await response.json();
      console.log('API Response:', result);

      if (result.success && result.data) {
        // Transform API booking data to match the expected format
        const transformedBookings = result.data.map(booking => ({
          id: booking._id,
          title: booking.busId?.busNumber || booking.busId?.busModel || 'Express Bus',
          date: new Date(booking.scheduleId?.departureDate).toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric'
          }),
          passengers: booking.passengerDetails?.length || 1,
          price: booking.totalAmount || 0,
          route: `${booking.scheduleId?.from} - ${booking.scheduleId?.to}`,
          time: new Date(booking.scheduleId?.departureDate).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          status: booking.status === 'confirmed' ? 'Confirmed' : 'Pending',
          fullBooking: {
            id: booking._id,
            orderNumber: booking._id.slice(-8).toUpperCase(),
            bookingDate: booking.createdAt,
            status: booking.status,
            trip: {
              from: booking.scheduleId?.from,
              to: booking.scheduleId?.to,
              departureTime: new Date(booking.scheduleId?.departureDate).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
              }),
              arrivalTime: booking.scheduleId?.arrivalDate ? new Date(booking.scheduleId?.arrivalDate).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
              }) : 'N/A',
              duration: '2h 30m', // You may want to calculate this
              price: booking.scheduleId?.price,
              rating: '4.2', // Default rating or fetch from bus
              type: 'Standard',
              bus: {
                busNumber: booking.busId?.busNumber,
                busModel: booking.busId?.busModel,
                licensePlate: booking.busId?.licensePlate
              }
            },
            passenger: {
              primaryPassenger: booking.passengerDetails?.[0] || {},
              additionalPassenger: booking.passengerDetails?.[1] || {},
              contact: {
                email: booking.passengerDetails?.[0]?.email || user?.email,
                phone: booking.passengerDetails?.[0]?.phone || user?.phone
              }
            },
            seats: booking.seats,
            totalAmount: booking.totalAmount
          }
        }));

        setBookings(transformedBookings);
        setFilteredBookings(transformedBookings);
      } else {
        setBookings([]);
        setFilteredBookings([]);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load bookings. Please try refreshing the page.');
      setIsLoading(false);
      // Still show empty state rather than redirect
      setBookings([]);
      setFilteredBookings([]);
    }
  };

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    
    // Redirect to login
    navigate('/login');
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    
    if (newFilter === 'all') {
      setFilteredBookings(bookings);
    } else if (newFilter === 'confirmed') {
      setFilteredBookings(bookings.filter(booking => booking.status === 'Confirmed'));
    } else if (newFilter === 'pending') {
      setFilteredBookings(bookings.filter(booking => booking.status === 'Pending'));
    }
  };

  const upcomingBookings = bookings.filter(booking => booking.status === 'Confirmed').length;

  const handleViewDetails = (booking) => {
    console.log('View Details clicked - booking:', booking);
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const handleEditBooking = (booking) => {
    setSelectedBooking(booking.fullBooking || booking);
    setShowEditModal(true);
    setShowDetailsModal(false);
  };

  const handleCancelBooking = (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      const userToken = localStorage.getItem('userToken');
      const bookingKey = `userBookings_${userToken}`;
      const sessionBookings = JSON.parse(localStorage.getItem(bookingKey) || '[]');
      
      // Remove the booking
      const updatedBookings = sessionBookings.filter(booking => booking.id !== bookingId);
      localStorage.setItem(bookingKey, JSON.stringify(updatedBookings));
      
      // Update general bookings as well
      const allBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
      const updatedAllBookings = allBookings.filter(booking => booking.id !== bookingId);
      localStorage.setItem('userBookings', JSON.stringify(updatedAllBookings));
      
      // Refresh bookings display
      const transformedBookings = updatedBookings.map(booking => ({
        id: booking.id,
        title: booking.trip.bus?.busNumber || booking.trip.bus?.busModel || 'Express Bus',
        date: new Date(booking.bookingDate).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric'
        }),
        passengers: booking.passenger.additionalPassenger.fullName ? 2 : 1,
        price: typeof booking.trip.price === 'string' 
          ? parseInt(booking.trip.price.replace(/[^0-9]/g, '')) 
          : parseInt(booking.trip.price) || 0,
        route: `${booking.trip.from} - ${booking.trip.to}`,
        time: booking.trip.departureTime,
        status: booking.status === 'confirmed' ? 'Confirmed' : 'Pending',
        fullBooking: booking
      }));
      
      setBookings(transformedBookings);
      setFilteredBookings(transformedBookings);
      
      alert('Booking cancelled successfully');
    }
  };

  const handleSaveEditedBooking = (updatedBooking) => {
    const userToken = localStorage.getItem('userToken');
    const bookingKey = `userBookings_${userToken}`;
    const sessionBookings = JSON.parse(localStorage.getItem(bookingKey) || '[]');
    
    // Update the booking
    const updatedBookings = sessionBookings.map(booking => 
      booking.id === updatedBooking.id ? updatedBooking : booking
    );
    localStorage.setItem(bookingKey, JSON.stringify(updatedBookings));
    
    // Update general bookings as well
    const allBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
    const updatedAllBookings = allBookings.map(booking => 
      booking.id === updatedBooking.id ? updatedBooking : booking
    );
    localStorage.setItem('userBookings', JSON.stringify(updatedAllBookings));
    
    // Refresh bookings display
    const transformedBookings = updatedBookings.map(booking => ({
      id: booking.id,
      title: booking.trip.bus?.busNumber || booking.trip.bus?.busModel || 'Express Bus',
      date: new Date(booking.bookingDate).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }),
      passengers: booking.passenger.additionalPassenger.fullName ? 2 : 1,
      price: typeof booking.trip.price === 'string' 
        ? parseInt(booking.trip.price.replace(/[^0-9]/g, '')) 
        : parseInt(booking.trip.price) || 0,
      route: `${booking.trip.from} - ${booking.trip.to}`,
      time: booking.trip.departureTime,
      status: booking.status === 'confirmed' ? 'Confirmed' : 'Pending',
      fullBooking: booking
    }));
    
    setBookings(transformedBookings);
    setFilteredBookings(transformedBookings);
    setShowEditModal(false);
    setSelectedBooking(null);
    
    alert('Booking updated successfully');
  };

  const closeModals = () => {
    setShowDetailsModal(false);
    setShowEditModal(false);
    setSelectedBooking(null);
  };

  if (isLoading) {
    return (
      <div className="bookings-container">
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', gap: '20px' }}>
          <div>Loading your bookings...</div>
          {error && (
            <>
              <div style={{ color: 'red', textAlign: 'center' }}>
                {error}
              </div>
              <button 
                onClick={refreshBookings}
                style={{ 
                  padding: '10px 20px', 
                  backgroundColor: '#007bff', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '5px', 
                  cursor: 'pointer' 
                }}
              >
                Retry
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <span role="img" aria-label="bus">🚌</span> Intercity Bus
        </div>
        <ul className="nav-links">
          <li><button onClick={() => navigate('/search-trips')} className="nav-button">Search Trips</button></li>
          <li className="active">My Bookings</li>
          <li><button onClick={() => navigate('/support')} className="nav-button">Support</button></li>
        </ul>
        <div className="nav-icons">
          {/* <span role="img" aria-label="bell">🔔</span> */}
          <div className="user-menu">
            {/* <span role="img" aria-label="profile">👤</span> */}
            {user && (
              <div className="user-info">
            {/* <span role="img" aria-label="profile">👤</span> */}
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

      {/* Page Title */}
      <div className="page-title">Manage my booking</div>

      <div className="main-content">
        {/* Profile Section */}
        <div className="profile-section">
          <div className="profile-card">
            <img
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
              alt="Profile"
              className="profile-avatar"
            />
            <div className="profile-info">
              <h3 className="profile-name">{user ? `${user.name}` : 'Ahmed Idris'}</h3>
              <p className="profile-email">{user ? user.email : 'Ahmed998@email.'}</p>
              <span className="customer-badge">Customer</span>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="stats-row">
            <div className="stat-card my-bookings">
              <div className="stat-icon">📘</div>
              <div className="stat-info">
                <h4>My Bookings</h4>
              </div>
            </div>
            <div className="stat-card total-bookings">
              <div className="stat-icon">�</div>
              <div className="stat-info">
                <h4>Total Bookings</h4>
                <p>{bookings.length}</p>
              </div>
            </div>
            <div className="stat-card upcoming">
              <div className="stat-icon">⏰</div>
              <div className="stat-info">
                <h4>Upcoming</h4>
                <p>{upcomingBookings}</p>
              </div>
            </div>
            <div className="stat-card support" onClick={() => navigate('/support')}>
              <div className="stat-icon">❓</div>
              <div className="stat-info">
                <h4>Support</h4>
                <p>Help Center</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bookings List Section */}
        <div className="bookings-list-section">
          <div className="bookings-header">
            <select 
              className="filter-dropdown"
              value={filter}
              onChange={(e) => handleFilterChange(e.target.value)}
            >
              <option value="all">All Bookings</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
            </select>

            <div className="view-buttons">
              <button className="view-btn list-view">📋</button>
              <button className="view-btn calendar-view">📅</button>
            </div>
          </div>

          <div className="bookings-list">
            {filteredBookings.length === 0 ? (
              <div className="no-bookings">
                <p>No bookings found.</p>
                <button onClick={() => navigate('/search-trips')} className="search-btn">
                  Search for trips
                </button>
              </div>
            ) : (
              filteredBookings.map((booking) => (
                <div key={booking.id} className={`booking-card ${booking.status.toLowerCase()}`}>
                  <div className="booking-main">
                    <div className="booking-title">{booking.title}</div>
                    <div className="booking-details">
                      <div className="booking-info-row">
                        <span className="booking-date">📅 {booking.date}</span>
                        <span className="booking-passengers">👥 {booking.passengers} Passenger{booking.passengers > 1 ? 's' : ''}</span>
                        <span className="booking-price">SDG {booking.price}</span>
                      </div>
                      <div className="booking-route">{booking.route}</div>
                      <div className="booking-departure">Departure: {booking.time}</div>
                    </div>
                  </div>
                  
                  <div className="booking-status-section">
                    <div className={`status-badge ${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </div>
                    <div className="booking-actions">
                      <button 
                        onClick={() => handleViewDetails(booking)}
                        className="action-btn view-btn"
                        title="View Details"
                      >
                        👁️
                      </button>
                      <button 
                        onClick={() => handleEditBooking(booking)}
                        className="action-btn edit-btn"
                        title="Edit Booking"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleCancelBooking(booking.id)}
                        className="action-btn cancel-btn"
                        title="Cancel Booking"
                      >
                        ❌
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <BookingDetailsModal
        booking={selectedBooking}
        isOpen={showDetailsModal}
        onClose={closeModals}
        onEdit={handleEditBooking}
      />
      
      <EditBookingModal
        booking={selectedBooking}
        isOpen={showEditModal}
        onClose={closeModals}
        onSave={handleSaveEditedBooking}
      />
    </div>
  );
}

export default MyBookings;