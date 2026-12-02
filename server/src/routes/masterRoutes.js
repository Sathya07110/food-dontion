const express = require('express');
const User = require('../models/User');
const Donor = require('../models/Donor');
const NGO = require('../models/NGO');
const Volunteer = require('../models/Volunteer');
const FoodCategory = require('../models/FoodCategory');
const FoodLocation = require('../models/FoodLocation');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Helper to build standard master CRUD routes
function createCrudHandlers(Model, { populate = '', sort = { createdAt: -1 } } = {}) {
  return {
    getAll: async (req, res) => {
      try {
        let query = Model.find();
        if (populate) query = query.populate(populate);
        const items = await query.sort(sort);
        res.json(items);
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    },
    create: async (req, res) => {
      try {
        const created = await Model.create(req.body);
        res.status(201).json(created);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    },
    update: async (req, res) => {
      try {
        const updated = await Model.findByIdAndUpdate(req.params.id, req.body, {
          new: true,
          runValidators: true,
        });
        if (!updated) return res.status(404).json({ message: 'Record not found' });
        res.json(updated);
      } catch (err) {
        res.status(400).json({ message: err.message });
      }
    },
    remove: async (req, res) => {
      try {
        const deleted = await Model.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'Record not found' });
        res.json({ message: 'Record deleted successfully' });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    },
  };
}

// 1. User Master (Admin only)
router.get('/users', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/users', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const { name, email, password, role, phone, address, isActive } = req.body;
    const exists = await User.findOne({ email: email?.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({
      name,
      email,
      password: password || 'Password@123',
      role: role || 'Donor',
      phone,
      address,
      isActive: isActive !== undefined ? isActive : true,
    });
    const safeUser = user.toObject();
    delete safeUser.password;
    res.status(201).json(safeUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/users/:id', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, email, role, phone, address, isActive, password } = req.body;
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) user.role = role;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (isActive !== undefined) user.isActive = isActive;
    if (password && password.trim().length >= 6) user.password = password;

    await user.save();
    const safeUser = user.toObject();
    delete safeUser.password;
    res.json(safeUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/users/:id', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own active Admin account' });
    }
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Donor Master
const donorHandlers = createCrudHandlers(Donor, { populate: 'locationId' });
router.get('/donors', protect, donorHandlers.getAll);
router.post('/donors', protect, authorizeRoles('Admin'), donorHandlers.create);
router.put('/donors/:id', protect, authorizeRoles('Admin'), donorHandlers.update);
router.delete('/donors/:id', protect, authorizeRoles('Admin'), donorHandlers.remove);

// 3. NGO Master
const ngoHandlers = createCrudHandlers(NGO, { populate: 'locationId' });
router.get('/ngos', protect, ngoHandlers.getAll);
router.post('/ngos', protect, authorizeRoles('Admin'), ngoHandlers.create);
router.put('/ngos/:id', protect, authorizeRoles('Admin'), ngoHandlers.update);
router.delete('/ngos/:id', protect, authorizeRoles('Admin'), ngoHandlers.remove);

// 4. Volunteer Master
const volunteerHandlers = createCrudHandlers(Volunteer, { populate: 'locationId' });
router.get('/volunteers', protect, volunteerHandlers.getAll);
router.post('/volunteers', protect, authorizeRoles('Admin'), volunteerHandlers.create);
router.put('/volunteers/:id', protect, async (req, res) => {
  try {
    const vol = await Volunteer.findById(req.params.id);
    if (!vol) return res.status(404).json({ message: 'Volunteer not found' });

    const isOwner = vol.userId && String(vol.userId) === String(req.user._id);
    if (req.user.role !== 'Admin' && !isOwner) {
      return res.status(403).json({ message: 'Not authorized to update this volunteer' });
    }

    const updated = await Volunteer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
router.delete('/volunteers/:id', protect, authorizeRoles('Admin'), volunteerHandlers.remove);

// 5. Food Category Master (public GET for homepage/forms)
const categoryHandlers = createCrudHandlers(FoodCategory, { sort: { name: 1 } });
router.get('/categories', categoryHandlers.getAll);
router.post('/categories', protect, authorizeRoles('Admin'), categoryHandlers.create);
router.put('/categories/:id', protect, authorizeRoles('Admin'), categoryHandlers.update);
router.delete('/categories/:id', protect, authorizeRoles('Admin'), categoryHandlers.remove);

// 6. Food Location Master (public GET for homepage/forms)
const locationHandlers = createCrudHandlers(FoodLocation, { sort: { city: 1, areaName: 1 } });
router.get('/locations', locationHandlers.getAll);
router.post('/locations', protect, authorizeRoles('Admin'), locationHandlers.create);
router.put('/locations/:id', protect, authorizeRoles('Admin'), locationHandlers.update);
router.delete('/locations/:id', protect, authorizeRoles('Admin'), locationHandlers.remove);

module.exports = router;
