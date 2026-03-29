const express = require('express');
const router = express.Router();
const checkinController = require('../controllers/checkinController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All checkin routes require authentication
router.use(authenticateToken);

router.get('/', checkinController.getAllCheckins);
router.get('/stats', checkinController.getStats);
router.get('/recent', checkinController.getRecentCheckins);
router.get('/by-venue/:venueId', checkinController.getCheckinsByVenue);

module.exports = router;
