import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";
import "./SearchTrips.css";
import ProfileHeader from "../Components/ProfileHeader.js";

function SearchTrips() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [searchData, setSearchData] = useState({
    from: '',
    to: '',
    date: ''
  });
  const [trips, setTrips] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDestinations, setIsLoadingDestinations] = useState(true);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    loadAvailableDestinations();
  }, []);

  const loadAvailableDestinations = async () => {
    try {
      setIsLoadingDestinations(true);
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
      setIsLoadingDestinations(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!searchData.from || !searchData.to || !searchData.date) {
      setError('Please fill in all search fields');
      return;
    }

    if (searchData.from === searchData.to) {
      setError('Departure and destination cities cannot be the same');
      return;
    }

    // Validate selected date is not in the past
    const selectedDate = new Date(searchData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time for date comparison
    
    if (selectedDate < today) {
      setError('Please select a future date');
      return;
    }

    setIsLoading(true);
    setError('');
    setSearched(true);

    try {
      console.log('Searching trips with:', searchData);
      
      // Get all approved schedules and filter client-side for better control
      const response = await api.schedule.getApprovedSchedules();
      
      if (response.success) {
        const allSchedules = response.data || [];
        console.log('All approved schedules:', allSchedules.length);
        
        // Filter schedules based on search criteria
        const matchingSchedules = allSchedules.filter(schedule => {
          // Check route match
          const routeMatch = schedule.from.toLowerCase() === searchData.from.toLowerCase() && 
                            schedule.to.toLowerCase() === searchData.to.toLowerCase();
          
          // Check date match
          const scheduleDate = new Date(schedule.departureDate || schedule.departureTime);
          const searchDate = new Date(searchData.date);
          const dateMatch = scheduleDate.toDateString() === searchDate.toDateString();
          
          // Check if departure time is in the future
          const currentTime = new Date();
          const isFuture = scheduleDate > currentTime;
          
          return routeMatch && dateMatch && isFuture;
        });
        
        console.log(`Found ${matchingSchedules.length} matching schedules`);
        
        // Convert schedules to trip format for display
        const trips = matchingSchedules.map(schedule => ({
          _id: schedule._id,
          schedule: schedule,
          bus: schedule.busId,
          from: schedule.from,
          to: schedule.to,
          departureTime: schedule.departureDate || schedule.departureTime,
          arrivalTime: schedule.arrivalDate || schedule.arrivalTime,
          price: schedule.price,
          bookedSeats: (schedule.totalSeats || 0) - (schedule.availableSeats || 0),
          availableSeats: schedule.availableSeats || 0
        }));
        
        setTrips(trips);
        console.log('Processed trips:', trips);
      } else {
        setError(response.error || 'Failed to search trips');
        setTrips([]);
      }
    } catch (error) {
      console.error('Error searching trips:', error);
      setError('Failed to search trips. Please try again.');
      setTrips([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookTrip = (trip) => {
    // Clean the trip data to avoid circular references and complex objects
    const cleanTrip = {
      _id: trip._id,
      from: trip.from,
      to: trip.to,
      departureTime: trip.departureTime,
      arrivalTime: trip.arrivalTime,
      price: trip.price,
      availableSeats: trip.availableSeats,
      bus: trip.bus ? {
        _id: trip.bus._id,
        busNumber: trip.bus.busNumber,
        busModel: trip.bus.busModel,
        seatingCapacity: trip.bus.seatingCapacity,
        features: trip.bus.features
      } : null,
      schedule: trip.schedule ? {
        _id: trip.schedule._id,
        price: trip.schedule.price,
        totalSeats: trip.schedule.totalSeats,
        availableSeats: trip.schedule.availableSeats
      } : null
    };
    
    // Save cleaned trip to localStorage for access in booking page
    localStorage.setItem('selectedTrip', JSON.stringify(cleanTrip));
    
    // Navigate to booking page
    navigate('/booking');
  };

  const formatDateTime = (dateTimeString) => {
    return new Date(dateTimeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateDuration = (departure, arrival) => {
    const departureTime = new Date(departure);
    const arrivalTime = new Date(arrival);
    const diffMs = arrivalTime - departureTime;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  return (
    <div className="search-container">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <span role="img" aria-label="bus">🚌</span> Intercity Bus
        </div>
        <ul className="nav-links">
          <li className="active">Search Trips</li>
          <li><button onClick={() => navigate('/my-bookings')} className="nav-button">My Bookings</button></li>
          <li><button onClick={() => navigate('/support')} className="nav-button">Support</button></li>
        </ul>
        <div className="nav-icons">
          <div className="user-menu">
            {user && (
              <div className="user-info">
                {/* <span>Hi, {user.name || user.firstName || user.email?.split('@')[0]}!</span> */}
                <ProfileHeader
                  user={user}
                  />
                <button onClick={logout} className="logout-btn">Logout</button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Search Form */}
      <div className="search-header">
        <h1>Search</h1>
        {isLoadingDestinations ? (
          <div className="loading-destinations">
            <div className="loading-spinner">🔄</div>
            <p>Loading available destinations...</p>
          </div>
        ) : (
          <div className="search-form-container">
            <form onSubmit={handleSearch} className="search-form-horizontal">
              <div className="search-field">
                <label>From</label>
                <div className="input-with-icon">
                  <span className="input-icon">📍</span>
                  <select
                    name="from"
                    value={searchData.from}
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
              </div>

              <div className="search-field">
                <label>To</label>
                <div className="input-with-icon">
                  <span className="input-icon">📍</span>
                  <select
                    name="to"
                    value={searchData.to}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                  >
                    <option value="">Select destination city</option>
                    {destinations
                      .filter(destination => destination !== searchData.from)
                      .map((destination) => (
                        <option key={destination} value={destination}>
                          {destination}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="search-field">
                <label>Departure</label>
                <div className="input-with-icon">
                  <span className="input-icon">📅</span>
                  <input
                    type="date"
                    name="date"
                    value={searchData.date}
                    onChange={handleInputChange}
                    required
                    disabled={isLoading}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="search-field">
                <label>Passengers</label>
                <div className="input-with-icon">
                  <span className="input-icon">👥</span>
                  <select 
                    name="passengers" 
                    defaultValue="1"
                    disabled={isLoading}
                  >
                    <option value="1">1 Passenger</option>
                    <option value="2">2 Passengers</option>
                    <option value="3">3 Passengers</option>
                    <option value="4">4 Passengers</option>
                  </select>
                </div>
              </div>

              <div className="search-field">
                <button type="submit" disabled={isLoading || isLoadingDestinations} className="search-btn-primary">
                  {isLoading ? 'Searching...' : 'Search'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Results Section */}
      {searched && (
        <div className="results-container">
          <div className="results-header-bar">
            <div className="results-count">
              <strong>{isLoading ? 'Searching...' : `${trips.length} buses`}</strong>
              <span>found for your search</span>
            </div>
            <div className="sort-options">
              <span>Sort by:</span>
              <button className="sort-btn active">Price</button>
            </div>
          </div>

          {/* Trip Results */}
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner">🔄</div>
              <p>Searching for available trips...</p>
            </div>
          ) : trips.length > 0 ? (
            <div className="trip-results-list">
              {trips.map((trip) => {
                const bus = trip.bus || trip.schedule?.busId;
                const schedule = trip.schedule;
                const totalSeats = bus?.seatingCapacity || schedule?.totalSeats || 0;
                const availableSeats = schedule?.availableSeats || 0;
                const isAvailable = availableSeats > 0;
                
                return (
                  <div className="trip-result-card" key={trip._id}>
                    <div className="trip-image-section">
                      <div className="bus-icon">🚌</div>
                    </div>
                    
                    <div className="trip-details-section">
                      <div className="time-route-info">
                        <div className="departure-info">
                          <h3>{formatDateTime(trip.departureTime)}</h3>
                          <p>{trip.from}</p>
                        </div>
                        <div className="journey-duration">
                          <span className="duration-text">
                            {calculateDuration(trip.departureTime, trip.arrivalTime)}
                          </span>
                        </div>
                        <div className="arrival-info">
                          <h3>{formatDateTime(trip.arrivalTime)}</h3>
                          <p>{trip.to}</p>
                        </div>
                      </div>
                      
                      <div className="bus-company-info">
                        <strong>{bus?.busNumber || 'Express Bus'}</strong>
                        <div className="bus-features-rating">
                          <span className="rating">⭐ 4.2</span>
                          <div className="features-list">
                            {bus?.features?.ac && <span>AC</span>}
                            {bus?.features?.wifi && <span>WiFi</span>}
                            <span>{isAvailable ? `${availableSeats} seats left` : 'Full'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="trip-price-section">
                      <div className="price-display">
                        <h3>SDG{trip.price || schedule?.price || '200'}</h3>
                        <p className="price-note">per person</p>
                      </div>
                      <button 
                        className={`book-button ${!isAvailable ? 'disabled' : ''}`}
                        onClick={() => isAvailable && handleBookTrip(trip)}
                        disabled={!isAvailable}
                      >
                        {isAvailable ? 'Book' : 'Full'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : searched && !isLoading ? (
            <div className="no-results">
              <div className="no-results-icon">🚌</div>
              <h3>No trips found</h3>
              <p>Try adjusting your search criteria or check back later for new trips.</p>
            </div>
          ) : null}

          {/* Pagination */}
          {trips.length > 0 && (
            <div className="pagination">
              <button className="pagination-btn">Previous</button>
              <button className="pagination-btn active">1</button>
              <button className="pagination-btn">2</button>
              <button className="pagination-btn">3</button>
              <button className="pagination-btn">Next</button>
            </div>
          )}
        </div>
      )}

      {/* Initial State */}
      {!searched && !isLoading && (
        <div className="welcome-section">
          <div className="welcome-content">
            <h2>Find Your Perfect Trip</h2>
            <p>Search through hundreds of bus routes to find the best trip for you.</p>
            <div className="features-grid">
              <div className="feature">
                <span className="feature-icon">💺</span>
                <h4>Comfortable Seating</h4>
                <p>Enjoy spacious and comfortable seats on all our buses</p>
              </div>
              <div className="feature">
                <span className="feature-icon">📱</span>
                <h4>Easy Booking</h4>
                <p>Book your tickets online in just a few clicks</p>
              </div>
              <div className="feature">
                <span className="feature-icon">🕒</span>
                <h4>On-Time Service</h4>
                <p>Reliable schedules with real-time tracking</p>
              </div>
              <div className="feature">
                <span className="feature-icon">💳</span>
                <h4>Secure Payment</h4>
                <p>Safe and secure payment processing</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchTrips;