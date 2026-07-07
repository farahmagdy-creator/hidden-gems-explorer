const express = require('express');
const { protect, admin } = require('../middleware/auth');
const ctrl = require('../controllers/reviewController');

const router = express.Router();

// Cross-place review moderation for the admin dashboard.
// Per-place review CRUD lives under /api/places/:id/reviews (routes/places.js).
router.get('/admin/all', protect, admin, ctrl.adminListAll);
router.delete('/admin/:reviewId', protect, admin, ctrl.adminRemove);

module.exports = router;
