const express = require('express');
const { protect, admin } = require('../middleware/auth');
const { categoryRules, validate } = require('../middleware/validators');
const ctrl = require('../controllers/categoryController');

const router = express.Router();

router.get('/', ctrl.listActive);
router.get('/admin/all', protect, admin, ctrl.listAll);
router.post('/', protect, admin, categoryRules, validate, ctrl.create);
router.patch('/:id', protect, admin, ctrl.update);
router.delete('/:id', protect, admin, ctrl.remove);

module.exports = router;
