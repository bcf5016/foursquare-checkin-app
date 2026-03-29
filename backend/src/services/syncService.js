const foursquareService = require('./foursquareService');
const userModel = require('../models/userModel');
const venueModel = require('../models/venueModel');
const checkinModel = require('../models/checkinModel');

class SyncService {
  /**
   * Sync all check-ins for a user from Foursquare
   */
  async syncUserCheckins(userId, accessToken, progressCallback) {
    try {
      console.log(`Starting sync for user ${userId}...`);

      // Fetch all check-ins from Foursquare
      const checkins = await foursquareService.getAllCheckins(
        accessToken,
        (current, total) => {
          console.log(`Fetched ${current}/${total} check-ins from Foursquare`);
          if (progressCallback) {
            progressCallback({ stage: 'fetching', current, total });
          }
        }
      );

      console.log(`Processing ${checkins.length} check-ins...`);

      let newVenues = 0;
      let newCheckins = 0;
      let errors = 0;

      for (let i = 0; i < checkins.length; i++) {
        try {
          const checkin = checkins[i];

          if (!checkin.venue) {
            console.warn(`Check-in ${checkin.id} has no venue, skipping`);
            continue;
          }

          // Extract venue data
          const venueData = this.extractVenueData(checkin.venue);

          // Check if venue exists, create if not
          let venue = await venueModel.findByFoursquareId(venueData.foursquare_venue_id);

          if (!venue) {
            venue = await venueModel.create(venueData);
            newVenues++;
          }

          // Create check-in record
          const checkinData = {
            user_id: userId,
            venue_id: venue.id,
            foursquare_checkin_id: checkin.id,
            checkin_date: new Date(checkin.createdAt * 1000), // Convert Unix timestamp
            shout: checkin.shout || null,
            timezone_offset: checkin.timeZoneOffset || null,
          };

          const createdCheckin = await checkinModel.create(checkinData);

          if (createdCheckin) {
            newCheckins++;
          }

          // Report progress
          if (progressCallback && i % 10 === 0) {
            progressCallback({
              stage: 'processing',
              current: i + 1,
              total: checkins.length,
              newVenues,
              newCheckins,
            });
          }
        } catch (error) {
          console.error(`Error processing check-in: ${error.message}`);
          errors++;
        }
      }

      // Update user's last sync timestamp
      await userModel.updateLastSync(userId);

      const summary = {
        totalCheckins: checkins.length,
        newVenues,
        newCheckins,
        errors,
      };

      console.log('Sync complete:', summary);

      if (progressCallback) {
        progressCallback({ stage: 'complete', ...summary });
      }

      return summary;
    } catch (error) {
      console.error('Error during sync:', error);
      throw error;
    }
  }

  /**
   * Extract venue data from Foursquare venue object
   */
  extractVenueData(venue) {
    const location = venue.location || {};
    const category = venue.categories && venue.categories[0];

    return {
      foursquare_venue_id: venue.id,
      name: venue.name,
      latitude: location.lat,
      longitude: location.lng,
      address: location.address || null,
      city: location.city || null,
      state: location.state || null,
      country: location.country || null,
      postal_code: location.postalCode || null,
      category: category ? category.name : null,
      category_icon_url: category
        ? `${category.icon.prefix}64${category.icon.suffix}`
        : null,
    };
  }
}

module.exports = new SyncService();
