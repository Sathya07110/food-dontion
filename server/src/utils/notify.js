const Notification = require('../models/Notification');

async function createNotification({
  userId = null,
  targetRole = 'All',
  title,
  message,
  type = 'system',
  relatedDonationId = '',
}) {
  try {
    return await Notification.create({
      userId,
      targetRole,
      title,
      message,
      type,
      relatedDonationId,
    });
  } catch (err) {
    console.error('Failed to create notification:', err.message);
    return null;
  }
}

module.exports = { createNotification };
