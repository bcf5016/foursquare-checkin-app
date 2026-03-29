const { pool } = require('../config/database');

class CheckinModel {
  /**
   * Find check-in by Foursquare check-in ID
   */
  async findByFoursquareId(foursquareCheckinId) {
    const result = await pool.query(
      'SELECT * FROM checkins WHERE foursquare_checkin_id = $1',
      [foursquareCheckinId]
    );
    return result.rows[0];
  }

  /**
   * Create a new check-in
   */
  async create(checkinData) {
    const {
      user_id,
      venue_id,
      foursquare_checkin_id,
      checkin_date,
      shout,
      timezone_offset,
    } = checkinData;

    const result = await pool.query(
      `INSERT INTO checkins (
        user_id,
        venue_id,
        foursquare_checkin_id,
        checkin_date,
        shout,
        timezone_offset
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (foursquare_checkin_id) DO NOTHING
      RETURNING *`,
      [user_id, venue_id, foursquare_checkin_id, checkin_date, shout || null, timezone_offset || null]
    );

    return result.rows[0];
  }

  /**
   * Get all check-ins for a user
   */
  async getAllByUser(userId) {
    const result = await pool.query(
      `SELECT c.*, v.name as venue_name, v.latitude, v.longitude
      FROM checkins c
      JOIN venues v ON c.venue_id = v.id
      WHERE c.user_id = $1
      ORDER BY c.checkin_date DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Get check-ins by venue
   */
  async getByVenue(venueId, userId) {
    const result = await pool.query(
      `SELECT * FROM checkins
      WHERE venue_id = $1 AND user_id = $2
      ORDER BY checkin_date DESC`,
      [venueId, userId]
    );

    return result.rows;
  }

  /**
   * Get recent check-ins (last N days)
   */
  async getRecent(userId, days = 30) {
    const result = await pool.query(
      `SELECT c.*, v.name as venue_name, v.latitude, v.longitude
      FROM checkins c
      JOIN venues v ON c.venue_id = v.id
      WHERE c.user_id = $1
      AND c.checkin_date >= NOW() - INTERVAL '${days} days'
      ORDER BY c.checkin_date DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Get check-in statistics for a user
   */
  async getStats(userId) {
    const result = await pool.query(
      `SELECT
        COUNT(*) as total_checkins,
        COUNT(DISTINCT venue_id) as unique_venues,
        MIN(checkin_date) as first_checkin,
        MAX(checkin_date) as last_checkin
      FROM checkins
      WHERE user_id = $1`,
      [userId]
    );

    return result.rows[0];
  }

  /**
   * Delete check-in
   */
  async delete(id) {
    await pool.query('DELETE FROM checkins WHERE id = $1', [id]);
    return true;
  }
}

module.exports = new CheckinModel();
