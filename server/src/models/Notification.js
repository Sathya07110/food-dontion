const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    targetRole: {
      type: String,
      enum: ['All', 'Admin', 'Donor', 'NGO', 'Volunteer'],
      default: 'All',
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['submission', 'approval', 'rejection', 'request', 'allocation', 'pickup', 'delivery', 'system'],
      default: 'system',
    },
    relatedDonationId: { type: String, default: '' },
    isReadBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
