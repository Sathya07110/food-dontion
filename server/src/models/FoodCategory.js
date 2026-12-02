const mongoose = require('mongoose');

const foodCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    storageType: {
      type: String,
      enum: ['Hot', 'Refrigerated', 'Room Temperature', 'Frozen'],
      default: 'Room Temperature',
    },
    shelfLifeHours: { type: Number, default: 24 },
    color: { type: String, default: '#238636' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FoodCategory', foodCategorySchema);
