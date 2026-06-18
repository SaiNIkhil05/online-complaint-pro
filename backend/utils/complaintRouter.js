const User = require('../models/User');
const Notification = require('../models/Notification');

/**
 * Auto-route complaint to an available agent based on:
 * 1. Department matching the complaint category
 * 2. Least assigned complaints (load balancing)
 */
const autoAssignAgent = async (complaint) => {
  try {
    // Find agents that handle this category
    const agents = await User.find({
      role: 'agent',
      isActive: true,
      $or: [{ department: complaint.category }, { department: 'All' }],
    }).sort({ complaintsAssigned: 1 });

    if (agents.length === 0) {
      // Fallback: find any active agent
      const anyAgent = await User.findOne({
        role: 'agent',
        isActive: true,
      }).sort({ complaintsAssigned: 1 });

      return anyAgent || null;
    }

    return agents[0];
  } catch (error) {
    console.error('Auto-assign error:', error);
    return null;
  }
};

/**
 * Send a notification to a user
 */
const createNotification = async ({ recipient, type, title, message, complaint }) => {
  try {
    await Notification.create({
      recipient,
      type,
      title,
      message,
      complaint: complaint || null,
    });
  } catch (error) {
    console.error('Notification creation error:', error);
  }
};

/**
 * Get priority weight for sorting/routing
 */
const getPriorityWeight = (priority) => {
  const weights = { Critical: 4, High: 3, Medium: 2, Low: 1 };
  return weights[priority] || 1;
};

module.exports = { autoAssignAgent, createNotification, getPriorityWeight };
