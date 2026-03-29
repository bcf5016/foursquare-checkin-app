const jwt = require('jsonwebtoken');
const foursquareConfig = require('../config/foursquare');
const foursquareService = require('../services/foursquareService');
const syncService = require('../services/syncService');
const userModel = require('../models/userModel');

class AuthController {
  /**
   * Initiate Foursquare OAuth flow
   */
  initiateOAuth(req, res) {
    const authUrl = `${foursquareConfig.authorizationUrl}?` +
      `client_id=${foursquareConfig.clientId}&` +
      `response_type=code&` +
      `redirect_uri=${encodeURIComponent(foursquareConfig.redirectUri)}`;

    res.redirect(authUrl);
  }

  /**
   * Handle OAuth callback from Foursquare
   */
  async handleCallback(req, res) {
    try {
      const { code } = req.query;

      if (!code) {
        return res.status(400).json({ error: 'Authorization code not provided' });
      }

      // Exchange code for access token
      const accessToken = await foursquareService.exchangeCodeForToken(code);

      // Fetch user profile from Foursquare
      const foursquareUser = await foursquareService.getUserProfile(accessToken);

      // Check if user exists in database
      let user = await userModel.findByFoursquareId(foursquareUser.id);

      if (!user) {
        // Create new user
        user = await userModel.create({
          foursquare_user_id: foursquareUser.id,
          first_name: foursquareUser.firstName,
          last_name: foursquareUser.lastName,
          email: foursquareUser.contact?.email || null,
          profile_photo_url: foursquareUser.photo
            ? `${foursquareUser.photo.prefix}300x300${foursquareUser.photo.suffix}`
            : null,
          access_token: accessToken,
          refresh_token: null,
          token_expires_at: null,
        });
      } else {
        // Update access token
        user = await userModel.update(user.id, {
          access_token: accessToken,
          first_name: foursquareUser.firstName,
          last_name: foursquareUser.lastName,
          profile_photo_url: foursquareUser.photo
            ? `${foursquareUser.photo.prefix}300x300${foursquareUser.photo.suffix}`
            : null,
        });
      }

      // Generate JWT for session
      const token = jwt.sign(
        {
          id: user.id,
          foursquare_user_id: user.foursquare_user_id,
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      // Set cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // Redirect to frontend with token
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/auth/callback?token=${token}&sync=true`);
    } catch (error) {
      console.error('OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/login?error=auth_failed`);
    }
  }

  /**
   * Trigger manual sync of check-ins
   */
  async syncCheckins(req, res) {
    try {
      const userId = req.user.id;

      // Get user's access token
      const user = await userModel.findById(userId);

      if (!user || !user.access_token) {
        return res.status(401).json({ error: 'User not authenticated with Foursquare' });
      }

      // Start sync in background (for real-time apps, use WebSocket or SSE)
      const summary = await syncService.syncUserCheckins(
        userId,
        user.access_token,
        (progress) => {
          console.log('Sync progress:', progress);
          // In a real app, emit this via WebSocket
        }
      );

      res.json({
        message: 'Sync completed successfully',
        summary,
      });
    } catch (error) {
      console.error('Sync error:', error);
      res.status(500).json({ error: 'Failed to sync check-ins' });
    }
  }

  /**
   * Get current user info
   */
  async getCurrentUser(req, res) {
    try {
      const user = await userModel.findById(req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Remove sensitive data
      const { access_token, refresh_token, ...userData } = user;

      res.json(userData);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to fetch user info' });
    }
  }

  /**
   * Logout user
   */
  logout(req, res) {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
  }
}

module.exports = new AuthController();
