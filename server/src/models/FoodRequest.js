const mongoose = require('mongoose');

const foodRequestSchema = new mongoose.Schema(
  {
    requestId: { type: String, unique: true, index: true },
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodDonation', required: true },
    ngoId: { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', default: null },
    ngoUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    ngoName: { type: String, required: true, trim: true },
    requestedQuantity: { type: Number, required: true, min: 0.1 },
    peopleCount: { type: Number, default: 10 },
    urgency: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Allocated', 'Rejected', 'Fulfilled'],
      default: 'Pending',
    },
    adminRemarks: { type: String, default: '' },
  },
  { timestamps: true }
);

foodRequestSchema.pre('save', async function (next) {
  if (this.isNew && !this.requestId) {
    const year = new Date().getFullYear();
    const latest = await this.constructor.findOne({ requestId: new RegExp(`^REQ-${year}-`) }).sort({ requestId: -1 });
    const lastNum = latest ? parseInt(latest.requestId.split('-')[2], 10) || 0 : 0;
    this.requestId = `REQ-${year}-${String(lastNum + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('FoodRequest', foodRequestSchema);
