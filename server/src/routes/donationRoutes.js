const express = require('express');
const FoodDonation = require('../models/FoodDonation');
const Donor = require('../models/Donor');
const FoodCategory = require('../models/FoodCategory');
const upload = require('../middleware/upload');
const { protect, authorizeRoles } = require('../middleware/auth');
const { createNotification } = require('../utils/notify');

const router = express.Router();

// Public available donations (Approved, NOT expired, remainingQuantity > 0)
router.get('/public', async (req, res) => {
  try {
    const now = new Date();
    const { category, search } = req.query;
    const filter = {
      status: 'Approved',
      expiryDate: { $gt: now },
      remainingQuantity: { $gt: 0 },
    };

    if (category && category !== 'All') {
      filter.foodCategory = category;
    }
    if (search) {
      filter.$or = [
        { foodName: { $regex: search, $options: 'i' } },
        { donorName: { $regex: search, $options: 'i' } },
        { pickupAddress: { $regex: search, $options: 'i' } },
      ];
    }

    const donations = await FoodDonation.find(filter)
      .populate('locationId', 'city zone areaName')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get donations based on role & query filters
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, search, availableOnly } = req.query;
    const filter = {};
    const now = new Date();

    if (req.user.role === 'Donor') {
      filter.donorUserId = req.user._id;
    } else if (req.user.role === 'NGO') {
      // NGOs only view approved non-expired available donations
      filter.status = 'Approved';
      filter.expiryDate = { $gt: now };
      filter.remainingQuantity = { $gt: 0 };
    }

    if (status && status !== 'All' && req.user.role !== 'NGO') {
      filter.status = status;
    }
    if (availableOnly === 'true') {
      filter.status = 'Approved';
      filter.expiryDate = { $gt: now };
      filter.remainingQuantity = { $gt: 0 };
    }
    if (category && category !== 'All') {
      filter.foodCategory = category;
    }
    if (search) {
      filter.$or = [
        { donationId: { $regex: search, $options: 'i' } },
        { foodName: { $regex: search, $options: 'i' } },
        { donorName: { $regex: search, $options: 'i' } },
        { pickupAddress: { $regex: search, $options: 'i' } },
      ];
    }

    const donations = await FoodDonation.find(filter)
      .populate('donorId', 'donorName donorType phone')
      .populate('locationId', 'city zone areaName')
      .sort({ createdAt: -1 });

    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit new food donation (Donor or Admin)
router.post(
  '/',
  protect,
  authorizeRoles('Donor', 'Admin'),
  upload.single('foodImageFile'),
  async (req, res) => {
    try {
      const {
        donorId,
        donorName,
        foodName,
        foodCategory,
        quantity,
        unit = 'kg',
        peopleServed,
        preparationDate,
        expiryDate,
        pickupAddress,
        locationId,
        availablePickupTime,
        description = '',
        foodImage = '',
      } = req.body;

      if (
        !foodName ||
        !foodCategory ||
        !quantity ||
        !peopleServed ||
        !preparationDate ||
        !expiryDate ||
        !pickupAddress ||
        !availablePickupTime
      ) {
        return res.status(400).json({ message: 'Please fill in all required donation fields' });
      }

      const prepDateObj = new Date(preparationDate);
      const expDateObj = new Date(expiryDate);
      if (isNaN(prepDateObj.getTime()) || isNaN(expDateObj.getTime())) {
        return res.status(400).json({ message: 'Invalid preparation or expiry date' });
      }
      if (expDateObj <= prepDateObj) {
        return res.status(400).json({ message: 'Expiry date must be after preparation date' });
      }
      if (expDateObj <= new Date()) {
        return res.status(400).json({ message: 'Cannot submit already expired food' });
      }

      let resolvedDonorId = donorId || null;
      let resolvedDonorName = donorName;
      let resolvedDonorUserId = req.user._id;

      if (req.user.role === 'Donor') {
        const donorProfile = await Donor.findOne({ userId: req.user._id });
        if (donorProfile) {
          resolvedDonorId = donorProfile._id;
          resolvedDonorName = resolvedDonorName || donorProfile.donorName;
        } else {
          resolvedDonorName = resolvedDonorName || req.user.name;
        }
      } else if (resolvedDonorId) {
        const donorProfile = await Donor.findById(resolvedDonorId);
        if (donorProfile) {
          resolvedDonorName = resolvedDonorName || donorProfile.donorName;
          resolvedDonorUserId = donorProfile.userId || req.user._id;
        }
      }

      const categoryDoc = await FoodCategory.findOne({ name: foodCategory });
      const imagePath = req.file ? `/uploads/${req.file.filename}` : foodImage;

      const qtyNum = Number(quantity);
      const donation = await FoodDonation.create({
        donorId: resolvedDonorId || null,
        donorUserId: resolvedDonorUserId,
        donorName: resolvedDonorName || req.user.name,
        foodName,
        foodCategory,
        categoryId: categoryDoc ? categoryDoc._id : null,
        quantity: qtyNum,
        unit,
        remainingQuantity: qtyNum,
        peopleServed: Number(peopleServed),
        preparationDate: prepDateObj,
        expiryDate: expDateObj,
        pickupAddress,
        locationId: locationId || null,
        availablePickupTime,
        description,
        foodImage: imagePath,
        status: 'Pending',
      });

      await createNotification({
        targetRole: 'Admin',
        title: 'New Food Donation Submitted',
        message: `${donation.donorName} submitted "${donation.foodName}" (${donation.quantity} ${donation.unit}) for approval.`,
        type: 'submission',
        relatedDonationId: donation.donationId,
      });

      res.status(201).json(donation);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

// Approve or Reject Donation (Admin only)
router.patch('/:id/approve', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const { status, adminRemarks = '' } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const donation = await FoodDonation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: 'Donation not found' });
    }

    if (status === 'Approved' && new Date(donation.expiryDate) <= new Date()) {
      return res.status(400).json({
        message: 'Cannot approve an expired food donation. Please reject it instead.',
      });
    }

    donation.status = status;
    donation.adminRemarks = adminRemarks;
    donation.approvedBy = req.user._id;
    donation.approvedAt = new Date();
    await donation.save();

    await createNotification({
      userId: donation.donorUserId,
      targetRole: 'Donor',
      title: `Donation ${status}`,
      message: `Your donation ${donation.donationId} (${donation.foodName}) has been ${status.toLowerCase()}.${adminRemarks ? ` Note: ${adminRemarks}` : ''}`,
      type: status === 'Approved' ? 'approval' : 'rejection',
      relatedDonationId: donation.donationId,
    });

    if (status === 'Approved') {
      await createNotification({
        targetRole: 'NGO',
        title: 'New Approved Food Available',
        message: `${donation.foodName} (${donation.quantity} ${donation.unit}, serves ${donation.peopleServed}) is now available for request.`,
        type: 'approval',
        relatedDonationId: donation.donationId,
      });
    }

    res.json(donation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update donation (Donor if Pending, or Admin)
router.put('/:id', protect, upload.single('foodImageFile'), async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    const isOwner = String(donation.donorUserId) === String(req.user._id);
    if (req.user.role !== 'Admin' && (!isOwner || donation.status !== 'Pending')) {
      return res.status(403).json({
        message: 'Only Admin or the Donor (while Pending) can edit this donation',
      });
    }

    const updates = { ...req.body };
    if (req.file) {
      updates.foodImage = `/uploads/${req.file.filename}`;
    }
    if (updates.quantity !== undefined) {
      updates.quantity = Number(updates.quantity);
      if (donation.status === 'Pending') {
        updates.remainingQuantity = updates.quantity;
      }
    }

    const updated = await FoodDonation.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete donation
router.delete('/:id', protect, async (req, res) => {
  try {
    const donation = await FoodDonation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    const isOwner = String(donation.donorUserId) === String(req.user._id);
    if (req.user.role !== 'Admin' && (!isOwner || donation.status !== 'Pending')) {
      return res.status(403).json({ message: 'Not authorized to delete this donation' });
    }

    await donation.deleteOne();
    res.json({ message: 'Donation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
