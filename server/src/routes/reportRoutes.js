const express = require('express');
const FoodDonation = require('../models/FoodDonation');
const FoodAllocation = require('../models/FoodAllocation');
const { protect } = require('../middleware/auth');

const router = express.Router();

function buildDateFilter(startDate, endDate, field = 'createdAt') {
  const filter = {};
  if (startDate || endDate) {
    filter[field] = {};
    if (startDate) filter[field].$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter[field].$lte = end;
    }
  }
  return filter;
}

router.get('/:type', protect, async (req, res) => {
  try {
    const { type } = req.params;
    const { startDate, endDate, category, status, search } = req.query;
    const dateFilter = buildDateFilter(startDate, endDate);

    const baseDonationQuery = { ...dateFilter };
    if (category && category !== 'All') baseDonationQuery.foodCategory = category;
    if (status && status !== 'All') baseDonationQuery.status = status;

    let rows = [];
    let summary = {};

    if (type === 'daily') {
      const donations = await FoodDonation.find(baseDonationQuery).sort({ createdAt: -1 });
      const grouped = {};
      donations.forEach((d) => {
        const day = new Date(d.createdAt).toISOString().slice(0, 10);
        if (!grouped[day]) {
          grouped[day] = {
            date: day,
            totalDonations: 0,
            totalQuantity: 0,
            peopleServed: 0,
            approvedCount: 0,
            completedCount: 0,
          };
        }
        grouped[day].totalDonations += 1;
        grouped[day].totalQuantity = Number((grouped[day].totalQuantity + d.quantity).toFixed(1));
        grouped[day].peopleServed += d.peopleServed;
        if (d.status === 'Approved') grouped[day].approvedCount += 1;
        if (d.status === 'Completed') grouped[day].completedCount += 1;
      });
      rows = Object.values(grouped).sort((a, b) => b.date.localeCompare(a.date));
      summary = {
        daysTracked: rows.length,
        totalDonations: donations.length,
        totalQuantity: Number(donations.reduce((s, d) => s + d.quantity, 0).toFixed(1)),
        totalPeopleServed: donations.reduce((s, d) => s + d.peopleServed, 0),
      };
    } else if (type === 'monthly') {
      const donations = await FoodDonation.find(baseDonationQuery).sort({ createdAt: -1 });
      const grouped = {};
      donations.forEach((d) => {
        const dt = new Date(d.createdAt);
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
        const label = dt.toLocaleString('en-US', { month: 'long', year: 'numeric' });
        if (!grouped[key]) {
          grouped[key] = {
            monthKey: key,
            month: label,
            totalDonations: 0,
            totalQuantity: 0,
            peopleServed: 0,
            completedDonations: 0,
          };
        }
        grouped[key].totalDonations += 1;
        grouped[key].totalQuantity = Number((grouped[key].totalQuantity + d.quantity).toFixed(1));
        grouped[key].peopleServed += d.peopleServed;
        if (d.status === 'Completed') grouped[key].completedDonations += 1;
      });
      rows = Object.values(grouped).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
      summary = {
        monthsTracked: rows.length,
        totalDonations: donations.length,
        totalQuantity: Number(donations.reduce((s, d) => s + d.quantity, 0).toFixed(1)),
        totalPeopleServed: donations.reduce((s, d) => s + d.peopleServed, 0),
      };
    } else if (type === 'donor-wise') {
      const donations = await FoodDonation.find(baseDonationQuery);
      const grouped = {};
      donations.forEach((d) => {
        const key = d.donorName || 'Unknown Donor';
        if (!grouped[key]) {
          grouped[key] = {
            donorName: key,
            totalDonations: 0,
            totalQuantity: 0,
            peopleServed: 0,
            approvedOrCompleted: 0,
            rejected: 0,
          };
        }
        grouped[key].totalDonations += 1;
        grouped[key].totalQuantity = Number((grouped[key].totalQuantity + d.quantity).toFixed(1));
        grouped[key].peopleServed += d.peopleServed;
        if (['Approved', 'Completed'].includes(d.status)) grouped[key].approvedOrCompleted += 1;
        if (d.status === 'Rejected') grouped[key].rejected += 1;
      });
      rows = Object.values(grouped).sort((a, b) => b.totalQuantity - a.totalQuantity);
      summary = {
        totalDonors: rows.length,
        totalDonations: donations.length,
        totalQuantity: Number(donations.reduce((s, d) => s + d.quantity, 0).toFixed(1)),
      };
    } else if (type === 'ngo-wise') {
      const allocations = await FoodAllocation.find(dateFilter).populate('donationId');
      const grouped = {};
      allocations.forEach((a) => {
        const key = a.ngoName || 'Unknown NGO';
        if (!grouped[key]) {
          grouped[key] = {
            ngoName: key,
            totalAllocations: 0,
            totalQuantityReceived: 0,
            peopleServed: 0,
            deliveredCount: 0,
            pendingCount: 0,
          };
        }
        grouped[key].totalAllocations += 1;
        grouped[key].totalQuantityReceived = Number(
          (grouped[key].totalQuantityReceived + a.allocatedQuantity).toFixed(1)
        );
        grouped[key].peopleServed += a.peopleServed || 0;
        if (a.deliveryStatus === 'Delivered') grouped[key].deliveredCount += 1;
        else grouped[key].pendingCount += 1;
      });
      rows = Object.values(grouped).sort((a, b) => b.totalQuantityReceived - a.totalQuantityReceived);
      summary = {
        totalNGOsServed: rows.length,
        totalAllocations: allocations.length,
        totalQuantityAllocated: Number(
          allocations.reduce((s, a) => s + a.allocatedQuantity, 0).toFixed(1)
        ),
      };
    } else if (type === 'food-category') {
      const donations = await FoodDonation.find(baseDonationQuery);
      const grouped = {};
      donations.forEach((d) => {
        const cat = d.foodCategory || 'Other';
        if (!grouped[cat]) {
          grouped[cat] = {
            foodCategory: cat,
            donationCount: 0,
            totalQuantity: 0,
            remainingQuantity: 0,
            peopleServed: 0,
          };
        }
        grouped[cat].donationCount += 1;
        grouped[cat].totalQuantity = Number((grouped[cat].totalQuantity + d.quantity).toFixed(1));
        grouped[cat].remainingQuantity = Number(
          (grouped[cat].remainingQuantity + d.remainingQuantity).toFixed(1)
        );
        grouped[cat].peopleServed += d.peopleServed;
      });
      rows = Object.values(grouped).sort((a, b) => b.donationCount - a.donationCount);
      summary = {
        categoriesCount: rows.length,
        totalDonations: donations.length,
        totalPeopleServed: donations.reduce((s, d) => s + d.peopleServed, 0),
      };
    } else if (type === 'pending') {
      const pending = await FoodDonation.find({ ...baseDonationQuery, status: 'Pending' }).sort({
        createdAt: -1,
      });
      rows = pending.map((d) => ({
        donationId: d.donationId,
        donorName: d.donorName,
        foodName: d.foodName,
        foodCategory: d.foodCategory,
        quantity: `${d.quantity} ${d.unit}`,
        peopleServed: d.peopleServed,
        expiryDate: d.expiryDate,
        pickupAddress: d.pickupAddress,
        createdAt: d.createdAt,
      }));
      summary = {
        pendingCount: rows.length,
        pendingQuantity: Number(pending.reduce((s, d) => s + d.quantity, 0).toFixed(1)),
        potentialMeals: pending.reduce((s, d) => s + d.peopleServed, 0),
      };
    } else if (type === 'completed-delivery') {
      const completed = await FoodAllocation.find({
        ...dateFilter,
        deliveryStatus: 'Delivered',
      })
        .populate('donationId', 'donationId foodName foodCategory donorName unit')
        .sort({ deliveredAt: -1 });

      rows = completed.map((a) => ({
        allocationId: a.allocationId,
        donationId: a.donationId?.donationId || '-',
        foodName: a.donationId?.foodName || '-',
        donorName: a.donationId?.donorName || '-',
        ngoName: a.ngoName,
        volunteerName: a.volunteerName || 'Unassigned',
        quantityDelivered: `${a.allocatedQuantity} ${a.donationId?.unit || 'kg'}`,
        peopleServed: a.peopleServed,
        deliveredAt: a.deliveredAt || a.updatedAt,
      }));
      summary = {
        completedDeliveries: rows.length,
        totalDeliveredQty: Number(
          completed.reduce((s, a) => s + a.allocatedQuantity, 0).toFixed(1)
        ),
        totalMealsDelivered: completed.reduce((s, a) => s + (a.peopleServed || 0), 0),
      };
    } else if (type === 'waste-reduction') {
      const donations = await FoodDonation.find(baseDonationQuery);
      const allocations = await FoodAllocation.find({ ...dateFilter, deliveryStatus: 'Delivered' });

      const rescuedKg = allocations.reduce((s, a) => s + (a.allocatedQuantity || 0), 0);
      const totalDonatedKg = donations
        .filter((d) => d.status !== 'Rejected')
        .reduce((s, d) => s + (d.quantity || 0), 0);
      const co2PreventedKg = Number((rescuedKg * 2.5).toFixed(1));
      const recoveryRate =
        totalDonatedKg > 0 ? Math.min(100, Math.round((rescuedKg / totalDonatedKg) * 100)) : 0;

      const byCategory = {};
      donations
        .filter((d) => d.status === 'Approved' || d.status === 'Completed')
        .forEach((d) => {
          if (!byCategory[d.foodCategory]) {
            byCategory[d.foodCategory] = {
              foodCategory: d.foodCategory,
              foodSavedKg: 0,
              mealsRescued: 0,
              co2PreventedKg: 0,
            };
          }
          const saved = d.quantity - d.remainingQuantity > 0 ? d.quantity - d.remainingQuantity : d.quantity;
          byCategory[d.foodCategory].foodSavedKg = Number(
            (byCategory[d.foodCategory].foodSavedKg + saved).toFixed(1)
          );
          byCategory[d.foodCategory].mealsRescued += d.peopleServed;
          byCategory[d.foodCategory].co2PreventedKg = Number(
            (byCategory[d.foodCategory].foodSavedKg * 2.5).toFixed(1)
          );
        });

      rows = Object.values(byCategory);
      summary = {
        totalFoodSavedKg: Number(rescuedKg.toFixed(1)),
        totalPotentialKg: Number(totalDonatedKg.toFixed(1)),
        co2PreventedKg,
        mealsRescued: allocations.reduce((s, a) => s + (a.peopleServed || 0), 0),
        recoveryRatePercent: recoveryRate,
      };
    } else {
      return res.status(400).json({ message: `Unknown report type: ${type}` });
    }

    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((row) =>
        Object.values(row).some((val) => String(val).toLowerCase().includes(q))
      );
    }

    res.json({ type, summary, rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
