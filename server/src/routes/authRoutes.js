const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Donor = require('../models/Donor');
const NGO = require('../models/NGO');
const Volunteer = require('../models/Volunteer');
const { protect } = require('../middleware/auth');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'foodloop_super_secret_key_2026', {
    expiresIn: '7d',
  });
};

async function attachProfile(user) {
  let profile = null;
  if (user.role === 'Donor') {
    profile = await Donor.findOne({ userId: user._id });
  } else if (user.role === 'NGO') {
    profile = await NGO.findOne({ userId: user._id });
  } else if (user.role === 'Volunteer') {
    profile = await Volunteer.findOne({ userId: user._id });
  }
  return profile;
}

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'Donor',
      phone = '',
      address = '',
      donorType = 'Individual',
      organizationName = '',
      registrationNumber = '',
      servingCapacity = 100,
      vehicleType = 'Bike',
      serviceArea = '',
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const allowedRoles = ['Donor', 'NGO', 'Volunteer'];
    const assignedRole = allowedRoles.includes(role) ? role : 'Donor';

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      phone,
      address,
    });

    if (assignedRole === 'Donor') {
      await Donor.create({
        userId: user._id,
        donorName: organizationName || name,
        donorType,
        contactPerson: name,
        email: user.email,
        phone: phone || 'N/A',
        address: address || 'Not provided',
        city: serviceArea || '',
      });
    } else if (assignedRole === 'NGO') {
      await NGO.create({
        userId: user._id,
        ngoName: organizationName || name,
        registrationNumber: registrationNumber || `NGO-${Date.now().toString().slice(-6)}`,
        contactPerson: name,
        email: user.email,
        phone: phone || 'N/A',
        address: address || 'Not provided',
        city: serviceArea || '',
        servingCapacity: Number(servingCapacity) || 100,
      });
    } else if (assignedRole === 'Volunteer') {
      await Volunteer.create({
        userId: user._id,
        name,
        email: user.email,
        phone: phone || 'N/A',
        vehicleType,
        serviceArea: serviceArea || address || 'City Center',
      });
    }

    const profile = await attachProfile(user);

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
      profile,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Please contact Admin.' });
    }

    const profile = await attachProfile(user);

    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
      profile,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/me', protect, async (req, res) => {
  try {
    const profile = await attachProfile(req.user);
    res.json({
      user: req.user,
      profile,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
