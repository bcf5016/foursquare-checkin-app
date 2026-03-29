const { pool } = require('../config/database');

class UserModel {
  /**
   * Find user by Foursquare user ID
   */
  async findByFoursquareId(foursquareUserId) {
    const result = await pool.query(
      'SELECT * FROM users WHERE foursquare_user_id = $1',
      [foursquareUserId]
    );
    return result.rows[0];
  }

  /**
   * Find user by UUID
   */
  async findById(id) {
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  /**
   * Create a new user
   */
  async create(userData) {
    const {
      foursquare_user_id,
      first_name,
      last_name,
      email,
      profile_photo_url,
      access_token,
      refresh_token,
      token_expires_at,
    } = userData;

    const result = await pool.query(
      `INSERT INTO users (
        foursquare_user_id,
        first_name,
        last_name,
        email,
        profile_photo_url,
        access_token,
        refresh_token,
        token_expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        foursquare_user_id,
        first_name,
        last_name,
        email,
        profile_photo_url,
        access_token,
        refresh_token,
        token_expires_at,
      ]
    );

    return result.rows[0];
  }

  /**
   * Update user data
   */
  async update(id, userData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(userData).forEach((key) => {
      if (userData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(userData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    return result.rows[0];
  }

  /**
   * Update last sync timestamp
   */
  async updateLastSync(id) {
    const result = await pool.query(
      'UPDATE users SET last_sync_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  /**
   * Delete user and all related data (cascade)
   */
  async delete(id) {
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
    return true;
  }
}

module.exports = new UserModel();
