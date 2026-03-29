const venueModel = require('../models/venueModel');
const checkinModel = require('../models/checkinModel');
const recommendationService = require('../services/recommendationService');

class RecommendationController {
  /**
   * Generate AI-powered recommendations based on user's check-in history
   */
  async getRecommendations(req, res) {
    try {
      const userId = req.user.id;

      // Get user's venues with frequency data
      const venues = await venueModel.getVenuesWithSorting(userId, 'most_visited', 100);

      if (venues.length === 0) {
        return res.json({
          recommendations: [],
          summary: 'Not enough check-in data to generate recommendations. Start checking in to get personalized suggestions!',
          patterns: null,
        });
      }

      // Analyze patterns
      const patterns = recommendationService.analyzePatterns(venues);

      // Generate AI recommendations
      const userProfile = {
        first_name: req.user.first_name,
        last_name: req.user.last_name,
        total_checkins: patterns.totalCheckins,
        unique_venues: patterns.uniqueVenues,
      };

      const recommendations = await recommendationService.generateRecommendations(venues, userProfile);

      res.json({
        ...recommendations,
        patterns,
      });
    } catch (error) {
      console.error('Error getting recommendations:', error);
      res.status(500).json({ error: 'Failed to generate recommendations' });
    }
  }

  /**
   * Generate location-specific AI recommendations for a venue
   */
  async getLocationRecommendations(req, res) {
    try {
      const userId = req.user.id;
      const { venueId } = req.params;

      // Get venue details
      const venue = await venueModel.findById(venueId);
      if (!venue) {
        return res.status(404).json({ error: 'Venue not found' });
      }

      // Get check-ins at this venue
      const checkins = await checkinModel.getByVenue(venueId, userId);
      if (checkins.length === 0) {
        return res.json({
          insights: null,
          recommendations: [],
          summary: 'No check-in history at this location to analyze.',
        });
      }

      // Get nearby venues user has visited
      const nearbyVenues = await venueModel.getNearbyVenues(userId, venueId, 5);

      // Generate location-specific recommendations
      const userProfile = {
        first_name: req.user.first_name,
        last_name: req.user.last_name,
      };

      const recommendations = await recommendationService.generateLocationRecommendations(
        venue,
        checkins,
        nearbyVenues,
        userProfile
      );

      res.json(recommendations);
    } catch (error) {
      console.error('Error getting location recommendations:', error);
      res.status(500).json({ error: 'Failed to generate location recommendations' });
    }
  }

  /**
   * Generate category-specific AI insights
   */
  async getCategoryInsights(req, res) {
    try {
      const userId = req.user.id;
      const { category } = req.params;

      // Get venues in this category
      const venues = await venueModel.getVenuesByCategory(userId, decodeURIComponent(category));
      if (venues.length === 0) {
        return res.json({
          category,
          summary: 'No check-ins found in this category.',
          insights: null,
          statistics: null,
          recommendations: [],
        });
      }

      // Get all check-ins for these venues
      const allCheckins = await checkinModel.getAllByUser(userId);
      const venueIds = venues.map(v => v.id);
      const categoryCheckins = allCheckins.filter(c => venueIds.includes(c.venue_id));

      // Generate category insights
      const userProfile = {
        first_name: req.user.first_name,
        last_name: req.user.last_name,
      };

      const insights = await recommendationService.generateCategoryInsights(
        category,
        venues,
        categoryCheckins,
        userProfile
      );

      res.json(insights);
    } catch (error) {
      console.error('Error getting category insights:', error);
      res.status(500).json({ error: 'Failed to generate category insights' });
    }
  }
}

module.exports = new RecommendationController();
