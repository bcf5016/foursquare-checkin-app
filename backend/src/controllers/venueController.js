const venueModel = require('../models/venueModel');
const { calculateMarkerSize } = require('../utils/markerSizer');

class VenueController {
  /**
   * Get all venues with check-in counts and marker sizes
   */
  async getVenuesWithFrequency(req, res) {
    try {
      const userId = req.user.id;

      // Get all venues with check-in counts
      const venues = await venueModel.getVenuesWithFrequency(userId);

      if (venues.length === 0) {
        return res.json([]);
      }

      // Find max check-in count
      const maxCheckins = Math.max(...venues.map(v => parseInt(v.checkin_count)));

      // Calculate marker sizes
      const minSize = parseInt(process.env.MIN_MARKER_SIZE) || 20;
      const maxSize = parseInt(process.env.MAX_MARKER_SIZE) || 60;

      const venuesWithSizes = venues.map(venue => ({
        ...venue,
        checkin_count: parseInt(venue.checkin_count),
        markerSize: calculateMarkerSize(
          parseInt(venue.checkin_count),
          minSize,
          maxSize,
          maxCheckins
        ),
      }));

      res.json(venuesWithSizes);
    } catch (error) {
      console.error('Error fetching venues:', error);
      res.status(500).json({ error: 'Failed to fetch venues' });
    }
  }

  /**
   * Get specific venue details
   */
  async getVenueById(req, res) {
    try {
      const { id } = req.params;
      const venue = await venueModel.findById(id);

      if (!venue) {
        return res.status(404).json({ error: 'Venue not found' });
      }

      res.json(venue);
    } catch (error) {
      console.error('Error fetching venue:', error);
      res.status(500).json({ error: 'Failed to fetch venue' });
    }
  }

  /**
   * Search venues by name
   */
  async searchVenues(req, res) {
    try {
      const userId = req.user.id;
      const { q } = req.query;

      if (!q) {
        return res.status(400).json({ error: 'Search query required' });
      }

      const venues = await venueModel.search(q, userId);
      res.json(venues);
    } catch (error) {
      console.error('Error searching venues:', error);
      res.status(500).json({ error: 'Failed to search venues' });
    }
  }

  /**
   * Get top N most visited venues
   */
  async getTopVenues(req, res) {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit) || 10;

      const venues = await venueModel.getTopVenues(userId, limit);
      res.json(venues);
    } catch (error) {
      console.error('Error fetching top venues:', error);
      res.status(500).json({ error: 'Failed to fetch top venues' });
    }
  }

  /**
   * Get venues with sorting options
   */
  async getVenuesSorted(req, res) {
    try {
      const userId = req.user.id;
      const sortBy = req.query.sortBy || 'most_visited';
      const limit = parseInt(req.query.limit) || 50;

      const venues = await venueModel.getVenuesWithSorting(userId, sortBy, limit);
      res.json(venues);
    } catch (error) {
      console.error('Error fetching sorted venues:', error);
      res.status(500).json({ error: 'Failed to fetch sorted venues' });
    }
  }

  /**
   * Get all categories for user's venues
   */
  async getCategories(req, res) {
    try {
      const userId = req.user.id;
      const categories = await venueModel.getCategories(userId);
      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  }

  /**
   * Get venues by category
   */
  async getVenuesByCategory(req, res) {
    try {
      const userId = req.user.id;
      const { category } = req.params;

      const venues = await venueModel.getVenuesByCategory(userId, category);
      res.json(venues);
    } catch (error) {
      console.error('Error fetching venues by category:', error);
      res.status(500).json({ error: 'Failed to fetch venues by category' });
    }
  }
}

module.exports = new VenueController();
