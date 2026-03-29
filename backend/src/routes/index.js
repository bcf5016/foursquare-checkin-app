const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const venueRoutes = require('./venueRoutes');
const checkinRoutes = require('./checkinRoutes');
const placeRoutes = require('./placeRoutes');
const recommendationRoutes = require('./recommendationRoutes');
const photoRoutes = require('./photoRoutes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/venues', venueRoutes);
router.use('/checkins', checkinRoutes);
router.use('/places', placeRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/photos', photoRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
