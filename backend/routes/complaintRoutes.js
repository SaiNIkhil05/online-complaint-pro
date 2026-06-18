const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  updateStatus,
  assignComplaint,
  deleteComplaint,
  getStats,
} = require('../controllers/complaintController');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|pdf|doc|docx|txt|mp4|mov/;
  const extname = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowed.test(file.mimetype);
  if (extname || mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// Stats route (must be before /:id)
router.get('/stats', protect, requireRole('admin', 'agent'), getStats);

// Main complaint routes
router
  .route('/')
  .get(protect, getComplaints)
  .post(protect, requireRole('user'), upload.array('attachments', 5), createComplaint);

router
  .route('/:id')
  .get(protect, getComplaintById)
  .put(protect, requireRole('admin', 'agent'), updateComplaint)
  .delete(protect, requireRole('admin'), deleteComplaint);

// Status & assignment
router.put('/:id/status', protect, requireRole('admin', 'agent'), updateStatus);
router.put('/:id/assign', protect, requireRole('admin'), assignComplaint);

// Comments
router
  .route('/:id/comments')
  .get(protect, getComments)
  .post(protect, addComment);

router.delete('/:id/comments/:commentId', protect, deleteComment);

module.exports = router;
