const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

// OAuth flow
router.get('/foursquare', authController.initiateOAuth);
router.get('/foursquare/callback', authController.handleCallback);

// Protected routes
router.post('/sync', authenticateToken, authController.syncCheckins);
router.get('/me', authenticateToken, authController.getCurrentUser);
router.post('/logout', authenticateToken, authController.logout);

module.exports = router;
