const photoModel = require('../models/photoModel');
const checkinModel = require('../models/checkinModel');
const photoService = require('../services/photoService');
const fs = require('fs');
const path = require('path');

class PhotoController {
  /**
   * Upload and process photos
   * POST /api/photos/upload
   */
  async uploadPhotos(req, res) {
    try {
      const userId = req.user.id;
      const files = req.files;

      if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      // Get user's check-ins for matching
      const userCheckins = await checkinModel.getAllByUser(userId);

      const results = {
        successful: [],
        failed: [],
      };

      for (const file of files) {
        try {
          // Extract EXIF data
          const exifData = await photoService.extractExifData(file.path);

          // Get image dimensions
          const dimensions = await photoService.getImageDimensions(file.path);

          // Generate thumbnail
          const thumbnailPath = await photoService.generateThumbnail(file.path, userId);

          // Match photo to check-in
          const matchResult = exifData
            ? photoService.matchPhotoToCheckin(
                {
                  timestamp: exifData.timestamp,
                  latitude: exifData.latitude,
                  longitude: exifData.longitude,
                },
                userCheckins
              )
            : {
                checkinId: null,
                matchMethod: 'no_match',
                matchConfidence: 0,
                matchDistanceMeters: null,
                matchTimeDiffSeconds: null,
              };

          // Save to database
          const photoData = {
            user_id: userId,
            checkin_id: matchResult.checkinId,
            file_path: file.path,
            file_name: file.originalname,
            file_size: file.size,
            mime_type: file.mimetype,
            width: dimensions.width,
            height: dimensions.height,
            thumbnail_path: thumbnailPath,
            photo_taken_at: exifData?.timestamp || null,
            photo_latitude: exifData?.latitude || null,
            photo_longitude: exifData?.longitude || null,
            camera_make: exifData?.make || null,
            camera_model: exifData?.model || null,
            match_confidence: matchResult.matchConfidence,
            match_method: matchResult.matchMethod,
            match_distance_meters: matchResult.matchDistanceMeters,
            match_time_diff_seconds: matchResult.matchTimeDiffSeconds,
            is_primary: false,
          };

          const photo = await photoModel.create(photoData);

          results.successful.push({
            id: photo.id,
            filename: file.originalname,
            matched: !!matchResult.checkinId,
            matchConfidence: matchResult.matchConfidence,
            matchMethod: matchResult.matchMethod,
          });
        } catch (error) {
          console.error(`Error processing file ${file.originalname}:`, error);

          // Clean up file on error
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }

          results.failed.push({
            filename: file.originalname,
            error: error.message,
          });
        }
      }

      res.json({
        message: `Uploaded ${results.successful.length} of ${files.length} photos`,
        results,
      });
    } catch (error) {
      console.error('Error uploading photos:', error);
      res.status(500).json({ error: 'Failed to upload photos' });
    }
  }

  /**
   * Get all photos for the authenticated user
   * GET /api/photos
   */
  async getAllPhotos(req, res) {
    try {
      const userId = req.user.id;
      const { limit, offset, matched } = req.query;

      const options = {
        limit: limit ? parseInt(limit) : 100,
        offset: offset ? parseInt(offset) : 0,
        matched: matched === 'true' ? true : matched === 'false' ? false : null,
      };

      const photos = await photoModel.getAllByUser(userId, options);

      res.json({ photos });
    } catch (error) {
      console.error('Error fetching photos:', error);
      res.status(500).json({ error: 'Failed to fetch photos' });
    }
  }

  /**
   * Get photos for a specific check-in
   * GET /api/photos/checkin/:checkinId
   */
  async getPhotosByCheckin(req, res) {
    try {
      const { checkinId } = req.params;
      const photos = await photoModel.getByCheckin(checkinId);

      res.json({ photos });
    } catch (error) {
      console.error('Error fetching photos by check-in:', error);
      res.status(500).json({ error: 'Failed to fetch photos' });
    }
  }

  /**
   * Get unmatched photos
   * GET /api/photos/unmatched
   */
  async getUnmatchedPhotos(req, res) {
    try {
      const userId = req.user.id;
      const photos = await photoModel.getUnmatched(userId);

      res.json({ photos });
    } catch (error) {
      console.error('Error fetching unmatched photos:', error);
      res.status(500).json({ error: 'Failed to fetch unmatched photos' });
    }
  }

  /**
   * Get photo statistics
   * GET /api/photos/stats
   */
  async getPhotoStats(req, res) {
    try {
      const userId = req.user.id;
      const stats = await photoModel.getStats(userId);

      res.json({ stats });
    } catch (error) {
      console.error('Error fetching photo stats:', error);
      res.status(500).json({ error: 'Failed to fetch statistics' });
    }
  }

  /**
   * Serve photo file
   * GET /api/photos/:photoId/file
   */
  async servePhotoFile(req, res) {
    try {
      const { photoId } = req.params;
      const { thumbnail } = req.query;
      const userId = req.user.id;

      const photo = await photoModel.getById(photoId);

      if (!photo) {
        return res.status(404).json({ error: 'Photo not found' });
      }

      // Verify user owns the photo
      if (photo.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const filePath = thumbnail === 'true' && photo.thumbnail_path ? photo.thumbnail_path : photo.file_path;

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'File not found' });
      }

      res.sendFile(path.resolve(filePath));
    } catch (error) {
      console.error('Error serving photo file:', error);
      res.status(500).json({ error: 'Failed to serve photo' });
    }
  }

  /**
   * Manually associate photo with check-in
   * PUT /api/photos/:photoId/associate
   */
  async associatePhoto(req, res) {
    try {
      const { photoId } = req.params;
      const { checkinId } = req.body;
      const userId = req.user.id;

      if (!checkinId) {
        return res.status(400).json({ error: 'checkinId is required' });
      }

      const photo = await photoModel.associateWithCheckin(photoId, checkinId, userId);

      if (!photo) {
        return res.status(404).json({ error: 'Photo not found or access denied' });
      }

      res.json({ photo, message: 'Photo associated with check-in' });
    } catch (error) {
      console.error('Error associating photo:', error);
      res.status(500).json({ error: 'Failed to associate photo' });
    }
  }

  /**
   * Set photo as primary for its check-in
   * PUT /api/photos/:photoId/set-primary
   */
  async setPrimaryPhoto(req, res) {
    try {
      const { photoId } = req.params;
      const userId = req.user.id;

      // Get photo to check if it has a check-in
      const photoCheck = await photoModel.getById(photoId);

      if (!photoCheck) {
        return res.status(404).json({ error: 'Photo not found' });
      }

      if (photoCheck.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      if (!photoCheck.checkin_id) {
        return res.status(400).json({ error: 'Photo is not associated with a check-in' });
      }

      const photo = await photoModel.setPrimary(photoId, photoCheck.checkin_id, userId);

      res.json({ photo, message: 'Photo set as primary' });
    } catch (error) {
      console.error('Error setting primary photo:', error);
      res.status(500).json({ error: 'Failed to set primary photo' });
    }
  }

  /**
   * Re-run matching algorithm for a photo
   * POST /api/photos/:photoId/rematch
   */
  async rematchPhoto(req, res) {
    try {
      const { photoId } = req.params;
      const userId = req.user.id;

      const photo = await photoModel.getById(photoId);

      if (!photo) {
        return res.status(404).json({ error: 'Photo not found' });
      }

      if (photo.user_id !== userId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Need EXIF data to rematch
      if (!photo.photo_taken_at || !photo.photo_latitude || !photo.photo_longitude) {
        return res.status(400).json({ error: 'Photo lacks GPS/timestamp data for matching' });
      }

      // Get user's check-ins
      const userCheckins = await checkinModel.getAllByUser(userId);

      // Re-run matching
      const matchResult = photoService.matchPhotoToCheckin(
        {
          timestamp: photo.photo_taken_at,
          latitude: photo.photo_latitude,
          longitude: photo.photo_longitude,
        },
        userCheckins
      );

      // Update photo with new match
      const updatedPhoto = await photoModel.updateMatch(photoId, userId, {
        checkin_id: matchResult.checkinId,
        match_method: matchResult.matchMethod,
        match_confidence: matchResult.matchConfidence,
        match_distance_meters: matchResult.matchDistanceMeters,
        match_time_diff_seconds: matchResult.matchTimeDiffSeconds,
      });

      res.json({
        photo: updatedPhoto,
        message: 'Photo rematched successfully',
      });
    } catch (error) {
      console.error('Error rematching photo:', error);
      res.status(500).json({ error: 'Failed to rematch photo' });
    }
  }

  /**
   * Delete photo
   * DELETE /api/photos/:photoId
   */
  async deletePhoto(req, res) {
    try {
      const { photoId } = req.params;
      const userId = req.user.id;

      const deletedPhoto = await photoModel.delete(photoId, userId);

      if (!deletedPhoto) {
        return res.status(404).json({ error: 'Photo not found or access denied' });
      }

      // Clean up files
      if (deletedPhoto.file_path && fs.existsSync(deletedPhoto.file_path)) {
        fs.unlinkSync(deletedPhoto.file_path);
      }

      if (deletedPhoto.thumbnail_path && fs.existsSync(deletedPhoto.thumbnail_path)) {
        fs.unlinkSync(deletedPhoto.thumbnail_path);
      }

      res.json({ message: 'Photo deleted successfully' });
    } catch (error) {
      console.error('Error deleting photo:', error);
      res.status(500).json({ error: 'Failed to delete photo' });
    }
  }
}

module.exports = new PhotoController();
