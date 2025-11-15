const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  busNumber: { type: String, required: true, unique: true },
  busModel: { type: String, required: true },
  seatingCapacity: { type: Number, required: true },
  manufactureYear: { type: Number, required: true },
  licensePlate: { type: String, required: true, unique: true },

  registration_number: { type: String, required: true, unique: true },
  registration_expiry_date: { type: Date, required: true },
  engine_condition: { type: String, required: true },
  gear_condition: { type: String, required: true },
  aircon_condition: { type: String, required: true },
  interior_condition: { type: String, required: true },

  features: {
    ac: { type: Boolean, default: false },
    wifi: { type: Boolean, default: false },
    gps: { type: Boolean, default: false },
    usbCharging: { type: Boolean, default: false },
    entertainment: { type: Boolean, default: false },
    wheelChairAccess: { type: Boolean, default: false }
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'approved', 'declined'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bus', busSchema);