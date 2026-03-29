const googlePlacesService = require('../services/googlePlacesService');
const placeDetailModel = require('../models/placeDetailModel');
const venueModel = require('../models/venueModel');
const googlePlacesConfig = require('../config/googlePlaces');

class PlaceController {
  /**
   * Get Google Place details for a venue (with caching)
   */
  async getVenuePlaceDetails(req, res) {
    try {
      const { venueId } = req.params;

      // Get venue
      const venue = await venueModel.findById(venueId);

      if (!venue) {
        return res.status(404).json({ error: 'Venue not found' });
      }

      // Check cache first
      let placeDetails = await placeDetailModel.findByVenueId(venueId);
      const isCacheExpired = await placeDetailModel.isCacheExpired(venueId);

      if (!placeDetails || isCacheExpired) {
        // Fetch from Google Places API
        const googleData = await googlePlacesService.fetchAndFormatPlaceDetails(
          venue.latitude,
          venue.longitude,
          venue.name
        );

        if (!googleData) {
          return res.status(404).json({ error: 'Place not found in Google Places' });
        }

        // Update venue with Google Place ID if found
        if (googleData.place_id && !venue.google_place_id) {
          await venueModel.update(venueId, {
            google_place_id: googleData.place_id,
            google_place_fetched_at: new Date(),
          });
        }

        // Calculate cache expiration
        const cacheDays = googlePlacesConfig.cacheDays;
        const cacheExpiresAt = new Date();
        cacheExpiresAt.setDate(cacheExpiresAt.getDate() + cacheDays);

        // Cache in database
        placeDetails = await placeDetailModel.upsert(venueId, {
          rating: googleData.rating,
          user_ratings_total: googleData.user_ratings_total,
          price_level: googleData.price_level,
          phone_number: googleData.phone_number,
          website: googleData.website,
          opening_hours: googleData.opening_hours,
          photos: googleData.photos,
          reviews: googleData.reviews,
          raw_response: googleData.raw_response,
          cache_expires_at: cacheExpiresAt,
        });
      }

      res.json(placeDetails);
    } catch (error) {
      console.error('Error fetching place details:', error);
      res.status(500).json({ error: 'Failed to fetch place details' });
    }
  }

  /**
   * Force refresh place details (bypass cache)
   */
  async refreshPlaceDetails(req, res) {
    try {
      const { venueId } = req.params;

      // Delete existing cache
      await placeDetailModel.delete(venueId);

      // Fetch fresh data
      return this.getVenuePlaceDetails(req, res);
    } catch (error) {
      console.error('Error refreshing place details:', error);
      res.status(500).json({ error: 'Failed to refresh place details' });
    }
  }
}

module.exports = new PlaceController();
