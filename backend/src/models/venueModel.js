const { pool } = require('../config/database');

class VenueModel {
  /**
   * Find venue by Foursquare venue ID
   */
  async findByFoursquareId(foursquareVenueId) {
    const result = await pool.query(
      'SELECT * FROM venues WHERE foursquare_venue_id = $1',
      [foursquareVenueId]
    );
    return result.rows[0];
  }

  /**
   * Find venue by UUID
   */
  async findById(id) {
    const result = await pool.query(
      'SELECT * FROM venues WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  /**
   * Create a new venue
   */
  async create(venueData) {
    const {
      foursquare_venue_id,
      name,
      latitude,
      longitude,
      address,
      city,
      state,
      country,
      postal_code,
      category,
      category_icon_url,
    } = venueData;

    const result = await pool.query(
      `INSERT INTO venues (
        foursquare_venue_id,
        name,
        latitude,
        longitude,
        address,
        city,
        state,
        country,
        postal_code,
        category,
        category_icon_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        foursquare_venue_id,
        name,
        latitude,
        longitude,
        address || null,
        city || null,
        state || null,
        country || null,
        postal_code || null,
        category || null,
        category_icon_url || null,
      ]
    );

    return result.rows[0];
  }

  /**
   * Update venue data
   */
  async update(id, venueData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(venueData).forEach((key) => {
      if (venueData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(venueData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE venues SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    return result.rows[0];
  }

  /**
   * Get all venues with check-in counts for a user
   */
  async getVenuesWithFrequency(userId) {
    const result = await pool.query(
      `SELECT
        v.*,
        COUNT(c.id) as checkin_count,
        MAX(c.checkin_date) as last_visit_date,
        MIN(c.checkin_date) as first_visit_date
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1
      GROUP BY v.id
      ORDER BY checkin_count DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Search venues by name
   */
  async search(query, userId) {
    const result = await pool.query(
      `SELECT DISTINCT v.*, COUNT(c.id) as checkin_count
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1 AND v.name ILIKE $2
      GROUP BY v.id
      ORDER BY checkin_count DESC`,
      [userId, `%${query}%`]
    );

    return result.rows;
  }

  /**
   * Get top N most visited venues
   */
  async getTopVenues(userId, limit = 10) {
    const result = await pool.query(
      `SELECT
        v.*,
        COUNT(c.id) as checkin_count
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1
      GROUP BY v.id
      ORDER BY checkin_count DESC
      LIMIT $2`,
      [userId, limit]
    );

    return result.rows;
  }

  /**
   * Get venues with sorting options
   */
  async getVenuesWithSorting(userId, sortBy = 'most_visited', limit = 50) {
    let orderBy = 'checkin_count DESC';

    switch (sortBy) {
      case 'most_visited':
        orderBy = 'checkin_count DESC';
        break;
      case 'least_visited':
        orderBy = 'checkin_count ASC';
        break;
      case 'recently_visited':
        orderBy = 'last_visit_date DESC';
        break;
      case 'first_visited':
        orderBy = 'first_visit_date ASC';
        break;
      case 'alphabetical':
        orderBy = 'v.name ASC';
        break;
      case 'alphabetical_reverse':
        orderBy = 'v.name DESC';
        break;
      default:
        orderBy = 'checkin_count DESC';
    }

    const result = await pool.query(
      `SELECT
        v.*,
        COUNT(c.id) as checkin_count,
        MAX(c.checkin_date) as last_visit_date,
        MIN(c.checkin_date) as first_visit_date
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1
      GROUP BY v.id
      ORDER BY ${orderBy}
      LIMIT $2`,
      [userId, limit]
    );

    return result.rows;
  }

  /**
   * Get nearby venues for a specific venue (within ~5km radius)
   */
  async getNearbyVenues(userId, venueId, radiusKm = 5) {
    const result = await pool.query(
      `WITH target_venue AS (
        SELECT latitude, longitude FROM venues WHERE id = $2
      )
      SELECT
        v.*,
        COUNT(c.id) as checkin_count,
        MAX(c.checkin_date) as last_visit_date,
        (
          6371 * acos(
            cos(radians((SELECT latitude FROM target_venue))) *
            cos(radians(v.latitude)) *
            cos(radians(v.longitude) - radians((SELECT longitude FROM target_venue))) +
            sin(radians((SELECT latitude FROM target_venue))) *
            sin(radians(v.latitude))
          )
        ) as distance
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1
        AND v.id != $2
      GROUP BY v.id
      HAVING (
        6371 * acos(
          cos(radians((SELECT latitude FROM target_venue))) *
          cos(radians(v.latitude)) *
          cos(radians(v.longitude) - radians((SELECT longitude FROM target_venue))) +
          sin(radians((SELECT latitude FROM target_venue))) *
          sin(radians(v.latitude))
        )
      ) <= $3
      ORDER BY distance ASC
      LIMIT 20`,
      [userId, venueId, radiusKm]
    );

    return result.rows;
  }

  /**
   * Get all unique categories for a user's venues
   */
  async getCategories(userId) {
    const result = await pool.query(
      `SELECT DISTINCT v.category, COUNT(c.id) as checkin_count
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1 AND v.category IS NOT NULL
      GROUP BY v.category
      ORDER BY checkin_count DESC`,
      [userId]
    );

    return result.rows;
  }

  /**
   * Get venues by category for a user
   */
  async getVenuesByCategory(userId, category) {
    const result = await pool.query(
      `SELECT
        v.*,
        COUNT(c.id) as checkin_count,
        MAX(c.checkin_date) as last_visit_date,
        MIN(c.checkin_date) as first_visit_date
      FROM venues v
      JOIN checkins c ON v.id = c.venue_id
      WHERE c.user_id = $1 AND v.category = $2
      GROUP BY v.id
      ORDER BY checkin_count DESC`,
      [userId, category]
    );

    return result.rows;
  }
}

module.exports = new VenueModel();
