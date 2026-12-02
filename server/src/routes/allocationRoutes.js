const express = require('express');
const FoodAllocation = require('../models/FoodAllocation');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const NGO = require('../models/NGO');
const Volunteer = require('../models/Volunteer');
const { protect, authorizeRoles } = require('../middleware/auth');
const { createNotification } = require('../utils/notify');

const router = express.Router();

// List allocations filtered by role
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'Volunteer') {
      const volProfile = await Volunteer.findOne({ userId: req.user._id });
      if (volProfile) {
        filter.$or = [{ volunteerId: volProfile._id }, { volunteerId: null }];
      }
    } else if (req.user.role === 'NGO') {
      const ngoProfile = await NGO.findOne({ userId: req.user._id });
      if (ngoProfile) {
        filter.ngoId = ngoProfile._id;
      }
    }

    let allocations = await FoodAllocation.find(filter)
      .populate('donationId')
      .populate('requestId')
      .populate('ngoId', 'ngoName contactPerson phone address city')
      .populate('volunteerId', 'name phone vehicleType availabilityStatus')
      .sort({ createdAt: -1 });

    if (req.user.role === 'Donor') {
      allocations = allocations.filter(
        (a) => a.donationId && String(a.donationId.donorUserId) === String(req.user._id)
      );
    }

    res.json(allocations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin allocates donation to NGO and assigns Volunteer
router.post('/', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const {
      donationId,
      requestId = null,
      ngoId,
      ngoName,
      volunteerId = null,
      allocatedQuantity,
    } = req.body;

    if (!donationId || !allocatedQuantity) {
      return res.status(400).json({ message: 'Donation and allocated quantity are required' });
    }

    const donation = await FoodDonation.findById(donationId);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    if (donation.status !== 'Approved') {
      return res.status(400).json({ message: 'Only Approved donations can be allocated' });
    }
    if (new Date(donation.expiryDate) <= new Date()) {
      return res.status(400).json({ message: 'Cannot allocate an expired food donation' });
    }

    const qty = Number(allocatedQuantity);
    if (qty <= 0 || qty > donation.remainingQuantity) {
      return res.status(400).json({
        message: `Allocated quantity must be between 0.1 and ${donation.remainingQuantity} ${donation.unit}`,
      });
    }

    let resolvedNgoName = ngoName;
    let ngoDoc = null;
    if (ngoId) {
      ngoDoc = await NGO.findById(ngoId);
      if (ngoDoc) resolvedNgoName = resolvedNgoName || ngoDoc.ngoName;
    }

    let volunteerDoc = null;
    if (volunteerId) {
      volunteerDoc = await Volunteer.findById(volunteerId);
      if (volunteerDoc) {
        volunteerDoc.availabilityStatus = 'On Duty';
        await volunteerDoc.save();
      }
    }

    const proportionalPeople = Math.max(
      1,
      Math.round((qty / donation.quantity) * donation.peopleServed)
    );

    const allocation = await FoodAllocation.create({
      donationId: donation._id,
      requestId: requestId || null,
      ngoId: ngoDoc ? ngoDoc._id : null,
      ngoName: resolvedNgoName || 'Partner NGO',
      volunteerId: volunteerDoc ? volunteerDoc._id : null,
      volunteerName: volunteerDoc ? volunteerDoc.name : 'Unassigned',
      allocatedQuantity: qty,
      peopleServed: proportionalPeople,
      allocatedBy: req.user._id,
    });

    donation.remainingQuantity = Math.max(0, Number((donation.remainingQuantity - qty).toFixed(2)));
    await donation.save();

    if (requestId) {
      await FoodRequest.findByIdAndUpdate(requestId, { status: 'Allocated' });
    }

    if (ngoDoc?.userId) {
      await createNotification({
        userId: ngoDoc.userId,
        targetRole: 'NGO',
        title: 'Food Allocated to Your NGO',
        message: `${qty} ${donation.unit} of "${donation.foodName}" (${donation.donationId}) has been allocated to ${allocation.ngoName}.`,
        type: 'allocation',
        relatedDonationId: donation.donationId,
      });
    }

    if (volunteerDoc?.userId) {
      await createNotification({
        userId: volunteerDoc.userId,
        targetRole: 'Volunteer',
        title: 'New Pickup Assignment',
        message: `Pickup "${donation.foodName}" from ${donation.pickupAddress} and deliver to ${allocation.ngoName}.`,
        type: 'allocation',
        relatedDonationId: donation.donationId,
      });
    }

    if (donation.donorUserId) {
      await createNotification({
        userId: donation.donorUserId,
        targetRole: 'Donor',
        title: 'Donation Allocated',
        message: `${qty} ${donation.unit} of your donation ${donation.donationId} has been allocated to ${allocation.ngoName}.`,
        type: 'allocation',
        relatedDonationId: donation.donationId,
      });
    }

    const populated = await FoodAllocation.findById(allocation._id)
      .populate('donationId')
      .populate('ngoId')
      .populate('volunteerId');

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Volunteer/Admin updates pickup status
router.patch('/:id/pickup', protect, authorizeRoles('Volunteer', 'Admin'), async (req, res) => {
  try {
    const { pickupStatus, pickupNotes = '' } = req.body;
    const allocation = await FoodAllocation.findById(req.params.id).populate('donationId');
    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });

    allocation.pickupStatus = pickupStatus || 'Picked Up';
    allocation.pickupNotes = pickupNotes;
    if (allocation.pickupStatus === 'Picked Up') {
      allocation.pickedUpAt = new Date();
      if (allocation.deliveryStatus === 'Pending') {
        allocation.deliveryStatus = 'In Transit';
      }
    }

    // If unassigned volunteer picks it up, assign them
    if (!allocation.volunteerId && req.user.role === 'Volunteer') {
      const vol = await Volunteer.findOne({ userId: req.user._id });
      if (vol) {
        allocation.volunteerId = vol._id;
        allocation.volunteerName = vol.name;
      }
    }

    await allocation.save();

    if (allocation.donationId?.donorUserId) {
      await createNotification({
        userId: allocation.donationId.donorUserId,
        targetRole: 'Donor',
        title: 'Food Picked Up',
        message: `Volunteer ${allocation.volunteerName || req.user.name} picked up ${allocation.allocatedQuantity} ${allocation.donationId.unit} of ${allocation.donationId.foodName}.`,
        type: 'pickup',
        relatedDonationId: allocation.donationId.donationId,
      });
    }

    res.json(allocation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Volunteer/Admin updates delivery status
router.patch('/:id/delivery', protect, authorizeRoles('Volunteer', 'Admin'), async (req, res) => {
  try {
    const { deliveryStatus, deliveryNotes = '' } = req.body;
    const allocation = await FoodAllocation.findById(req.params.id)
      .populate('donationId')
      .populate('ngoId');
    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });

    allocation.deliveryStatus = deliveryStatus || 'Delivered';
    allocation.deliveryNotes = deliveryNotes;

    if (allocation.deliveryStatus === 'Delivered') {
      allocation.deliveredAt = new Date();
      if (allocation.pickupStatus === 'Pending') {
        allocation.pickupStatus = 'Picked Up';
        allocation.pickedUpAt = allocation.pickedUpAt || new Date();
      }
      if (allocation.requestId) {
        await FoodRequest.findByIdAndUpdate(allocation.requestId, { status: 'Fulfilled' });
      }
      if (allocation.volunteerId) {
        await Volunteer.findByIdAndUpdate(allocation.volunteerId, {
          availabilityStatus: 'Available',
        });
      }

      // Check if donation is fully allocated and delivered -> mark Completed
      const donation = await FoodDonation.findById(allocation.donationId._id);
      if (donation) {
        const allAllocations = await FoodAllocation.find({ donationId: donation._id });
        const allDelivered = allAllocations.every(
          (a) => String(a._id) === String(allocation._id) || a.deliveryStatus === 'Delivered'
        );
        if (allDelivered && donation.remainingQuantity === 0) {
          donation.status = 'Completed';
          await donation.save();
        }
      }

      // Notifications for delivery
      if (allocation.donationId?.donorUserId) {
        await createNotification({
          userId: allocation.donationId.donorUserId,
          targetRole: 'Donor',
          title: 'Donation Delivered Successfully',
          message: `Your donation "${allocation.donationId.foodName}" (${allocation.donationId.donationId}) has been delivered to ${allocation.ngoName}!`,
          type: 'delivery',
          relatedDonationId: allocation.donationId.donationId,
        });
      }
      if (allocation.ngoId?.userId) {
        await createNotification({
          userId: allocation.ngoId.userId,
          targetRole: 'NGO',
          title: 'Food Delivery Completed',
          message: `${allocation.allocatedQuantity} ${allocation.donationId.unit} of "${allocation.donationId.foodName}" has been delivered to your center.`,
          type: 'delivery',
          relatedDonationId: allocation.donationId.donationId,
        });
      }
      await createNotification({
        targetRole: 'Admin',
        title: 'Delivery Completed',
        message: `Allocation ${allocation.allocationId} (${allocation.donationId?.foodName}) delivered to ${allocation.ngoName} by ${allocation.volunteerName || req.user.name}.`,
        type: 'delivery',
        relatedDonationId: allocation.donationId?.donationId || '',
      });
    }

    await allocation.save();
    res.json(allocation);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
