import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Payment.css";
import ProfileHeader from "../Components/ProfileHeader.js";

const Payment = () => {
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [paymentData, setPaymentData] = useState({
    cardholderName: '',
    cardNumber: '',
    expirationDate: '',
    securityCode: '',
    currency: 'SDG'
  });

  useEffect(() => {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userData = localStorage.getItem('userData');
    const bookingData = localStorage.getItem('currentBooking');
    
    if (!isLoggedIn || !userData) {
      // Redirect to login if not authenticated
      navigate('/login');
      return;
    }

    if (!bookingData) {
      // Redirect back to search if no booking found
      navigate('/search-trips');
      return;
    }

    try {
      setUser(JSON.parse(userData));
      const parsedBooking = JSON.parse(bookingData);
      setBooking(parsedBooking);
      setIsLoading(false);
    } catch (error) {
      console.error('Error parsing data:', error);
      navigate('/search-trips');
    }
  }, [navigate, bookingId]);

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentBooking');
    
    // Redirect to login
    navigate('/login');
  };

  const handleBackToBooking = () => {
    if (booking) {
      navigate(`/booking/${booking.trip.id}`);
    }
  };

  const handleInputChange = (field, value) => {
    setPaymentData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!paymentData.cardholderName || !paymentData.cardNumber || 
        !paymentData.expirationDate || !paymentData.securityCode) {
      alert('Please fill in all payment details');
      return;
    }

    // Get current session token
    const userToken = localStorage.getItem('userToken');
    
    // Update booking status with session token
    const updatedBooking = {
      ...booking,
      status: 'confirmed',
      paymentDate: new Date().toISOString(),
      paymentMethod: 'credit_card',
      sessionToken: userToken,
      confirmedDate: new Date().toISOString()
    };

    // Save to user bookings with session token as key
    const bookingKey = `userBookings_${userToken}`;
    const existingBookings = JSON.parse(localStorage.getItem(bookingKey) || '[]');
    existingBookings.push(updatedBooking);
    localStorage.setItem(bookingKey, JSON.stringify(existingBookings));

    // Also maintain a general userBookings for backward compatibility
    const allBookings = JSON.parse(localStorage.getItem('userBookings') || '[]');
    allBookings.push(updatedBooking);
    localStorage.setItem('userBookings', JSON.stringify(allBookings));

    // Clear current booking
    localStorage.removeItem('currentBooking');

    // Show success message and redirect
    alert('Payment successful! Your booking is confirmed.');
    navigate('/my-bookings');
  };

  if (isLoading) {
    return (
      <div className="payment-container">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          Loading...
        </div>
      </div>
    );
  }
  return (
    <div className="payment-container">
      <header className="navbar">
        <div className="logo">🚌 Intercity bus</div>
        <nav>
          <button onClick={() => navigate('/search-trips')} className="nav-link">Search</button>
          <button onClick={handleBackToBooking} className="nav-link">Back to Booking</button>
          <a href="/support">Support</a>
        </nav>
        <div className="nav-icons">
          <div className="user-menu">
            {/* <span role="img" aria-label="profile">👤</span> */}
            {user && (
              <div className="user-info">
                {/* <span>Hi, {user.firstName}!</span> */}
                <ProfileHeader
                            user={user}
                            />
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="payment-content">
        {/* Left Section */}
        <div className="order-summary">
          <h3>Order No: <span>{booking?.orderNumber}</span></h3>
          
          {booking && (
            <div className="booking-summary">
              <div className="trip-info">
                <h4>Trip Details</h4>
                <div className="route">
                  <p><strong>{booking.trip.from}</strong> → <strong>{booking.trip.to}</strong></p>
                  <p>{booking.trip.departureTime} - {booking.trip.arrivalTime}</p>
                  <p>{booking.trip.bus?.busNumber || booking.trip.bus?.busModel || 'Express Bus'} • {booking.trip.type || 'Standard'}</p>
                </div>
              </div>
              
              <div className="passenger-info">
                <h4>Passenger</h4>
                <p>{booking.passenger.primaryPassenger.fullName}</p>
                {booking.passenger.additionalPassenger.fullName && (
                  <p>{booking.passenger.additionalPassenger.fullName}</p>
                )}
              </div>
            </div>
          )}
          
          <div className="currency-select">
            <label htmlFor="currency">Currency:</label>
            <select 
              id="currency" 
              value={paymentData.currency}
              onChange={(e) => handleInputChange('currency', e.target.value)}
            >
              <option value="SDG">SDG</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          
          <div className="order-details">
            <p>Ticket <span>{booking?.trip.price}</span></p>
            <hr />
            <p className="total">Total <span>{booking?.trip.price}</span></p>
          </div>
        </div>

        {/* Right Section */}
        <div className="payment-form">
          <div className="card-logos">
            <span className="visa">VISA</span>
            <span className="mastercard">MasterCard</span>
          </div>

          <form onSubmit={handlePaymentSubmit}>
            <input 
              type="text" 
              placeholder="Cardholder Name" 
              value={paymentData.cardholderName}
              onChange={(e) => handleInputChange('cardholderName', e.target.value)}
              required 
            />
            <input 
              type="text" 
              placeholder="Card Number" 
              value={paymentData.cardNumber}
              onChange={(e) => handleInputChange('cardNumber', e.target.value)}
              maxLength="16"
              required 
            />

            <div className="row">
              <input 
                type="text" 
                placeholder="MM/YY" 
                value={paymentData.expirationDate}
                onChange={(e) => handleInputChange('expirationDate', e.target.value)}
                maxLength="5"
                required 
              />
              <input 
                type="text" 
                placeholder="CVV" 
                value={paymentData.securityCode}
                onChange={(e) => handleInputChange('securityCode', e.target.value)}
                maxLength="3"
                required 
              />
            </div>

            <button type="submit">Pay Now - {booking?.trip.price}</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Payment;