const exifr = require('exifr');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const photoConfig = require('../config/photoConfig');

class PhotoService {
  /**
   * Extract EXIF metadata from photo
   * @param {string} filePath - Absolute path to photo file
   * @returns {Promise<Object>} EXIF data with GPS, timestamp, camera info
   */
  async extractExifData(filePath) {
    try {
      const exif = await exifr.parse(filePath, {
        gps: true,
        pick: ['DateTimeOriginal', 'CreateDate', 'GPSLatitude', 'GPSLongitude', 'Make', 'Model'],
      });

      if (!exif) {
        return null;
      }

      return {
        timestamp: exif.DateTimeOriginal || exif.CreateDate || null,
        latitude: exif.GPSLatitude || exif.latitude || null,
        longitude: exif.GPSLongitude || exif.longitude || null,
        make: exif.Make || null,
        model: exif.Model || null,
      };
    } catch (error) {
      console.error('Error extracting EXIF data:', error);
      return null;
    }
  }

  /**
   * Generate thumbnail for photo
   * @param {string} sourcePath - Source photo path
   * @param {string} userId - User ID for directory organization
   * @returns {Promise<string>} Thumbnail file path
   */
  async generateThumbnail(sourcePath, userId) {
    try {
      const thumbnailDir = path.join(photoConfig.thumbnailStoragePath, userId);

      // Ensure directory exists
      if (!fs.existsSync(thumbnailDir)) {
        fs.mkdirSync(thumbnailDir, { recursive: true });
      }

      const filename = path.basename(sourcePath);
      const thumbnailPath = path.join(thumbnailDir, filename);

      await sharp(sourcePath)
        .resize(photoConfig.thumbnailSize, photoConfig.thumbnailSize, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);

      return thumbnailPath;
    } catch (error) {
      console.error('Error generating thumbnail:', error);
      return null;
    }
  }

  /**
   * Get image dimensions
   * @param {string} filePath - Path to image file
   * @returns {Promise<Object>} Width and height
   */
  async getImageDimensions(filePath) {
    try {
      const metadata = await sharp(filePath).metadata();
      return {
        width: metadata.width,
        height: metadata.height,
      };
    } catch (error) {
      console.error('Error getting image dimensions:', error);
      return { width: null, height: null };
    }
  }

  /**
   * Calculate distance between two GPS coordinates using Haversine formula
   * @param {number} lat1 - Latitude 1
   * @param {number} lon1 - Longitude 1
   * @param {number} lat2 - Latitude 2
   * @param {number} lon2 - Longitude 2
   * @returns {number} Distance in meters
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Match photo to check-in based on GPS and timestamp
   * @param {Object} photoMetadata - Photo metadata with timestamp, latitude, longitude
   * @param {Array} userCheckins - Array of user's check-ins with venue info
   * @returns {Object} Best match with confidence score and method
   */
  matchPhotoToCheckin(photoMetadata, userCheckins) {
    const { timestamp, latitude, longitude } = photoMetadata;

    // No match if missing required data
    if (!timestamp || !latitude || !longitude || !userCheckins.length) {
      return {
        checkinId: null,
        matchMethod: 'no_match',
        matchConfidence: 0,
        matchDistanceMeters: null,
        matchTimeDiffSeconds: null,
      };
    }

    const photoTime = new Date(timestamp).getTime() / 1000; // Convert to seconds
    const thresholds = photoConfig.matchingThresholds;

    let bestMatch = null;
    let bestScore = 0;

    for (const checkin of userCheckins) {
      // Skip check-ins without location data
      if (!checkin.latitude || !checkin.longitude) {
        continue;
      }

      // Calculate distance
      const distance = this.calculateDistance(
        latitude,
        longitude,
        checkin.latitude,
        checkin.longitude
      );

      // Calculate time difference
      const checkinTime = new Date(checkin.checkin_date).getTime() / 1000;
      const timeDiff = Math.abs(photoTime - checkinTime);

      // Filter: Must be within max distance and time window
      if (distance > thresholds.maxDistance || timeDiff > thresholds.nearbyTimeWindow) {
        continue;
      }

      // Calculate score (0-100)
      // Distance score: 50 points (closer = higher)
      const distanceScore = Math.max(0, 50 * (1 - distance / thresholds.maxDistance));

      // Time score: 50 points (closer in time = higher)
      const timeScore = Math.max(0, 50 * (1 - timeDiff / thresholds.nearbyTimeWindow));

      const totalScore = distanceScore + timeScore;

      if (totalScore > bestScore) {
        bestScore = totalScore;
        bestMatch = {
          checkinId: checkin.id,
          distance,
          timeDiff,
        };
      }
    }

    // No match found
    if (!bestMatch) {
      return {
        checkinId: null,
        matchMethod: 'no_match',
        matchConfidence: 0,
        matchDistanceMeters: null,
        matchTimeDiffSeconds: null,
      };
    }

    // Determine match quality
    let matchMethod = 'auto_nearby';
    if (
      bestMatch.distance <= thresholds.highConfidenceDistance &&
      bestMatch.timeDiff <= thresholds.highConfidenceTime
    ) {
      matchMethod = 'auto_exact';
    }

    return {
      checkinId: bestMatch.checkinId,
      matchMethod,
      matchConfidence: Math.round(bestScore * 100) / 100, // Round to 2 decimals
      matchDistanceMeters: Math.round(bestMatch.distance * 100) / 100,
      matchTimeDiffSeconds: Math.round(bestMatch.timeDiff),
    };
  }
}

module.exports = new PhotoService();
