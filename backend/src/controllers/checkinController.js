const checkinModel = require('../models/checkinModel');

class CheckinController {
  /**
   * Get all check-ins for current user
   */
  async getAllCheckins(req, res) {
    try {
      const userId = req.user.id;
      const checkins = await checkinModel.getAllByUser(userId);

      res.json(checkins);
    } catch (error) {
      console.error('Error fetching check-ins:', error);
      res.status(500).json({ error: 'Failed to fetch check-ins' });
    }
  }

  /**
   * Get check-in statistics
   */
  async getStats(req, res) {
    try {
      const userId = req.user.id;
      const stats = await checkinModel.getStats(userId);

      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }

  /**
   * Get recent check-ins
   */
  async getRecentCheckins(req, res) {
    try {
      const userId = req.user.id;
      const days = parseInt(req.query.days) || 30;

      const checkins = await checkinModel.getRecent(userId, days);

      res.json(checkins);
    } catch (error) {
      console.error('Error fetching recent check-ins:', error);
      res.status(500).json({ error: 'Failed to fetch recent check-ins' });
    }
  }

  /**
   * Get check-ins for a specific venue
   */
  async getCheckinsByVenue(req, res) {
    try {
      const userId = req.user.id;
      const { venueId } = req.params;

      const checkins = await checkinModel.getByVenue(venueId, userId);

      res.json(checkins);
    } catch (error) {
      console.error('Error fetching venue check-ins:', error);
      res.status(500).json({ error: 'Failed to fetch venue check-ins' });
    }
  }
}

module.exports = new CheckinController();
