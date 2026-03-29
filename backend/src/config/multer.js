const multer = require('multer');
const path = require('path');
const fs = require('fs');
const photoConfig = require('./photoConfig');

// Ensure storage directory exists
const ensureDirectory = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Store in user-specific directory
    const userId = req.user.id; // Assumes authenticateToken middleware adds user to req
    const userDir = path.join(photoConfig.photoStoragePath, userId);
    ensureDirectory(userDir);
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: {timestamp}_{random}_{sanitized-original-name}
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const sanitizedName = file.originalname
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_{2,}/g, '_')
      .toLowerCase();
    const filename = `${timestamp}_${randomStr}_${sanitizedName}`;
    cb(null, filename);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  if (photoConfig.acceptedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Accepted types: ${photoConfig.acceptedMimeTypes.join(', ')}`), false);
  }
};

// Configure multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: photoConfig.maxPhotoSize,
    files: photoConfig.maxPhotosPerUpload,
  },
});

module.exports = upload;
