const axios = require('axios');
const googlePlacesConfig = require('../config/googlePlaces');

class GooglePlacesService {
  constructor() {
    this.apiKey = googlePlacesConfig.apiKey;
    this.baseUrl = googlePlacesConfig.baseUrl;
  }

  /**
   * Find Google Place ID by coordinates and name
   */
  async findPlaceByCoordinates(lat, lng, name) {
    try {
      const response = await axios.get(`${this.baseUrl}/findplacefromtext/json`, {
        params: {
          input: name,
          inputtype: 'textquery',
          fields: 'place_id,name,formatted_address',
          locationbias: `circle:100@${lat},${lng}`, // 100m radius
          key: this.apiKey,
        },
      });

      if (response.data.status === 'OK' && response.data.candidates.length > 0) {
        return response.data.candidates[0].place_id;
      }

      return null;
    } catch (error) {
      console.error('Error finding place:', error.response?.data || error.message);
      return null;
    }
  }

  /**
   * Get detailed information about a place
   */
  async getPlaceDetails(placeId) {
    try {
      const response = await axios.get(`${this.baseUrl}/details/json`, {
        params: {
          place_id: placeId,
          fields: [
            'name',
            'rating',
            'user_ratings_total',
            'price_level',
            'formatted_phone_number',
            'website',
            'opening_hours',
            'photos',
            'reviews',
          ].join(','),
          key: this.apiKey,
        },
      });

      if (response.data.status === 'OK') {
        return response.data.result;
      }

      return null;
    } catch (error) {
      console.error('Error fetching place details:', error.response?.data || error.message);
      return null;
    }
  }

  /**
   * Get photo URL from photo reference
   */
  getPhotoUrl(photoReference, maxWidth = 400) {
    return `${this.baseUrl}/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${this.apiKey}`;
  }

  /**
   * Fetch and format place details for storage
   */
  async fetchAndFormatPlaceDetails(lat, lng, name) {
    // First, find the place ID
    const placeId = await this.findPlaceByCoordinates(lat, lng, name);

    if (!placeId) {
      return null;
    }

    // Then get detailed information
    const details = await this.getPlaceDetails(placeId);

    if (!details) {
      return null;
    }

    // Format photos
    const photos = details.photos
      ? details.photos.slice(0, 5).map((photo) => ({
          reference: photo.photo_reference,
          url: this.getPhotoUrl(photo.photo_reference),
        }))
      : null;

    // Format reviews (top 3)
    const reviews = details.reviews
      ? details.reviews.slice(0, 3).map((review) => ({
          author: review.author_name,
          rating: review.rating,
          text: review.text,
          time: review.time,
        }))
      : null;

    return {
      place_id: placeId,
      rating: details.rating,
      user_ratings_total: details.user_ratings_total,
      price_level: details.price_level,
      phone_number: details.formatted_phone_number,
      website: details.website,
      opening_hours: details.opening_hours,
      photos,
      reviews,
      raw_response: details,
    };
  }
}

module.exports = new GooglePlacesService();
