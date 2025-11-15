import React from "react";
import "./BookingDetailsModal.css";

function BookingDetailsModal({ booking, isOpen, onClose, onEdit }) {
  console.log('BookingDetailsModal - isOpen:', isOpen, 'booking:', booking);
  
  if (!isOpen || !booking || !booking.trip) {
    console.log('Modal not showing - conditions:', { isOpen, hasBooking: !!booking, hasTrip: booking?.trip });
    return null;
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Booking Details</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* Order Information */}
          <div className="detail-section">
            <h3>Order Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">Order Number:</span>
                <span className="value">{booking.orderNumber || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="label">Booking Date:</span>
                <span className="value">{formatDate(booking.bookingDate)}</span>
              </div>
              <div className="detail-item">
                <span className="label">Status:</span>
                <span className={`value status ${booking.status === 'confirmed' ? 'confirmed' : 'pending'}`}>
                  {booking.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Trip Information */}
          <div className="detail-section">
            <h3>Trip Information</h3>
            <div className="trip-details">
              <div className="route-info">
                <div className="departure-info">
                  <h4>{booking.trip?.departureTime || 'N/A'}</h4>
                  <p>{booking.trip?.from || 'N/A'}</p>
                </div>
                <div className="duration-info">
                  <span>{booking.trip?.duration || 'N/A'}</span>
                  <div className="route-line">→</div>
                </div>
                <div className="arrival-info">
                  <h4>{booking.trip?.arrivalTime || 'N/A'}</h4>
                  <p>{booking.trip?.to || 'N/A'}</p>
                </div>
              </div>
              <div className="bus-details">
                <div className="detail-item">
                  <span className="label">Bus Company:</span>
                  <span className="value">{booking.trip?.bus?.busNumber || booking.trip?.bus?.busModel || 'Express Bus'}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Bus Type:</span>
                  <span className="value">{booking.trip?.type || 'Standard'}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Rating:</span>
                  <span className="value">⭐ {booking.trip?.rating || '4.2'}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Price:</span>
                  <span className="value price">SDG{booking.trip?.price || '200'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Information */}
          <div className="detail-section">
            <h3>Passenger Information</h3>
            <div className="passenger-details">
              <div className="passenger-card">
                <h4>Primary Passenger</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Name:</span>
                    <span className="value">{booking.passenger?.primaryPassenger?.fullName || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Age:</span>
                    <span className="value">{booking.passenger?.primaryPassenger?.age || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Gender:</span>
                    <span className="value">{booking.passenger?.primaryPassenger?.gender || 'N/A'}</span>
                  </div>
                  {booking.passenger?.primaryPassenger?.phone && (
                    <div className="detail-item">
                      <span className="label">Phone:</span>
                      <span className="value">{booking.passenger.primaryPassenger.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {booking.passenger?.additionalPassenger?.fullName && (
                <div className="passenger-card">
                  <h4>Additional Passenger</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="label">Name:</span>
                      <span className="value">{booking.passenger.additionalPassenger.fullName}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Age:</span>
                      <span className="value">{booking.passenger.additionalPassenger.age || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Gender:</span>
                      <span className="value">{booking.passenger.additionalPassenger.gender || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="detail-section">
            <h3>Contact Information</h3>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="label">Email:</span>
                <span className="value">{booking.passenger?.contact?.email || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="label">Phone:</span>
                <span className="value">{booking.passenger?.contact?.phone || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          {booking.paymentDate && (
            <div className="detail-section">
              <h3>Payment Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="label">Payment Date:</span>
                  <span className="value">{formatDate(booking.paymentDate)}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Payment Method:</span>
                  <span className="value">{booking.paymentMethod || 'Credit Card'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
          {booking.status === 'confirmed' && (
            <button className="btn-primary" onClick={() => onEdit(booking)}>
              Edit Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookingDetailsModal;