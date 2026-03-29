const express = require('express');
const router = express.Router();
const photoController = require('../controllers/photoController');
const { authenticateToken } = require('../middleware/authMiddleware');
const upload = require('../config/multer');

// All routes require authentication
router.use(authenticateToken);

// Upload photos
router.post('/upload', upload.array('photos', 50), photoController.uploadPhotos);

// Get all photos (with optional filters)
router.get('/', photoController.getAllPhotos);

// Get unmatched photos
router.get('/unmatched', photoController.getUnmatchedPhotos);

// Get photo statistics
router.get('/stats', photoController.getPhotoStats);

// Get photos for a check-in
router.get('/checkin/:checkinId', photoController.getPhotosByCheckin);

// Serve photo file
router.get('/:photoId/file', photoController.servePhotoFile);

// Manually associate photo with check-in
router.put('/:photoId/associate', photoController.associatePhoto);

// Set photo as primary for its check-in
router.put('/:photoId/set-primary', photoController.setPrimaryPhoto);

// Re-run matching algorithm
router.post('/:photoId/rematch', photoController.rematchPhoto);

// Delete photo
router.delete('/:photoId', photoController.deletePhoto);

module.exports = router;
