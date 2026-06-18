const asyncHandler = require('express-async-handler');
const Comment = require('../models/Comment');
const Complaint = require('../models/Complaint');
const { createNotification } = require('../utils/complaintRouter');

// @desc    Get comments for a complaint
// @route   GET /api/complaints/:id/comments
// @access  Private
const getComments = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Check access
  if (
    req.user.role === 'user' &&
    complaint.submittedBy.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized');
  }

  let query = { complaint: req.params.id };

  // Users cannot see internal notes
  if (req.user.role === 'user') {
    query.isInternal = false;
  }

  const comments = await Comment.find(query)
    .populate('author', 'name email role avatar')
    .sort({ createdAt: 1 });

  res.json({ success: true, data: comments });
});

// @desc    Add a comment to a complaint
// @route   POST /api/complaints/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { message, isInternal } = req.body;

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error('Message is required');
  }

  const complaint = await Complaint.findById(req.params.id)
    .populate('submittedBy', 'name email _id')
    .populate('assignedTo', 'name email _id');

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Check access
  if (
    req.user.role === 'user' &&
    complaint.submittedBy._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to comment on this complaint');
  }

  if (
    req.user.role === 'agent' &&
    complaint.assignedTo &&
    complaint.assignedTo._id.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to comment on this complaint');
  }

  // Only agents/admins can create internal notes
  const internal =
    (req.user.role === 'agent' || req.user.role === 'admin') && isInternal === true;

  const comment = await Comment.create({
    complaint: req.params.id,
    author: req.user._id,
    message: message.trim(),
    isInternal: internal,
  });

  const populated = await Comment.findById(comment._id).populate(
    'author',
    'name email role avatar'
  );

  // Send notification
  if (!internal) {
    // Notify the other party
    if (req.user.role === 'user' && complaint.assignedTo) {
      await createNotification({
        recipient: complaint.assignedTo._id,
        type: 'comment_added',
        title: 'New Reply on Complaint',
        message: `${req.user.name} replied on complaint #${complaint.complaintId}`,
        complaint: complaint._id,
      });
    } else if (
      (req.user.role === 'agent' || req.user.role === 'admin') &&
      complaint.submittedBy
    ) {
      await createNotification({
        recipient: complaint.submittedBy._id,
        type: 'comment_added',
        title: 'New Reply on Your Complaint',
        message: `An agent replied on your complaint #${complaint.complaintId}`,
        complaint: complaint._id,
      });
    }
  }

  // Update complaint status to InProgress when agent replies
  if (
    req.user.role === 'agent' &&
    complaint.status === 'Open' &&
    !internal
  ) {
    complaint.status = 'InProgress';
    complaint.statusHistory.push({
      status: 'InProgress',
      changedBy: req.user._id,
      note: 'Agent started working on complaint',
      timestamp: new Date(),
    });
    await complaint.save();
  }

  res.status(201).json({ success: true, data: populated });
});

// @desc    Delete a comment
// @route   DELETE /api/complaints/:id/comments/:commentId
// @access  Private (Admin or comment author)
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  if (
    req.user.role !== 'admin' &&
    comment.author.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to delete this comment');
  }

  await comment.deleteOne();
  res.json({ success: true, message: 'Comment deleted' });
});

module.exports = { getComments, addComment, deleteComment };
