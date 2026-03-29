import { useState, useRef } from 'react';
import { FaUpload, FaTimes, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import photoService from '../../services/photoService';

const PhotoUploadModal = ({ isOpen, onClose, onUploadComplete }) => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResults, setUploadResults] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    setUploadResults(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith('image/')
    );

    if (files.length > 0) {
      setSelectedFiles(files);
      setUploadResults(null);
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Please select photos to upload');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const results = await photoService.uploadPhotos(selectedFiles, (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setUploadProgress(percentCompleted);
      });

      setUploadResults(results);

      toast.success(`Uploaded ${results.results.successful.length} photos successfully`);

      if (results.results.failed.length > 0) {
        toast.warning(
          `${results.results.failed.length} photos failed to upload`
        );
      }

      if (onUploadComplete) {
        onUploadComplete(results);
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload photos');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFiles([]);
    setUploadResults(null);
    setUploadProgress(0);
    onClose();
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>Upload Photos</h2>
          <button onClick={handleClose} style={styles.closeButton}>
            <FaTimes />
          </button>
        </div>

        <div style={styles.content}>
          {/* File input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/heic,image/heif"
            multiple
            onChange={handleFileSelect}
            style={styles.fileInput}
          />

          {/* Drag and drop area */}
          {!uploadResults && (
            <div
              style={{
                ...styles.dropZone,
                ...(isDragging ? styles.dropZoneDragging : {}),
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleBrowseClick}
            >
              <FaUpload size={48} color="#999" />
              <p style={styles.dropZoneText}>
                Drag and drop photos here, or click to browse
              </p>
              <p style={styles.dropZoneSubtext}>
                Supports JPEG, PNG, HEIC (max 10MB per file)
              </p>
            </div>
          )}

          {/* Selected files */}
          {selectedFiles.length > 0 && !uploadResults && (
            <div style={styles.selectedFiles}>
              <p style={styles.selectedFilesTitle}>
                {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''}{' '}
                selected
              </p>
              <div style={styles.fileList}>
                {selectedFiles.map((file, index) => (
                  <div key={index} style={styles.fileItem}>
                    {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload progress */}
          {uploading && (
            <div style={styles.progressContainer}>
              <div style={styles.progressBar}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${uploadProgress}%`,
                  }}
                />
              </div>
              <p style={styles.progressText}>{uploadProgress}% uploaded</p>
            </div>
          )}

          {/* Upload results */}
          {uploadResults && (
            <div style={styles.results}>
              <h3 style={styles.resultsTitle}>Upload Complete</h3>

              {uploadResults.results.successful.length > 0 && (
                <div style={styles.resultSection}>
                  <h4 style={styles.resultSectionTitle}>
                    <FaCheckCircle color="#4CAF50" />{' '}
                    {uploadResults.results.successful.length} Successful
                  </h4>
                  <div style={styles.resultList}>
                    {uploadResults.results.successful.map((result, index) => (
                      <div key={index} style={styles.resultItem}>
                        <span style={styles.resultFilename}>{result.filename}</span>
                        {result.matched ? (
                          <span style={styles.matchedBadge}>
                            Matched ({result.matchConfidence.toFixed(0)}%)
                          </span>
                        ) : (
                          <span style={styles.unmatchedBadge}>Unmatched</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {uploadResults.results.failed.length > 0 && (
                <div style={styles.resultSection}>
                  <h4 style={styles.resultSectionTitle}>
                    <FaTimesCircle color="#f44336" />{' '}
                    {uploadResults.results.failed.length} Failed
                  </h4>
                  <div style={styles.resultList}>
                    {uploadResults.results.failed.map((result, index) => (
                      <div key={index} style={styles.resultItem}>
                        <span style={styles.resultFilename}>{result.filename}</span>
                        <span style={styles.errorText}>{result.error}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer buttons */}
        <div style={styles.footer}>
          {!uploadResults ? (
            <>
              <button onClick={handleClose} style={styles.cancelButton}>
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={selectedFiles.length === 0 || uploading}
                style={{
                  ...styles.uploadButton,
                  ...(selectedFiles.length === 0 || uploading
                    ? styles.uploadButtonDisabled
                    : {}),
                }}
              >
                {uploading ? 'Uploading...' : 'Upload Photos'}
              </button>
            </>
          ) : (
            <button onClick={handleClose} style={styles.uploadButton}>
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '80vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px',
    borderBottom: '1px solid #eee',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 'bold',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '20px',
    cursor: 'pointer',
    color: '#666',
    padding: '4px',
  },
  content: {
    padding: '20px',
    overflowY: 'auto',
    flex: 1,
  },
  fileInput: {
    display: 'none',
  },
  dropZone: {
    border: '2px dashed #ccc',
    borderRadius: '8px',
    padding: '40px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  dropZoneDragging: {
    borderColor: '#3388ff',
    backgroundColor: '#f0f8ff',
  },
  dropZoneText: {
    marginTop: '16px',
    fontSize: '16px',
    color: '#333',
  },
  dropZoneSubtext: {
    marginTop: '8px',
    fontSize: '13px',
    color: '#666',
  },
  selectedFiles: {
    marginTop: '20px',
  },
  selectedFilesTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    marginBottom: '10px',
  },
  fileList: {
    maxHeight: '200px',
    overflowY: 'auto',
    border: '1px solid #eee',
    borderRadius: '6px',
    padding: '10px',
  },
  fileItem: {
    fontSize: '13px',
    padding: '6px 0',
    borderBottom: '1px solid #f5f5f5',
  },
  progressContainer: {
    marginTop: '20px',
  },
  progressBar: {
    width: '100%',
    height: '8px',
    backgroundColor: '#eee',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3388ff',
    transition: 'width 0.3s',
  },
  progressText: {
    marginTop: '8px',
    fontSize: '14px',
    textAlign: 'center',
    color: '#666',
  },
  results: {
    marginTop: '20px',
  },
  resultsTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '16px',
  },
  resultSection: {
    marginBottom: '20px',
  },
  resultSectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '10px',
  },
  resultList: {
    border: '1px solid #eee',
    borderRadius: '6px',
    padding: '10px',
  },
  resultItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #f5f5f5',
    fontSize: '13px',
  },
  resultFilename: {
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  matchedBadge: {
    backgroundColor: '#e8f5e9',
    color: '#4CAF50',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    marginLeft: '8px',
  },
  unmatchedBadge: {
    backgroundColor: '#fff3e0',
    color: '#ff9800',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    marginLeft: '8px',
  },
  errorText: {
    color: '#f44336',
    fontSize: '12px',
    marginLeft: '8px',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    padding: '20px',
    borderTop: '1px solid #eee',
  },
  cancelButton: {
    padding: '10px 20px',
    background: '#f5f5f5',
    color: '#333',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  uploadButton: {
    padding: '10px 20px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  uploadButtonDisabled: {
    background: '#ccc',
    cursor: 'not-allowed',
  },
};

export default PhotoUploadModal;
