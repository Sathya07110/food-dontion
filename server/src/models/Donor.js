const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    donorName: { type: String, required: true, trim: true },
    donorType: {
      type: String,
      enum: ['Restaurant', 'Hotel', 'Event Organizer', 'Supermarket', 'Individual'],
      default: 'Restaurant',
    },
    contactPerson: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: '' },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodLocation', default: null },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Donor', donorSchema);
