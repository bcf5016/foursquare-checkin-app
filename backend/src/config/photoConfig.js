module.exports = {
  photoStoragePath: './storage/photos',
  thumbnailStoragePath: './storage/thumbnails',
  maxPhotoSize: 10 * 1024 * 1024, // 10MB
  maxPhotosPerUpload: 50,
  thumbnailSize: 300, // 300px
  acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/heic', 'image/heif'],
  matchingThresholds: {
    exactTimeWindow: 3600, // 1 hour in seconds
    nearbyTimeWindow: 86400, // 24 hours in seconds
    maxDistance: 500, // 500 meters
    highConfidenceDistance: 50, // 50 meters
    highConfidenceTime: 1800, // 30 minutes in seconds
  },
};
