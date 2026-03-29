const { pool } = require('../config/database');

class PlaceDetailModel {
  /**
   * Find place details by venue ID
   */
  async findByVenueId(venueId) {
    const result = await pool.query(
      'SELECT * FROM place_details WHERE venue_id = $1',
      [venueId]
    );
    return result.rows[0];
  }

  /**
   * Create or update place details (upsert)
   */
  async upsert(venueId, placeData) {
    const {
      rating,
      user_ratings_total,
      price_level,
      phone_number,
      website,
      opening_hours,
      photos,
      reviews,
      raw_response,
      cache_expires_at,
    } = placeData;

    const result = await pool.query(
      `INSERT INTO place_details (
        venue_id,
        rating,
        user_ratings_total,
        price_level,
        phone_number,
        website,
        opening_hours,
        photos,
        reviews,
        raw_response,
        cached_at,
        cache_expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP, $11)
      ON CONFLICT (venue_id)
      DO UPDATE SET
        rating = EXCLUDED.rating,
        user_ratings_total = EXCLUDED.user_ratings_total,
        price_level = EXCLUDED.price_level,
        phone_number = EXCLUDED.phone_number,
        website = EXCLUDED.website,
        opening_hours = EXCLUDED.opening_hours,
        photos = EXCLUDED.photos,
        reviews = EXCLUDED.reviews,
        raw_response = EXCLUDED.raw_response,
        cached_at = CURRENT_TIMESTAMP,
        cache_expires_at = EXCLUDED.cache_expires_at
      RETURNING *`,
      [
        venueId,
        rating || null,
        user_ratings_total || null,
        price_level || null,
        phone_number || null,
        website || null,
        opening_hours || null,
        photos || null,
        reviews || null,
        raw_response || null,
        cache_expires_at,
      ]
    );

    return result.rows[0];
  }

  /**
   * Check if cache is expired
   */
  async isCacheExpired(venueId) {
    const result = await pool.query(
      'SELECT cache_expires_at < CURRENT_TIMESTAMP as expired FROM place_details WHERE venue_id = $1',
      [venueId]
    );

    if (!result.rows[0]) return true; // No cache exists
    return result.rows[0].expired;
  }

  /**
   * Delete place details
   */
  async delete(venueId) {
    await pool.query('DELETE FROM place_details WHERE venue_id = $1', [venueId]);
    return true;
  }

  /**
   * Clean up expired cache entries
   */
  async cleanupExpired() {
    const result = await pool.query(
      'DELETE FROM place_details WHERE cache_expires_at < CURRENT_TIMESTAMP RETURNING *'
    );

    return result.rows.length;
  }
}

module.exports = new PlaceDetailModel();
