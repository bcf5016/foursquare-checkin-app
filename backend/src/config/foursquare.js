require('dotenv').config();

module.exports = {
  clientId: process.env.FOURSQUARE_CLIENT_ID,
  clientSecret: process.env.FOURSQUARE_CLIENT_SECRET,
  redirectUri: process.env.FOURSQUARE_REDIRECT_URI || 'http://localhost:5000/api/auth/foursquare/callback',
  authorizationUrl: 'https://foursquare.com/oauth2/authenticate',
  tokenUrl: 'https://foursquare.com/oauth2/access_token',
  apiBaseUrl: 'https://api.foursquare.com/v2',
  apiVersion: '20231201', // Foursquare API version parameter
};
