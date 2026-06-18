const express = require('express');
const router = express.Router();
const {
  getUsers,
  getAgents,
  getUserById,
  updateUser,
  deleteUser,
  getUserStats,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/stats', protect, requireRole('admin'), getUserStats);
router.get('/agents', protect, requireRole('admin'), getAgents);
router.get('/', protect, requireRole('admin'), getUsers);
router
  .route('/:id')
  .get(protect, requireRole('admin'), getUserById)
  .put(protect, requireRole('admin'), updateUser)
  .delete(protect, requireRole('admin'), deleteUser);

module.exports = router;
