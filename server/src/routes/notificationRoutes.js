const express = require('express');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const items = await Notification.find({
      $or: [
        { userId: req.user._id },
        { userId: null, targetRole: req.user.role },
        { userId: null, targetRole: 'All' },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50);

    const formatted = items.map((n) => {
      const obj = n.toObject();
      obj.isRead = n.isReadBy.some((id) => String(id) === String(req.user._id));
      return obj;
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany(
      {
        $or: [
          { userId: req.user._id },
          { userId: null, targetRole: req.user.role },
          { userId: null, targetRole: 'All' },
        ],
      },
      { $addToSet: { isReadBy: req.user._id } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/read', protect, async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { isReadBy: req.user._id },
    });
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
