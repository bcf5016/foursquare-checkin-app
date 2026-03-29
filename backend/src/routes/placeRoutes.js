const express = require('express');
const router = express.Router();
const placeController = require('../controllers/placeController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All place routes require authentication
router.use(authenticateToken);

router.get('/venue/:venueId', placeController.getVenuePlaceDetails);
router.post('/fetch/:venueId', placeController.refreshPlaceDetails);

module.exports = router;
