import React from "react";

function BookingCard({ 
  id, 
  title, 
  date, 
  passengers, 
  price, 
  route, 
  time, 
  status, 
  fullBooking,
  onViewDetails,
  onEdit,
  onCancel 
}) {
  const confirmed = status === "Confirmed";

  const handleViewClick = () => {
    if (onViewDetails) {
      onViewDetails(fullBooking || { id, title, date, passengers, price, route, time, status });
    }
  };

  const handleEditClick = () => {
    if (onEdit) {
      onEdit(fullBooking || { id, title, date, passengers, price, route, time, status });
    }
  };

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel(id);
    }
  };

  return (
    <div className={`booking-card ${confirmed ? "confirmed" : "completed"}`}>
      <div className="booking-info">
        <h4>{title}</h4>
        <p>
          📅 {date} • 👥 {passengers} Passenger{passengers > 1 ? "s" : ""} • SDG{" "}
          {price}
        </p>
        <p>{route}</p>
      </div>

      <div className="booking-actions">
        <span className={`status ${confirmed ? "green" : "gray"}`}>
          {status}
        </span>
        <button 
          onClick={handleViewClick}
          title="View Details"
          className="action-btn view-btn"
        >
          👁️
        </button>
        <button 
          onClick={handleEditClick}
          title="Edit Booking"
          className="action-btn edit-btn"
        >
          ✏️
        </button>
        <button 
          onClick={handleCancelClick}
          title="Cancel Booking"
          className="action-btn cancel-btn"
        >
          ❌
        </button>
      </div>

      <div className="booking-time">Departure: {time}</div>
    </div>
  );
}

export default BookingCard;