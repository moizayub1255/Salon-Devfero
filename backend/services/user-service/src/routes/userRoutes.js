const express = require('express');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateLoyaltyPoints,
  updateMembership,
  getUserBookings,
  getUserPayments,
  getUserReviews
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateUpdateProfile } = require('../middleware/validateUser');

const router = express.Router();

// All routes are protected
router.use(protect);

// Admin only routes
router.get('/', authorize('Admin'), getAllUsers);

// User management routes
router.get('/:id', getUserById);
router.put('/:id', validateUpdateProfile, updateUser);
router.delete('/:id', authorize('Admin'), deleteUser);

// Loyalty and membership routes
router.patch('/:id/points', authorize('Admin'), updateLoyaltyPoints);
router.patch('/:id/membership', authorize('Admin'), updateMembership);

// Mock integration routes
router.get('/:id/bookings', getUserBookings);
router.get('/:id/payments', getUserPayments);
router.get('/:id/reviews', getUserReviews);

module.exports = router;