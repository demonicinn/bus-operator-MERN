import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./SearchTrips.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function SearchTrips() {
  const navigate = useNavigate();
  const { user, logout, loading } = useAuth();
  const [searchForm, setSearchForm] = useState({
    from: '',
    to: '',
    date: ''
  });
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [availableRoutes, setAvailableRoutes] = useState({
    origins: [],
    destinations: []
  });
  const [recentBuses, setRecentBuses] = useState([]);

  // Initialize component
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      // Load recent approved buses
      const recentResponse = await api.bus.getRecentBuses();
      if (recentResponse.success) {
        setRecentBuses(recentResponse.data);
      }

      // Load available routes from approved schedules
      const schedulesResponse = await api.schedule.getApprovedSchedules();
      if (schedulesResponse.success) {
        const schedules = schedulesResponse.data;
        const origins = [...new Set(schedules.map(s => s.from))];
        const destinations = [...new Set(schedules.map(s => s.to))];
        setAvailableRoutes({ origins, destinations });
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchForm(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear search error when user changes input
    if (searchError) setSearchError('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!searchForm.from || !searchForm.to || !searchForm.date) {
      setSearchError('Please fill in all search fields');
      return;
    }

    if (searchForm.from === searchForm.to) {
      setSearchError('Origin and destination cannot be the same');
      return;
    }

    // Check if date is not in the past
    const selectedDate = new Date(searchForm.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setSearchError('Please select a future date');
      return;
    }

    setIsSearching(true);
    setSearchError('');
    setSearchResults([]);

    try {
      const response = await api.bus.searchBuses(
        searchForm.from,
        searchForm.to,
        searchForm.date
      );

      if (response.success) {
        setSearchResults(response.data);
        if (response.data.length === 0) {
          setSearchError('No buses found for this route and date. Please try different criteria.');
        }
      } else {
        setSearchError(response.error || 'Search failed. Please try again.');
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('Failed to search buses. Please check your connection and try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleBookTrip = (schedule) => {
    // Save selected schedule to localStorage for access in booking page
    localStorage.setItem('selectedSchedule', JSON.stringify(schedule));
    
    // Navigate to booking page with schedule ID
    navigate(`/booking/${schedule._id}`);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const calculateDuration = (departure, arrival) => {
    const dep = new Date(departure);
    const arr = new Date(arrival);
    const diffMs = arr - dep;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Set default date to today
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setSearchForm(prev => ({ ...prev, date: today }));
  }, []);

  if (loading) {
    return (
      <div className="search-container">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="search-container">
      {/* Header */}
      <header className="search-header">
        <div className="header-left">
          <h1>🚌 Bus Booking System</h1>
        </div>
        <div className="header-right">
          {/* <span>Welcome, {user?.name || user?.email || 'Customer'}</span> */}
          <ProfileHeader
                  user={user}
                  />
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="nav-tabs">
        <button className="tab active">Search Trips</button>
        <button className="tab" onClick={() => navigate('/my-bookings')}>
          My Bookings
        </button>
        <button className="tab" onClick={() => navigate('/support')}>
          Support
        </button>
      </nav>

      {/* Search Form */}
      <div className="search-form-container">
        <form onSubmit={handleSearch} className="search-form">
          <div className="form-row">
            <div className="form-group">
              <label>From</label>
              <select
                name="from"
                value={searchForm.from}
                onChange={handleInputChange}
                required
                disabled={isSearching}
              >
                <option value="">Select origin</option>
                {availableRoutes.origins.map((origin, index) => (
                  <option key={index} value={origin}>
                    {origin}
                  </option>
                ))}
              </select>
            </div>

            <div className="swap-button">
              <button
                type="button"
                onClick={() => {
                  setSearchForm(prev => ({
                    ...prev,
                    from: prev.to,
                    to: prev.from
                  }));
                }}
                disabled={isSearching}
              >
                ⇄
              </button>
            </div>

            <div className="form-group">
              <label>To</label>
              <select
                name="to"
                value={searchForm.to}
                onChange={handleInputChange}
                required
                disabled={isSearching}
              >
                <option value="">Select destination</option>
                {availableRoutes.destinations.map((destination, index) => (
                  <option key={index} value={destination}>
                    {destination}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={searchForm.date}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                required
                disabled={isSearching}
              />
            </div>

            <button type="submit" className="search-btn" disabled={isSearching}>
              {isSearching ? '🔄 Searching...' : '🔍 Search'}
            </button>
          </div>
        </form>

        {searchError && (
          <div className="error-message">
            {searchError}
          </div>
        )}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="search-results">
          <h3>Available Trips ({searchResults.length} found)</h3>
          <div className="trips-list">
            {searchResults.map((schedule, index) => (
              <div key={schedule._id || index} className="trip-card">
                <div className="trip-time">
                  <div className="departure">
                    <span className="time">{formatTime(schedule.departureDate)}</span>
                    <span className="location">{schedule.from}</span>
                  </div>
                  <div className="duration">
                    <span>{calculateDuration(schedule.departureDate, schedule.arrivalDate)}</span>
                    <div className="route-line"></div>
                  </div>
                  <div className="arrival">
                    <span className="time">{formatTime(schedule.arrivalDate)}</span>
                    <span className="location">{schedule.to}</span>
                  </div>
                </div>

                <div className="trip-details">
                  <div className="bus-info">
                    <h4>{schedule.busId?.busModel || 'Bus'}</h4>
                    <p>Bus #{schedule.busId?.busNumber || 'N/A'}</p>
                    <p>Operator: {schedule.busId?.createdBy?.name || 'Unknown'}</p>
                  </div>

                  <div className="bus-features">
                    {schedule.busId?.features?.ac && <span className="feature">❄️ AC</span>}
                    {schedule.busId?.features?.wifi && <span className="feature">📶 WiFi</span>}
                    {schedule.busId?.features?.gps && <span className="feature">📍 GPS</span>}
                    {schedule.busId?.features?.usbCharging && <span className="feature">🔌 USB</span>}
                  </div>

                  <div className="seats-info">
                    <span className="available-seats">
                      {schedule.availableSeats} seats available
                    </span>
                    <span className="total-seats">
                      of {schedule.totalSeats} total
                    </span>
                  </div>
                </div>

                <div className="trip-price">
                  <div className="price">
                    <span className="currency">SDG</span>
                    <span className="amount">{schedule.price}</span>
                  </div>
                  <button 
                    className="book-btn"
                    onClick={() => handleBookTrip(schedule)}
                    disabled={schedule.availableSeats === 0}
                  >
                    {schedule.availableSeats === 0 ? 'Fully Booked' : 'Book Now'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Buses Section */}
      {recentBuses.length > 0 && searchResults.length === 0 && (
        <div className="recent-buses">
          <h3>Recently Added Buses</h3>
          <div className="buses-grid">
            {recentBuses.map((bus, index) => (
              <div key={bus._id || index} className="bus-card">
                <h4>{bus.busModel}</h4>
                <p>Bus #{bus.busNumber}</p>
                <p>Capacity: {bus.seatingCapacity} seats</p>
                <p>Year: {bus.manufactureYear}</p>
                <p>Operator: {bus.createdBy?.name || 'Unknown'}</p>
                <div className="bus-features">
                  {bus.features?.ac && <span className="feature">❄️ AC</span>}
                  {bus.features?.wifi && <span className="feature">📶 WiFi</span>}
                  {bus.features?.gps && <span className="feature">📍 GPS</span>}
                  {bus.features?.usbCharging && <span className="feature">🔌 USB</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No results message */}
      {!isSearching && searchResults.length === 0 && searchForm.from && searchForm.to && searchForm.date && (
        <div className="no-results">
          <h3>No trips found</h3>
          <p>Try searching for different cities or dates.</p>
        </div>
      )}
    </div>
  );
}

export default SearchTrips;