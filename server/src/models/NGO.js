const mongoose = require('mongoose');

const ngoSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    ngoName: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: '' },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodLocation', default: null },
    servingCapacity: { type: Number, default: 100 },
    focusArea: { type: String, default: 'Community Hunger Relief' },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NGO', ngoSchema);
