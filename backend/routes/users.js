const express = require('express');
const { protect, admin } = require('../middleware/auth');
const ctrl = require('../controllers/userController');

const router = express.Router();

router.get('/admin', protect, admin, ctrl.listAll);
router.patch('/admin/:id/role', protect, admin, ctrl.updateRole);
router.delete('/admin/:id', protect, admin, ctrl.remove);

module.exports = router;
