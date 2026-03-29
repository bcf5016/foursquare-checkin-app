const { pool } = require('../config/database');

class PhotoModel {
  /**
   * Create a new photo record
   */
  async create(photoData) {
    const {
      user_id,
      checkin_id,
      file_path,
      file_name,
      file_size,
      mime_type,
      width,
      height,
      thumbnail_path,
      photo_taken_at,
      photo_latitude,
      photo_longitude,
      camera_make,
      camera_model,
      match_confidence,
      match_method,
      match_distance_meters,
      match_time_diff_seconds,
      is_primary,
    } = photoData;

    const result = await pool.query(
      `INSERT INTO photos (
        user_id,
        checkin_id,
        file_path,
        file_name,
        file_size,
        mime_type,
        width,
        height,
        thumbnail_path,
        photo_taken_at,
        photo_latitude,
        photo_longitude,
        camera_make,
        camera_model,
        match_confidence,
        match_method,
        match_distance_meters,
        match_time_diff_seconds,
        is_primary
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *`,
      [
        user_id,
        checkin_id || null,
        file_path,
        file_name,
        file_size,
        mime_type,
        width || null,
        height || null,
        thumbnail_path || null,
        photo_taken_at || null,
        photo_latitude || null,
        photo_longitude || null,
        camera_make || null,
        camera_model || null,
        match_confidence || null,
        match_method || 'no_match',
        match_distance_meters || null,
        match_time_diff_seconds || null,
        is_primary || false,
      ]
    );

    return result.rows[0];
  }

  /**
   * Get all photos for a user with optional filters
   */
  async getAllByUser(userId, options = {}) {
    const { limit = 100, offset = 0, matched = null } = options;

    let query = `
      SELECT p.*, c.checkin_date, v.name as venue_name, v.latitude as venue_latitude, v.longitude as venue_longitude
      FROM photos p
      LEFT JOIN checkins c ON p.checkin_id = c.id
      LEFT JOIN venues v ON c.venue_id = v.id
      WHERE p.user_id = $1
    `;

    const params = [userId];

    // Filter by matched/unmatched
    if (matched === true) {
      query += ' AND p.checkin_id IS NOT NULL';
    } else if (matched === false) {
      query += ' AND p.checkin_id IS NULL';
    }

    query += ' ORDER BY p.created_at DESC LIMIT $2 OFFSET $3';
    params.push(limit, offset);

    const result = await pool.query(query, params);
    return result.rows;
  }

  /**
   * Get photos for a specific check-in
   */
  async getByCheckin(checkinId) {
    const result = await pool.query(
      `SELECT * FROM photos
      WHERE checkin_id = $1
      ORDER BY is_primary DESC, created_at ASC`,
      [checkinId]
    );

    return result.rows;
  }

  /**
   * Get unmatched photos for a user
   */
  async getUnmatched(userId) {
    const result = await pool.query(
      `SELECT * FROM photos
      WHERE user_id = $1 AND checkin_id IS NULL
      ORDER BY created_at DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Get photo by ID
   */
  async getById(photoId) {
    const result = await pool.query('SELECT * FROM photos WHERE id = $1', [photoId]);
    return result.rows[0];
  }

  /**
   * Associate photo with check-in (manual matching)
   */
  async associateWithCheckin(photoId, checkinId, userId) {
    const result = await pool.query(
      `UPDATE photos
      SET checkin_id = $1,
          match_method = 'manual',
          match_confidence = 100,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2 AND user_id = $3
      RETURNING *`,
      [checkinId, photoId, userId]
    );

    return result.rows[0];
  }

  /**
   * Update photo match data (for rematching)
   */
  async updateMatch(photoId, userId, matchData) {
    const { checkin_id, match_method, match_confidence, match_distance_meters, match_time_diff_seconds } = matchData;

    const result = await pool.query(
      `UPDATE photos
      SET checkin_id = $1,
          match_method = $2,
          match_confidence = $3,
          match_distance_meters = $4,
          match_time_diff_seconds = $5,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $6 AND user_id = $7
      RETURNING *`,
      [checkin_id, match_method, match_confidence, match_distance_meters, match_time_diff_seconds, photoId, userId]
    );

    return result.rows[0];
  }

  /**
   * Set a photo as primary for its check-in
   */
  async setPrimary(photoId, checkinId, userId) {
    // First, unset all other primary photos for this check-in
    await pool.query(
      `UPDATE photos
      SET is_primary = false
      WHERE checkin_id = $1 AND user_id = $2`,
      [checkinId, userId]
    );

    // Set the specified photo as primary
    const result = await pool.query(
      `UPDATE photos
      SET is_primary = true,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND user_id = $2 AND checkin_id = $3
      RETURNING *`,
      [photoId, userId, checkinId]
    );

    return result.rows[0];
  }

  /**
   * Delete photo and return file paths for cleanup
   */
  async delete(photoId, userId) {
    const result = await pool.query(
      `DELETE FROM photos
      WHERE id = $1 AND user_id = $2
      RETURNING file_path, thumbnail_path`,
      [photoId, userId]
    );

    return result.rows[0];
  }

  /**
   * Get photo statistics for a user
   */
  async getStats(userId) {
    const result = await pool.query(
      `SELECT
        COUNT(*) as total_photos,
        COUNT(checkin_id) as matched_photos,
        COUNT(*) FILTER (WHERE checkin_id IS NULL) as unmatched_photos,
        AVG(match_confidence) FILTER (WHERE match_confidence IS NOT NULL) as avg_confidence,
        COUNT(DISTINCT checkin_id) FILTER (WHERE checkin_id IS NOT NULL) as checkins_with_photos
      FROM photos
      WHERE user_id = $1`,
      [userId]
    );

    const stats = result.rows[0];

    return {
      totalPhotos: parseInt(stats.total_photos) || 0,
      matchedPhotos: parseInt(stats.matched_photos) || 0,
      unmatchedPhotos: parseInt(stats.unmatched_photos) || 0,
      avgConfidence: parseFloat(stats.avg_confidence) || 0,
      checkinsWithPhotos: parseInt(stats.checkins_with_photos) || 0,
    };
  }
}

module.exports = new PhotoModel();
