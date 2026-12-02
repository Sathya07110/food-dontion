const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    vehicleType: {
      type: String,
      enum: ['Bike', 'Scooter', 'Car', 'Van', 'Truck', 'On Foot'],
      default: 'Bike',
    },
    vehicleNumber: { type: String, default: '' },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodLocation', default: null },
    serviceArea: { type: String, default: '' },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'On Duty', 'Offline'],
      default: 'Available',
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Volunteer', volunteerSchema);
