const mongoose = require('mongoose');

const foodLocationSchema = new mongoose.Schema(
  {
    city: { type: String, required: true, trim: true },
    zone: { type: String, required: true, trim: true },
    areaName: { type: String, required: true, trim: true },
    pincode: { type: String, default: '' },
    hubAddress: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FoodLocation', foodLocationSchema);
