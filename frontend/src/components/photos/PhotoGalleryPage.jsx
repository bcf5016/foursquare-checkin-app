import { useState, useEffect } from 'react';
import { FaUpload, FaTrash, FaCheckCircle, FaTimesCircle, FaCamera } from 'react-icons/fa';
import { toast } from 'react-toastify';
import photoService from '../../services/photoService';
import PhotoUploadModal from './PhotoUploadModal';

const PhotoGalleryPage = () => {
  const [photos, setPhotos] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'matched', 'unmatched'
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  useEffect(() => {
    loadPhotos();
    loadStats();
  }, [filter]);

  const loadPhotos = async () => {
    setLoading(true);
    try {
      const matchedFilter =
        filter === 'matched' ? true : filter === 'unmatched' ? false : null;

      const response = await photoService.getAllPhotos({
        matched: matchedFilter,
        limit: 100,
      });

      setPhotos(response.photos || []);
    } catch (error) {
      console.error('Failed to load photos:', error);
      toast.error('Failed to load photos');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await photoService.getPhotoStats();
      setStats(response.stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!confirm('Are you sure you want to delete this photo?')) {
      return;
    }

    try {
      await photoService.deletePhoto(photoId);
      toast.success('Photo deleted successfully');
      loadPhotos();
      loadStats();
    } catch (error) {
      console.error('Failed to delete photo:', error);
      toast.error('Failed to delete photo');
    }
  };

  const handleUploadComplete = () => {
    setUploadModalOpen(false);
    loadPhotos();
    loadStats();
  };

  const getMatchBadgeStyle = (photo) => {
    if (!photo.checkin_id) {
      return styles.unmatchedBadge;
    }

    if (photo.match_method === 'manual') {
      return styles.manualBadge;
    }

    if (photo.match_confidence >= 80) {
      return styles.highConfidenceBadge;
    }

    return styles.lowConfidenceBadge;
  };

  const getMatchBadgeText = (photo) => {
    if (!photo.checkin_id) {
      return 'Unmatched';
    }

    if (photo.match_method === 'manual') {
      return 'Manual';
    }

    return `${photo.match_confidence.toFixed(0)}%`;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Photo Gallery</h1>
        <button onClick={() => setUploadModalOpen(true)} style={styles.uploadButton}>
          <FaUpload /> Upload Photos
        </button>
      </div>

      {/* Statistics Bar */}
      {stats && (
        <div style={styles.statsBar}>
          <div style={styles.statItem}>
            <FaCamera size={20} color="#666" />
            <div style={styles.statText}>
              <strong>{stats.totalPhotos}</strong>
              <span>Total Photos</span>
            </div>
          </div>
          <div style={styles.statItem}>
            <FaCheckCircle size={20} color="#4CAF50" />
            <div style={styles.statText}>
              <strong>{stats.matchedPhotos}</strong>
              <span>Matched</span>
            </div>
          </div>
          <div style={styles.statItem}>
            <FaTimesCircle size={20} color="#ff9800" />
            <div style={styles.statText}>
              <strong>{stats.unmatchedPhotos}</strong>
              <span>Unmatched</span>
            </div>
          </div>
          {stats.avgConfidence > 0 && (
            <div style={styles.statItem}>
              <div style={styles.statText}>
                <strong>{stats.avgConfidence.toFixed(0)}%</strong>
                <span>Avg Confidence</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter Tabs */}
      <div style={styles.filterTabs}>
        <button
          onClick={() => setFilter('all')}
          style={{
            ...styles.filterTab,
            ...(filter === 'all' ? styles.filterTabActive : {}),
          }}
        >
          All Photos
        </button>
        <button
          onClick={() => setFilter('matched')}
          style={{
            ...styles.filterTab,
            ...(filter === 'matched' ? styles.filterTabActive : {}),
          }}
        >
          Matched
        </button>
        <button
          onClick={() => setFilter('unmatched')}
          style={{
            ...styles.filterTab,
            ...(filter === 'unmatched' ? styles.filterTabActive : {}),
          }}
        >
          Unmatched
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={styles.loadingContainer}>
          <p>Loading photos...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && photos.length === 0 && (
        <div style={styles.emptyState}>
          <FaCamera size={64} color="#ccc" />
          <h2 style={styles.emptyTitle}>No photos yet</h2>
          <p style={styles.emptyText}>
            Upload photos to see them matched with your check-ins
          </p>
          <button
            onClick={() => setUploadModalOpen(true)}
            style={styles.emptyUploadButton}
          >
            <FaUpload /> Upload Your First Photos
          </button>
        </div>
      )}

      {/* Photo Grid */}
      {!loading && photos.length > 0 && (
        <div style={styles.photoGrid}>
          {photos.map((photo) => (
            <div key={photo.id} style={styles.photoCard}>
              <div style={styles.photoImageContainer}>
                <img
                  src={photoService.getPhotoUrl(photo.id, true)}
                  alt={photo.file_name}
                  style={styles.photoImage}
                />
                <div style={styles.photoOverlay}>
                  <button
                    onClick={() => handleDeletePhoto(photo.id)}
                    style={styles.deleteButton}
                    title="Delete photo"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
              <div style={styles.photoInfo}>
                <div style={styles.photoFilename}>{photo.file_name}</div>
                <div style={getMatchBadgeStyle(photo)}>
                  {getMatchBadgeText(photo)}
                </div>
              </div>
              {photo.venue_name && (
                <div style={styles.venueInfo}>
                  <small>{photo.venue_name}</small>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <PhotoUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 'bold',
  },
  uploadButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500',
  },
  statsBar: {
    display: 'flex',
    gap: '20px',
    padding: '20px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  statText: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.2',
  },
  filterTabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    borderBottom: '2px solid #eee',
  },
  filterTab: {
    padding: '12px 24px',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '500',
    color: '#666',
    marginBottom: '-2px',
  },
  filterTabActive: {
    color: '#3388ff',
    borderBottomColor: '#3388ff',
  },
  loadingContainer: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#666',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
  },
  emptyTitle: {
    fontSize: '24px',
    color: '#333',
    marginTop: '20px',
    marginBottom: '10px',
  },
  emptyText: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '24px',
  },
  emptyUploadButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 28px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '500',
  },
  photoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '20px',
  },
  photoCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  photoImageContainer: {
    position: 'relative',
    width: '100%',
    paddingBottom: '100%',
    backgroundColor: '#f5f5f5',
    overflow: 'hidden',
  },
  photoImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  photoOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: '8px',
    opacity: 0,
    transition: 'opacity 0.2s',
  },
  deleteButton: {
    background: 'rgba(244, 67, 54, 0.9)',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '8px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  photoInfo: {
    padding: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
  },
  photoFilename: {
    fontSize: '13px',
    color: '#333',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    flex: 1,
  },
  unmatchedBadge: {
    backgroundColor: '#fff3e0',
    color: '#ff9800',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  manualBadge: {
    backgroundColor: '#e3f2fd',
    color: '#2196F3',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  highConfidenceBadge: {
    backgroundColor: '#e8f5e9',
    color: '#4CAF50',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  lowConfidenceBadge: {
    backgroundColor: '#fff3e0',
    color: '#ff9800',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  venueInfo: {
    padding: '0 12px 12px 12px',
    fontSize: '12px',
    color: '#666',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
};

export default PhotoGalleryPage;
