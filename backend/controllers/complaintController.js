const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { autoAssignAgent, createNotification } = require('../utils/complaintRouter');

// @desc    Submit a new complaint
// @route   POST /api/complaints
// @access  Private (User)
const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, priority, tags } = req.body;

  if (!title || !description || !category) {
    res.status(400);
    throw new Error('Title, description, and category are required');
  }

  // Handle file attachments
  const attachments = req.files
    ? req.files.map((file) => ({
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: `/uploads/${file.filename}`,
      }))
    : [];

  const complaint = await Complaint.create({
    title,
    description,
    category,
    priority: priority || 'Medium',
    submittedBy: req.user._id,
    attachments,
    tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
    statusHistory: [
      {
        status: 'Pending',
        changedBy: req.user._id,
        note: 'Complaint submitted',
        timestamp: new Date(),
      },
    ],
  });

  // Auto-assign agent based on category
  const agent = await autoAssignAgent(complaint);
  if (agent) {
    complaint.assignedTo = agent._id;
    complaint.status = 'Open';
    complaint.statusHistory.push({
      status: 'Open',
      changedBy: req.user._id,
      note: `Auto-assigned to ${agent.name}`,
      timestamp: new Date(),
    });
    await complaint.save();

    // Increment agent workload
    await User.findByIdAndUpdate(agent._id, { $inc: { complaintsAssigned: 1 } });

    // Notify agent
    await createNotification({
      recipient: agent._id,
      type: 'complaint_assigned',
      title: 'New Complaint Assigned',
      message: `Complaint #${complaint.complaintId} has been assigned to you: ${complaint.title}`,
      complaint: complaint._id,
    });
  } else {
    await complaint.save();
  }

  // Notify all admins
  const admins = await User.find({ role: 'admin', isActive: true });
  for (const admin of admins) {
    await createNotification({
      recipient: admin._id,
      type: 'complaint_submitted',
      title: 'New Complaint Submitted',
      message: `${req.user.name} submitted: "${complaint.title}" (${complaint.category} - ${complaint.priority})`,
      complaint: complaint._id,
    });
  }

  const populated = await Complaint.findById(complaint._id)
    .populate('submittedBy', 'name email')
    .populate('assignedTo', 'name email department');

  res.status(201).json({ success: true, data: populated });
});

// @desc    Get all complaints (role-filtered)
// @route   GET /api/complaints
// @access  Private
const getComplaints = asyncHandler(async (req, res) => {
  const {
    status,
    category,
    priority,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = req.query;

  let query = {};

  // Role-based filtering
  if (req.user.role === 'user') {
    query.submittedBy = req.user._id;
  } else if (req.user.role === 'agent') {
    query.assignedTo = req.user._id;
  }
  // Admin sees all

  if (status) query.status = status;
  if (category) query.category = category;
  if (priority) query.priority = priority;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { complaintId: { $regex: search, $options: 'i' } },
    ];
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [complaints, total] = await Promise.all([
    Complaint.find(query)
      .populate('submittedBy', 'name email')
      .populate('assignedTo', 'name email department')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum),
    Complaint.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: complaints,
    pagination: {
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      limit: limitNum,
    },
  });
});

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('submittedBy', 'name email phone')
    .populate('assignedTo', 'name email department phone')
    .populate('statusHistory.changedBy', 'name role')
    .populate({ path: 'commentCount' });

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Access control: user can only see their own complaints
  if (
    req.user.role === 'user' &&
    complaint.submittedBy._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to view this complaint');
  }

  // Agent can only see their assigned complaints
  if (
    req.user.role === 'agent' &&
    (!complaint.assignedTo || complaint.assignedTo._id.toString() !== req.user._id.toString())
  ) {
    res.status(403);
    throw new Error('Not authorized to view this complaint');
  }

  res.json({ success: true, data: complaint });
});

// @desc    Update complaint (admin/agent)
// @route   PUT /api/complaints/:id
// @access  Private (Admin/Agent)
const updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Agent can only update their assigned complaints
  if (
    req.user.role === 'agent' &&
    (!complaint.assignedTo || complaint.assignedTo.toString() !== req.user._id.toString())
  ) {
    res.status(403);
    throw new Error('Not authorized to update this complaint');
  }

  const { title, description, category, priority, tags, resolutionNote } = req.body;

  if (title) complaint.title = title;
  if (description) complaint.description = description;
  if (category && req.user.role === 'admin') complaint.category = category;
  if (priority && req.user.role === 'admin') complaint.priority = priority;
  if (tags) complaint.tags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
  if (resolutionNote !== undefined) complaint.resolutionNote = resolutionNote;

  await complaint.save();

  const updated = await Complaint.findById(complaint._id)
    .populate('submittedBy', 'name email')
    .populate('assignedTo', 'name email department');

  res.json({ success: true, data: updated });
});

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin/Agent)
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const validStatuses = ['Pending', 'Open', 'InProgress', 'Resolved', 'Closed'];
  if (!status || !validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  const complaint = await Complaint.findById(req.params.id).populate(
    'submittedBy',
    'name email'
  );

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  if (
    req.user.role === 'agent' &&
    (!complaint.assignedTo || complaint.assignedTo.toString() !== req.user._id.toString())
  ) {
    res.status(403);
    throw new Error('Not authorized to update this complaint');
  }

  const previousStatus = complaint.status;
  complaint.status = status;
  complaint.statusHistory.push({
    status,
    changedBy: req.user._id,
    note: note || `Status changed to ${status}`,
    timestamp: new Date(),
  });

  if (status === 'Resolved' || status === 'Closed') {
    complaint.resolvedAt = new Date();
    if (complaint.assignedTo) {
      await User.findByIdAndUpdate(complaint.assignedTo, {
        $inc: { complaintsAssigned: -1 },
      });
    }
  }

  await complaint.save();

  // Notify the complaint submitter
  if (complaint.submittedBy) {
    await createNotification({
      recipient: complaint.submittedBy._id,
      type: 'status_changed',
      title: 'Complaint Status Updated',
      message: `Your complaint #${complaint.complaintId} status changed from ${previousStatus} to ${status}.`,
      complaint: complaint._id,
    });
  }

  const updated = await Complaint.findById(complaint._id)
    .populate('submittedBy', 'name email')
    .populate('assignedTo', 'name email department')
    .populate('statusHistory.changedBy', 'name role');

  res.json({ success: true, data: updated });
});

// @desc    Assign complaint to agent
// @route   PUT /api/complaints/:id/assign
// @access  Private (Admin)
const assignComplaint = asyncHandler(async (req, res) => {
  const { agentId } = req.body;

  if (!agentId) {
    res.status(400);
    throw new Error('Agent ID is required');
  }

  const agent = await User.findById(agentId);
  if (!agent || agent.role !== 'agent') {
    res.status(400);
    throw new Error('Invalid agent');
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Decrement previous agent's count
  if (complaint.assignedTo && complaint.assignedTo.toString() !== agentId) {
    await User.findByIdAndUpdate(complaint.assignedTo, {
      $inc: { complaintsAssigned: -1 },
    });
  }

  complaint.assignedTo = agentId;
  if (complaint.status === 'Pending') {
    complaint.status = 'Open';
    complaint.statusHistory.push({
      status: 'Open',
      changedBy: req.user._id,
      note: `Assigned to ${agent.name}`,
      timestamp: new Date(),
    });
  }

  await complaint.save();
  await User.findByIdAndUpdate(agentId, { $inc: { complaintsAssigned: 1 } });

  // Notify agent
  await createNotification({
    recipient: agentId,
    type: 'complaint_assigned',
    title: 'Complaint Assigned to You',
    message: `Complaint #${complaint.complaintId}: "${complaint.title}" has been assigned to you.`,
    complaint: complaint._id,
  });

  const updated = await Complaint.findById(complaint._id)
    .populate('submittedBy', 'name email')
    .populate('assignedTo', 'name email department');

  res.json({ success: true, data: updated });
});

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Admin)
const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  await complaint.deleteOne();

  res.json({ success: true, message: 'Complaint deleted successfully' });
});

// @desc    Get complaint statistics
// @route   GET /api/complaints/stats
// @access  Private (Admin/Agent)
const getStats = asyncHandler(async (req, res) => {
  let matchQuery = {};
  if (req.user.role === 'agent') {
    matchQuery.assignedTo = req.user._id;
  }

  const [statusStats, categoryStats, priorityStats, recentComplaints, totalCounts] =
    await Promise.all([
      Complaint.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Complaint.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Complaint.find(matchQuery)
        .populate('submittedBy', 'name')
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      Complaint.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] },
            },
            pending: {
              $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
            },
            open: {
              $sum: { $cond: [{ $eq: ['$status', 'Open'] }, 1, 0] },
            },
            inProgress: {
              $sum: { $cond: [{ $eq: ['$status', 'InProgress'] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

  res.json({
    success: true,
    data: {
      counts: totalCounts[0] || { total: 0, resolved: 0, pending: 0, open: 0, inProgress: 0 },
      byStatus: statusStats,
      byCategory: categoryStats,
      byPriority: priorityStats,
      recent: recentComplaints,
    },
  });
});

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  updateStatus,
  assignComplaint,
  deleteComplaint,
  getStats,
};
