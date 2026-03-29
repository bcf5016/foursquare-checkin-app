import api from './api';

const checkinService = {
  /**
   * Get all check-ins for current user
   */
  async getAllCheckins() {
    const response = await api.get('/checkins');
    return response.data;
  },

  /**
   * Get check-in statistics
   */
  async getStats() {
    const response = await api.get('/checkins/stats');
    return response.data;
  },

  /**
   * Get recent check-ins (last N days)
   */
  async getRecentCheckins(days = 30) {
    const response = await api.get('/checkins/recent', { params: { days } });
    return response.data;
  },

  /**
   * Get check-ins for a specific venue
   */
  async getCheckinsByVenue(venueId) {
    const response = await api.get(`/checkins/by-venue/${venueId}`);
    return response.data;
  },

  /**
   * Get sorted venues with optional limit
   */
  async getSortedVenues(sortBy = 'most_visited', limit = 50) {
    const response = await api.get('/venues/sorted', {
      params: { sortBy, limit }
    });
    return response.data;
  },

  /**
   * Get AI-powered recommendations based on check-in history
   */
  async getRecommendations() {
    const response = await api.get('/recommendations');
    return response.data;
  },

  /**
   * Get location-specific AI recommendations for a venue
   */
  async getLocationRecommendations(venueId) {
    const response = await api.get(`/recommendations/location/${venueId}`);
    return response.data;
  },
};

export default checkinService;
