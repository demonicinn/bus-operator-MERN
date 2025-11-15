import React, { useState, useEffect } from "react";
import "./EditBookingModal.css";

function EditBookingModal({ booking, isOpen, onClose, onSave }) {
  const [editedData, setEditedData] = useState({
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

  // Update editedData when booking changes
  useEffect(() => {
    if (booking?.passenger) {
      setEditedData({
        primaryPassenger: {
          fullName: booking.passenger.primaryPassenger?.fullName || '',
          age: booking.passenger.primaryPassenger?.age || '',
          gender: booking.passenger.primaryPassenger?.gender || '',
          phone: booking.passenger.primaryPassenger?.phone || ''
        },
        additionalPassenger: {
          fullName: booking.passenger.additionalPassenger?.fullName || '',
          age: booking.passenger.additionalPassenger?.age || '',
          gender: booking.passenger.additionalPassenger?.gender || ''
        },
        contact: {
          email: booking.passenger.contact?.email || '',
          phone: booking.passenger.contact?.phone || ''
        }
      });
    }
  }, [booking]);

  if (!isOpen || !booking || !booking.trip) return null;

  const handleInputChange = (section, field, value) => {
    setEditedData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    // Basic validation
    if (!editedData.primaryPassenger.fullName || !editedData.primaryPassenger.age) {
      alert('Please fill in primary passenger details');
      return;
    }

    if (!editedData.contact.email || !editedData.contact.phone) {
      alert('Please fill in contact details');
      return;
    }

    // Create updated booking
    const updatedBooking = {
      ...booking,
      passenger: editedData,
      lastModified: new Date().toISOString()
    };

    onSave(updatedBooking);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content edit-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Booking</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* Trip Info (Read-only) */}
          <div className="detail-section">
            <h3>Trip Information (Cannot be changed)</h3>
            <div className="trip-summary">
              <div className="route-display">
                <span className="route-text">
                  {booking.trip?.from || 'N/A'} → {booking.trip?.to || 'N/A'}
                </span>
                <span className="time-text">
                  {booking.trip?.departureTime || 'N/A'} - {booking.trip?.arrivalTime || 'N/A'}
                </span>
                <span className="bus-text">
                  {booking.trip?.bus?.busNumber || booking.trip?.bus?.busModel || 'Express Bus'} • {booking.trip?.type || 'Standard'}
                </span>
              </div>
            </div>
          </div>

          {/* Editable Primary Passenger */}
          <div className="detail-section">
            <h3>Primary Passenger</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={editedData.primaryPassenger.fullName}
                  onChange={(e) => handleInputChange('primaryPassenger', 'fullName', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Age *</label>
                <input
                  type="number"
                  value={editedData.primaryPassenger.age}
                  onChange={(e) => handleInputChange('primaryPassenger', 'age', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Gender *</label>
                <select
                  value={editedData.primaryPassenger.gender}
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
                <label>Phone</label>
                <input
                  type="tel"
                  value={editedData.primaryPassenger.phone}
                  onChange={(e) => handleInputChange('primaryPassenger', 'phone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
          </div>

          {/* Editable Additional Passenger */}
          <div className="detail-section">
            <h3>Additional Passenger (Optional)</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={editedData.additionalPassenger.fullName}
                  onChange={(e) => handleInputChange('additionalPassenger', 'fullName', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  value={editedData.additionalPassenger.age}
                  onChange={(e) => handleInputChange('additionalPassenger', 'age', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Gender</label>
                <select
                  value={editedData.additionalPassenger.gender}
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

          {/* Editable Contact Information */}
          <div className="detail-section">
            <h3>Contact Information</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={editedData.contact.email}
                  onChange={(e) => handleInputChange('contact', 'email', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  value={editedData.contact.phone}
                  onChange={(e) => handleInputChange('contact', 'phone', e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditBookingModal;