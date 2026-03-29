const axios = require('axios');
const foursquareConfig = require('../config/foursquare');

class FoursquareService {
  /**
   * Fetch user profile from Foursquare
   */
  async getUserProfile(accessToken) {
    try {
      const response = await axios.get(`${foursquareConfig.apiBaseUrl}/users/self`, {
        params: {
          oauth_token: accessToken,
          v: foursquareConfig.apiVersion,
        },
      });

      return response.data.response.user;
    } catch (error) {
      console.error('Error fetching user profile:', error.response?.data || error.message);
      throw new Error('Failed to fetch user profile from Foursquare');
    }
  }

  /**
   * Fetch check-ins for a user (paginated)
   */
  async getCheckins(accessToken, limit = 250, offset = 0) {
    try {
      const response = await axios.get(`${foursquareConfig.apiBaseUrl}/users/self/checkins`, {
        params: {
          oauth_token: accessToken,
          v: foursquareConfig.apiVersion,
          limit,
          offset,
        },
      });

      return {
        checkins: response.data.response.checkins.items,
        count: response.data.response.checkins.count,
      };
    } catch (error) {
      console.error('Error fetching check-ins:', error.response?.data || error.message);
      throw new Error('Failed to fetch check-ins from Foursquare');
    }
  }

  /**
   * Fetch all check-ins for a user (handles pagination)
   */
  async getAllCheckins(accessToken, progressCallback) {
    const allCheckins = [];
    let offset = 0;
    const limit = 250; // Maximum allowed by Foursquare API
    let hasMore = true;

    while (hasMore) {
      const { checkins, count } = await this.getCheckins(accessToken, limit, offset);

      allCheckins.push(...checkins);

      if (progressCallback) {
        progressCallback(allCheckins.length, count);
      }

      if (checkins.length < limit) {
        hasMore = false;
      } else {
        offset += limit;
      }

      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return allCheckins;
  }

  /**
   * Fetch venue details from Foursquare
   */
  async getVenueDetails(accessToken, venueId) {
    try {
      const response = await axios.get(`${foursquareConfig.apiBaseUrl}/venues/${venueId}`, {
        params: {
          oauth_token: accessToken,
          v: foursquareConfig.apiVersion,
        },
      });

      return response.data.response.venue;
    } catch (error) {
      console.error('Error fetching venue details:', error.response?.data || error.message);
      throw new Error('Failed to fetch venue details from Foursquare');
    }
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code) {
    try {
      const response = await axios.post(foursquareConfig.tokenUrl, null, {
        params: {
          client_id: foursquareConfig.clientId,
          client_secret: foursquareConfig.clientSecret,
          grant_type: 'authorization_code',
          redirect_uri: foursquareConfig.redirectUri,
          code,
        },
      });

      return response.data.access_token;
    } catch (error) {
      console.error('Error exchanging code for token:', error.response?.data || error.message);
      throw new Error('Failed to exchange authorization code for access token');
    }
  }
}

module.exports = new FoursquareService();
