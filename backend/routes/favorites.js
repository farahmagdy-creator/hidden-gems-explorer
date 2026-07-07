const express = require('express');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/favoriteController');

const router = express.Router();

router.get('/', protect, ctrl.list);
router.post('/:placeId', protect, ctrl.toggle);

module.exports = router;
