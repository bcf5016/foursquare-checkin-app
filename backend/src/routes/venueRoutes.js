const express = require('express');
const router = express.Router();
const venueController = require('../controllers/venueController');
const { authenticateToken } = require('../middleware/authMiddleware');

// All venue routes require authentication
router.use(authenticateToken);

router.get('/', venueController.getVenuesWithFrequency);
router.get('/top', venueController.getTopVenues);
router.get('/sorted', venueController.getVenuesSorted);
router.get('/categories', venueController.getCategories);
router.get('/category/:category', venueController.getVenuesByCategory);
router.get('/search', venueController.searchVenues);
router.get('/:id', venueController.getVenueById);

module.exports = router;
