const express = require('express');
const ContactMessage = require('../models/ContactMessage');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }
    const created = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({ message: 'Thank you for reaching out! We will contact you soon.', data: created });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', protect, authorizeRoles('Admin'), async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
