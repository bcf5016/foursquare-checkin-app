import api from './api';

const authService = {
  /**
   * Get current user info
   */
  async getCurrentUser() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  /**
   * Logout user
   */
  async logout() {
    const response = await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return response.data;
  },

  /**
   * Trigger manual check-in sync
   */
  async syncCheckins() {
    const response = await api.post('/auth/sync');
    return response.data;
  },

  /**
   * Initiate Foursquare OAuth flow
   */
  initiateOAuth() {
    window.location.href = `${api.defaults.baseURL}/auth/foursquare`;
  },
};

export default authService;
