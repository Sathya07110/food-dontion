const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema(
  {
    donationId: { type: String, unique: true, index: true },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', default: null },
    donorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    donorName: { type: String, required: true, trim: true },
    foodName: { type: String, required: true, trim: true },
    foodCategory: {
      type: String,
      required: true,
      trim: true,
      default: 'Veg',
    },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodCategory', default: null },
    quantity: { type: Number, required: true, min: 0.1 },
    unit: { type: String, default: 'kg', trim: true },
    remainingQuantity: { type: Number, min: 0 },
    peopleServed: { type: Number, required: true, min: 1 },
    preparationDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    pickupAddress: { type: String, required: true, trim: true },
    locationId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodLocation', default: null },
    availablePickupTime: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    foodImage: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Completed'],
      default: 'Pending',
    },
    adminRemarks: { type: String, default: '' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    approvedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

foodDonationSchema.virtual('isExpired').get(function () {
  if (!this.expiryDate) return false;
  return new Date(this.expiryDate) < new Date();
});

foodDonationSchema.pre('save', async function (next) {
  if (this.isNew) {
    if (this.remainingQuantity === undefined || this.remainingQuantity === null) {
      this.remainingQuantity = this.quantity;
    }
    if (!this.donationId) {
      const year = new Date().getFullYear();
      const latest = await this.constructor.findOne({ donationId: new RegExp(`^FD-${year}-`) }).sort({ donationId: -1 });
      const lastNum = latest ? parseInt(latest.donationId.split('-')[2], 10) || 0 : 0;
      this.donationId = `FD-${year}-${String(lastNum + 1).padStart(4, '0')}`;
    }
  }
  next();
});

module.exports = mongoose.model('FoodDonation', foodDonationSchema);
