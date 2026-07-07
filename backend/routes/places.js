const express = require('express');
const { protect, admin } = require('../middleware/auth');
const { placeRules, placeUpdateRules, reviewRules, reviewUpdateRules, validate } = require('../middleware/validators');
const ctrl       = require('../controllers/placeController');
const reviewCtrl = require('../controllers/reviewController');

const router = express.Router();

// ── IMPORTANT: specific string routes MUST come before /:id ──────
// Otherwise Express treats "mine", "admin" etc. as a place id.

// ── Public list ───────────────────────────────────────────────────
router.get('/', ctrl.list);

// ── Auth: own submissions ─────────────────────────────────────────
router.get('/mine', protect, ctrl.mine);

// ── Admin routes (all before /:id) ────────────────────────────────
router.get('/admin/pending',          protect, admin, ctrl.adminPending);
router.get('/admin/all',              protect, admin, ctrl.adminAll);
router.patch('/admin/:id/approve',    protect, admin, ctrl.adminApprove);
router.patch('/admin/:id/reject',     protect, admin, ctrl.adminReject);
router.patch('/admin/:id/feature',    protect, admin, ctrl.adminToggleFeature);
router.delete('/admin/:id',           protect, admin, ctrl.adminDelete);

// ── Single place (public) — MUST be after /mine and /admin/* ──────
router.get('/:id', ctrl.getOne);

// ── Authenticated: submit / edit / delete own place ───────────────
router.post('/',    protect, placeRules,       validate, ctrl.create);
router.patch('/:id', protect, placeUpdateRules, validate, ctrl.update);
router.delete('/:id', protect, ctrl.removeOwn);

// ── Reviews (nested under a place) ───────────────────────────────
router.get('/:id/reviews',                     reviewCtrl.listForPlace);
router.post('/:id/reviews',            protect, reviewRules,       validate, reviewCtrl.create);
router.patch('/:id/reviews/:reviewId', protect, reviewUpdateRules, validate, reviewCtrl.update);
router.delete('/:id/reviews/:reviewId', protect, reviewCtrl.remove);

module.exports = router;
