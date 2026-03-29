import api from './api';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';

class PhotoService {
  /**
   * Upload photos with progress tracking
   * @param {FileList|Array} files - Files to upload
   * @param {Function} onProgress - Progress callback (progressEvent)
   * @returns {Promise<Object>} Upload results
   */
  async uploadPhotos(files, onProgress) {
    const formData = new FormData();

    for (const file of files) {
      formData.append('photos', file);
    }

    const token = localStorage.getItem('token');

    const response = await axios.post(`${API_BASE_URL}/photos/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
      onUploadProgress: onProgress,
    });

    return response.data;
  }

  /**
   * Get all photos with optional filters
   * @param {Object} options - Filter options
   * @returns {Promise<Object>} Photos array
   */
  async getAllPhotos(options = {}) {
    const params = new URLSearchParams();

    if (options.limit) params.append('limit', options.limit);
    if (options.offset) params.append('offset', options.offset);
    if (options.matched !== undefined) params.append('matched', options.matched);

    const response = await api.get(`/photos?${params.toString()}`);
    return response.data;
  }

  /**
   * Get photos for a specific check-in
   * @param {string} checkinId - Check-in ID
   * @returns {Promise<Object>} Photos array
   */
  async getPhotosByCheckin(checkinId) {
    const response = await api.get(`/photos/checkin/${checkinId}`);
    return response.data;
  }

  /**
   * Get unmatched photos
   * @returns {Promise<Object>} Unmatched photos array
   */
  async getUnmatchedPhotos() {
    const response = await api.get('/photos/unmatched');
    return response.data;
  }

  /**
   * Get photo statistics
   * @returns {Promise<Object>} Statistics
   */
  async getPhotoStats() {
    const response = await api.get('/photos/stats');
    return response.data;
  }

  /**
   * Manually associate photo with check-in
   * @param {string} photoId - Photo ID
   * @param {string} checkinId - Check-in ID
   * @returns {Promise<Object>} Updated photo
   */
  async associatePhotoWithCheckin(photoId, checkinId) {
    const response = await api.put(`/photos/${photoId}/associate`, { checkinId });
    return response.data;
  }

  /**
   * Set photo as primary for its check-in
   * @param {string} photoId - Photo ID
   * @returns {Promise<Object>} Updated photo
   */
  async setPrimaryPhoto(photoId) {
    const response = await api.put(`/photos/${photoId}/set-primary`);
    return response.data;
  }

  /**
   * Delete photo
   * @param {string} photoId - Photo ID
   * @returns {Promise<Object>} Success message
   */
  async deletePhoto(photoId) {
    const response = await api.delete(`/photos/${photoId}`);
    return response.data;
  }

  /**
   * Re-run matching algorithm for a photo
   * @param {string} photoId - Photo ID
   * @returns {Promise<Object>} Updated photo
   */
  async rematchPhoto(photoId) {
    const response = await api.post(`/photos/${photoId}/rematch`);
    return response.data;
  }

  /**
   * Get photo URL
   * @param {string} photoId - Photo ID
   * @param {boolean} thumbnail - Whether to get thumbnail
   * @returns {string} Photo URL
   */
  getPhotoUrl(photoId, thumbnail = false) {
    const token = localStorage.getItem('token');
    const baseUrl = `${API_BASE_URL}/photos/${photoId}/file`;
    const params = new URLSearchParams();

    if (thumbnail) params.append('thumbnail', 'true');

    const url = `${baseUrl}?${params.toString()}`;
    return url;
  }
}

export default new PhotoService();
