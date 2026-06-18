const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin)
const getUsers = asyncHandler(async (req, res) => {
  const { role, search, isActive, page = 1, limit = 20 } = req.query;

  const query = {};
  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: users,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// @desc    Get all agents
// @route   GET /api/users/agents
// @access  Private (Admin)
const getAgents = asyncHandler(async (req, res) => {
  const agents = await User.find({ role: 'agent', isActive: true })
    .select('-password')
    .sort({ complaintsAssigned: 1 });

  res.json({ success: true, data: agents });
});

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Admin)
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({ success: true, data: user });
});

// @desc    Update user role and details (admin)
// @route   PUT /api/users/:id
// @access  Private (Admin)
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Prevent self-demotion
  if (req.params.id === req.user._id.toString() && req.body.role && req.body.role !== 'admin') {
    res.status(400);
    throw new Error('Admin cannot change their own role');
  }

  user.name = req.body.name || user.name;
  user.role = req.body.role || user.role;
  user.department = req.body.department || user.department;
  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;

  await user.save({ validateBeforeSave: false });

  res.json({ success: true, data: user });
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (req.params.id === req.user._id.toString()) {
    res.status(400);
    throw new Error('Admin cannot delete their own account');
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted successfully' });
});

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private (Admin)
const getUserStats = asyncHandler(async (req, res) => {
  const [roleCounts, totalUsers, activeAgents] = await Promise.all([
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    User.countDocuments(),
    User.countDocuments({ role: 'agent', isActive: true }),
  ]);

  res.json({
    success: true,
    data: {
      total: totalUsers,
      byRole: roleCounts,
      activeAgents,
    },
  });
});

module.exports = { getUsers, getAgents, getUserById, updateUser, deleteUser, getUserStats };
