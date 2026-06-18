const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const attachmentSchema = new mongoose.Schema(
  {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Technical', 'Billing', 'Service', 'General', 'HR'],
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'Open', 'InProgress', 'Resolved', 'Closed'],
      default: 'Pending',
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    statusHistory: [statusHistorySchema],
    attachments: [attachmentSchema],
    tags: [String],
    resolutionNote: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Auto-generate complaintId before saving
complaintSchema.pre('save', function (next) {
  if (!this.complaintId) {
    const year = new Date().getFullYear();
    const shortId = uuidv4().replace(/-/g, '').substring(0, 6).toUpperCase();
    this.complaintId = `CMP-${year}-${shortId}`;
  }
  // Set dueDate based on priority
  if (!this.dueDate) {
    const dueDays = { Low: 14, Medium: 7, High: 3, Critical: 1 };
    const days = dueDays[this.priority] || 7;
    this.dueDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  }
  next();
});

// Virtual for comment count
complaintSchema.virtual('commentCount', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'complaint',
  count: true,
});

module.exports = mongoose.model('Complaint', complaintSchema);
