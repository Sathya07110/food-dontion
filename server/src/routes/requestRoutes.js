const express = require('express');
const FoodRequest = require('../models/FoodRequest');
const FoodDonation = require('../models/FoodDonation');
const NGO = require('../models/NGO');
const { protect, authorizeRoles } = require('../middleware/auth');
const { createNotification } = require('../utils/notify');

const router = express.Router();

// List requests based on role
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'NGO') {
      filter.ngoUserId = req.user._id;
    }

    let requests = await FoodRequest.find(filter)
      .populate({
        path: 'donationId',
        select:
          'donationId foodName foodCategory quantity unit remainingQuantity peopleServed expiryDate pickupAddress availablePickupTime donorName donorUserId status',
      })
      .populate('ngoId', 'ngoName contactPerson phone city')
      .sort({ createdAt: -1 });

    if (req.user.role === 'Donor') {
      requests = requests.filter(
        (r) => r.donationId && String(r.donationId.donorUserId) === String(req.user._id)
      );
    }

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit food request (NGO or Admin)
router.post('/', protect, authorizeRoles('NGO', 'Admin'), async (req, res) => {
  try {
    const { donationId, ngoId, ngoName, requestedQuantity, peopleCount, urgency, notes } = req.body;

    if (!donationId || !requestedQuantity) {
      return res.status(400).json({ message: 'Donation and requested quantity are required' });
    }

    const donation = await FoodDonation.findById(donationId);
    if (!donation) {
      return res.status(404).json({ message: 'Food donation not found' });
    }

    if (donation.status !== 'Approved') {
      return res.status(400).json({ message: 'Only approved donations can be requested' });
    }

    if (new Date(donation.expiryDate) <= new Date()) {
      return res.status(400).json({ message: 'This food donation has expired and is no longer available' });
    }

    const reqQty = Number(requestedQuantity);
    if (reqQty <= 0 || reqQty > donation.remainingQuantity) {
      return res.status(400).json({
        message: `Requested quantity must be between 0.1 and ${donation.remainingQuantity} ${donation.unit}`,
      });
    }

    let resolvedNgoId = ngoId || null;
    let resolvedNgoName = ngoName;
    let resolvedNgoUserId = req.user._id;

    if (req.user.role === 'NGO') {
      const ngoProfile = await NGO.findOne({ userId: req.user._id });
      if (ngoProfile) {
        resolvedNgoId = ngoProfile._id;
        resolvedNgoName = resolvedNgoName || ngoProfile.ngoName;
      } else {
        resolvedNgoName = resolvedNgoName || req.user.name;
      }
    } else if (resolvedNgoId) {
      const ngoProfile = await NGO.findById(resolvedNgoId);
      if (ngoProfile) {
        resolvedNgoName = resolvedNgoName || ngoProfile.ngoName;
        resolvedNgoUserId = ngoProfile.userId || req.user._id;
      }
    }

    const foodRequest = await FoodRequest.create({
      donationId: donation._id,
      ngoId: resolvedNgoId,
      ngoUserId: resolvedNgoUserId,
      ngoName: resolvedNgoName || req.user.name,
      requestedQuantity: reqQty,
      peopleCount: Number(peopleCount) || Math.round((reqQty / donation.quantity) * donation.peopleServed),
      urgency: urgency || 'Medium',
      notes: notes || '',
      status: 'Pending',
    });

    await createNotification({
      targetRole: 'Admin',
      title: 'New Food Request Received',
      message: `${foodRequest.ngoName} requested ${reqQty} ${donation.unit} of "${donation.foodName}" (${donation.donationId}).`,
      type: 'request',
      relatedDonationId: donation.donationId,
    });

    if (donation.donorUserId) {
      await createNotification({
        userId: donation.donorUserId,
        targetRole: 'Donor',
        title: 'Food Requested by NGO',
        message: `${foodRequest.ngoName} has requested ${reqQty} ${donation.unit} from your donation ${donation.donationId}.`,
        type: 'request',
        relatedDonationId: donation.donationId,
      });
    }

    const populated = await FoodRequest.findById(foodRequest._id)
      .populate('donationId')
      .populate('ngoId');

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Admin approve/reject request
router.patch('/:id/status', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const { status, adminRemarks = '' } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const requestDoc = await FoodRequest.findById(req.params.id).populate('donationId');
    if (!requestDoc) return res.status(404).json({ message: 'Food request not found' });

    requestDoc.status = status;
    requestDoc.adminRemarks = adminRemarks;
    await requestDoc.save();

    await createNotification({
      userId: requestDoc.ngoUserId,
      targetRole: 'NGO',
      title: `Food Request ${status}`,
      message: `Your request ${requestDoc.requestId} for "${requestDoc.donationId?.foodName || 'Food'}" was ${status.toLowerCase()}.`,
      type: status === 'Approved' ? 'approval' : 'rejection',
      relatedDonationId: requestDoc.donationId?.donationId || '',
    });

    res.json(requestDoc);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
