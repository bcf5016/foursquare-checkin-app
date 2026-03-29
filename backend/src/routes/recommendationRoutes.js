const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All recommendation routes require authentication
router.use(authenticateToken);

router.get('/', recommendationController.getRecommendations);
router.get('/location/:venueId', recommendationController.getLocationRecommendations);
router.get('/category/:category', recommendationController.getCategoryInsights);

module.exports = router;
