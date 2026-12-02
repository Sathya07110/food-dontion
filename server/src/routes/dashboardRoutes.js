const express = require('express');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const FoodAllocation = require('../models/FoodAllocation');
const Donor = require('../models/Donor');
const NGO = require('../models/NGO');
const Volunteer = require('../models/Volunteer');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/public-impact', async (req, res) => {
  try {
    const [donations, donors, ngos, volunteers, allocations] = await Promise.all([
      FoodDonation.find(),
      Donor.countDocuments({ isActive: true }),
      NGO.countDocuments({ isActive: true }),
      Volunteer.countDocuments({ isActive: true }),
      FoodAllocation.find({ deliveryStatus: 'Delivered' }),
    ]);

    const deliveredMeals = allocations.reduce((sum, a) => sum + (a.peopleServed || 0), 0);
    const totalMealsPotential = donations
      .filter((d) => d.status !== 'Rejected')
      .reduce((sum, d) => sum + (d.peopleServed || 0), 0);

    const foodSavedKg = donations
      .filter((d) => d.status === 'Approved' || d.status === 'Completed')
      .reduce((sum, d) => sum + (d.quantity || 0), 0);

    res.json({
      totalDonations: donations.length,
      mealsServed: deliveredMeals || totalMealsPotential,
      foodSavedKg: Math.round(foodSavedKg),
      activeNGOs: ngos,
      totalDonors: donors,
      activeVolunteers: volunteers,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const now = new Date();
    const [donations, requests, allocations, totalDonors, registeredNGOs, activeVolunteers] =
      await Promise.all([
        FoodDonation.find().sort({ createdAt: -1 }),
        FoodRequest.find(),
        FoodAllocation.find(),
        Donor.countDocuments({ isActive: true }),
        NGO.countDocuments({ isActive: true }),
        Volunteer.countDocuments({ isActive: true }),
      ]);

    const availableList = donations.filter(
      (d) => d.status === 'Approved' && new Date(d.expiryDate) > now && d.remainingQuantity > 0
    );
    const availableFoodQty = availableList.reduce((sum, d) => sum + (d.remainingQuantity || 0), 0);
    const availableServings = availableList.reduce((sum, d) => sum + (d.peopleServed || 0), 0);

    const deliveredAllocations = allocations.filter((a) => a.deliveryStatus === 'Delivered');
    const foodDistributedQty = deliveredAllocations.reduce(
      (sum, a) => sum + (a.allocatedQuantity || 0),
      0
    );
    const mealsDistributed = deliveredAllocations.reduce(
      (sum, a) => sum + (a.peopleServed || 0),
      0
    );

    const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
    const pendingApprovals = donations.filter((d) => d.status === 'Pending').length;

    // Status Chart
    const expiredCount = donations.filter(
      (d) => d.status !== 'Completed' && d.status !== 'Rejected' && new Date(d.expiryDate) <= now
    ).length;

    const statusCounts = {
      Pending: 0,
      Approved: 0,
      Completed: 0,
      Rejected: 0,
    };
    donations.forEach((d) => {
      if (statusCounts[d.status] !== undefined) {
        statusCounts[d.status] += 1;
      }
    });

    const statusChart = [
      { name: 'Approved', value: statusCounts.Approved, color: '#238636' },
      { name: 'Pending', value: statusCounts.Pending, color: '#D97706' },
      { name: 'Completed', value: statusCounts.Completed, color: '#0EA5E9' },
      { name: 'Rejected', value: statusCounts.Rejected, color: '#DC2626' },
      { name: 'Expired', value: expiredCount, color: '#6B7280' },
    ];

    // Monthly Donation Report (last 6 months)
    const monthMap = new Map();
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const label = dt.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      monthMap.set(key, { month: label, donations: 0, quantity: 0, peopleServed: 0 });
    }

    donations.forEach((d) => {
      const dt = new Date(d.createdAt);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      if (monthMap.has(key)) {
        const entry = monthMap.get(key);
        entry.donations += 1;
        entry.quantity = Number((entry.quantity + (d.quantity || 0)).toFixed(1));
        entry.peopleServed += d.peopleServed || 0;
      }
    });

    // Category Breakdown
    const catMap = {};
    donations.forEach((d) => {
      if (!catMap[d.foodCategory]) {
        catMap[d.foodCategory] = { category: d.foodCategory, count: 0, quantity: 0 };
      }
      catMap[d.foodCategory].count += 1;
      catMap[d.foodCategory].quantity += d.quantity || 0;
    });

    res.json({
      stats: {
        totalDonations: donations.length,
        availableFoodCount: availableList.length,
        availableFoodQty: Number(availableFoodQty.toFixed(1)),
        availableServings,
        foodDistributedQty: Number(foodDistributedQty.toFixed(1)),
        mealsDistributed,
        totalDonors,
        registeredNGOs,
        pendingRequests,
        pendingApprovals,
        activeVolunteers,
      },
      recentDonations: donations.slice(0, 8),
      statusChart,
      monthlyReport: Array.from(monthMap.values()),
      categoryBreakdown: Object.values(catMap),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
