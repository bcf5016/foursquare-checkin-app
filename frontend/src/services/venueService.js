import api from './api';

const venueService = {
  /**
   * Get all venues with frequency data and marker sizes
   */
  async getVenuesWithFrequency() {
    const response = await api.get('/venues');
    return response.data;
  },

  /**
   * Get specific venue by ID
   */
  async getVenueById(id) {
    const response = await api.get(`/venues/${id}`);
    return response.data;
  },

  /**
   * Search venues by name
   */
  async searchVenues(query) {
    const response = await api.get('/venues/search', { params: { q: query } });
    return response.data;
  },

  /**
   * Get top N most visited venues
   */
  async getTopVenues(limit = 10) {
    const response = await api.get('/venues/top', { params: { limit } });
    return response.data;
  },
};

export default venueService;
