require('dotenv').config();

module.exports = {
  apiKey: process.env.GOOGLE_PLACES_API_KEY,
  baseUrl: 'https://maps.googleapis.com/maps/api/place',
  cacheDays: parseInt(process.env.GOOGLE_PLACES_CACHE_DAYS) || 30,
  minCheckinsForFetch: parseInt(process.env.MIN_CHECKINS_FOR_PLACE_FETCH) || 3,
};
