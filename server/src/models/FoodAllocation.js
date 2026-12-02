const mongoose = require('mongoose');

const foodAllocationSchema = new mongoose.Schema(
  {
    allocationId: { type: String, unique: true, index: true },
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodDonation', required: true },
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodRequest', default: null },
    ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', default: null },
    ngoName: { type: String, required: true, trim: true },
    volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Volunteer', default: null },
    volunteerName: { type: String, default: '' },
    allocatedQuantity: { type: Number, required: true, min: 0.1 },
    peopleServed: { type: Number, default: 0 },
    pickupStatus: {
      type: String,
      enum: ['Pending', 'Picked Up', 'Cancelled'],
      default: 'Pending',
    },
    deliveryStatus: {
      type: String,
      enum: ['Pending', 'In Transit', 'Delivered', 'Failed'],
      default: 'Pending',
    },
    pickedUpAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    pickupNotes: { type: String, default: '' },
    deliveryNotes: { type: String, default: '' },
    allocatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

foodAllocationSchema.pre('save', async function (next) {
  if (this.isNew && !this.allocationId) {
    const year = new Date().getFullYear();
    const latest = await this.constructor.findOne({ allocationId: new RegExp(`^AL-${year}-`) }).sort({ allocationId: -1 });
    const lastNum = latest ? parseInt(latest.allocationId.split('-')[2], 10) || 0 : 0;
    this.allocationId = `AL-${year}-${String(lastNum + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('FoodAllocation', foodAllocationSchema);
