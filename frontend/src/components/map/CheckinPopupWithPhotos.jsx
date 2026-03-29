import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatRelativeTime } from '../../utils/formatters';
import { FaMapMarkerAlt, FaStar, FaPhone, FaGlobe, FaChevronLeft, FaChevronRight, FaCamera } from 'react-icons/fa';
import api from '../../services/api';
import photoService from '../../services/photoService';

const CheckinPopupWithPhotos = ({ venue, checkinId }) => {
  const navigate = useNavigate();
  const [placeDetails, setPlaceDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [loadingPhotos, setLoadingPhotos] = useState(true);

  useEffect(() => {
    // Only fetch if venue has enough check-ins
    if (venue.checkin_count >= 3) {
      loadPlaceDetails();
    }
  }, [venue.id]);

  useEffect(() => {
    if (checkinId) {
      loadPhotos();
    }
  }, [checkinId]);

  const loadPlaceDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/places/venue/${venue.id}`);
      setPlaceDetails(response.data);
    } catch (error) {
      console.error('Failed to load place details:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPhotos = async () => {
    setLoadingPhotos(true);
    try {
      const response = await photoService.getPhotosByCheckin(checkinId);
      setPhotos(response.photos || []);
    } catch (error) {
      console.error('Failed to load photos:', error);
      setPhotos([]);
    } finally {
      setLoadingPhotos(false);
    }
  };

  const handleViewDetails = () => {
    navigate(`/venues/${venue.id}`);
  };

  const handlePrevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const currentPhoto = photos[currentPhotoIndex];

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>{venue.name}</h3>

      <div style={styles.info}>
        <FaMapMarkerAlt size={14} color="#666" />
        <span style={styles.address}>
          {venue.address || venue.city || 'No address available'}
        </span>
      </div>

      <div style={styles.stats}>
        <div style={styles.stat}>
          <strong>{venue.checkin_count}</strong>
          <span>{venue.checkin_count === 1 ? 'visit' : 'visits'}</span>
        </div>
        {venue.last_visit_date && (
          <div style={styles.stat}>
            <span style={styles.lastVisit}>
              Last: {formatRelativeTime(venue.last_visit_date)}
            </span>
          </div>
        )}
      </div>

      {venue.category && (
        <div style={styles.category}>
          {venue.category_icon_url && (
            <img src={venue.category_icon_url} alt={venue.category} style={styles.categoryIcon} />
          )}
          <span>{venue.category}</span>
        </div>
      )}

      {/* User Photos Section */}
      {!loadingPhotos && photos.length > 0 && (
        <div style={styles.photosSection}>
          <div style={styles.photoCarousel}>
            <img
              src={photoService.getPhotoUrl(currentPhoto.id, false)}
              alt="Check-in photo"
              style={styles.carouselPhoto}
            />

            {photos.length > 1 && (
              <>
                <button onClick={handlePrevPhoto} style={styles.prevButton}>
                  <FaChevronLeft />
                </button>
                <button onClick={handleNextPhoto} style={styles.nextButton}>
                  <FaChevronRight />
                </button>
                <div style={styles.photoCounter}>
                  {currentPhotoIndex + 1} / {photos.length}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {!loadingPhotos && photos.length === 0 && (
        <div style={styles.noPhotos}>
          <FaCamera size={16} color="#999" />
          <span style={styles.noPhotosText}>No photos for this check-in</span>
        </div>
      )}

      {loading && (
        <div style={styles.loading}>Loading place details...</div>
      )}

      {placeDetails && (
        <div style={styles.googleData}>
          {placeDetails.rating && (
            <div style={styles.rating}>
              <FaStar color="#FDB022" />
              <strong>{placeDetails.rating.toFixed(1)}</strong>
              <span>({placeDetails.user_ratings_total} reviews)</span>
            </div>
          )}

          {placeDetails.phone_number && (
            <div style={styles.contact}>
              <FaPhone size={12} />
              <a href={`tel:${placeDetails.phone_number}`}>
                {placeDetails.phone_number}
              </a>
            </div>
          )}

          {placeDetails.website && (
            <div style={styles.contact}>
              <FaGlobe size={12} />
              <a href={placeDetails.website} target="_blank" rel="noopener noreferrer">
                Website
              </a>
            </div>
          )}

          {placeDetails.photos && placeDetails.photos.length > 0 && (
            <div style={styles.photos}>
              <img
                src={placeDetails.photos[0].url}
                alt={venue.name}
                style={styles.photo}
              />
            </div>
          )}
        </div>
      )}

      <button onClick={handleViewDetails} style={styles.button}>
        View Full Details
      </button>
    </div>
  );
};

const styles = {
  container: {
    padding: '4px',
  },
  title: {
    margin: '0 0 10px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
  },
  info: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '10px',
    fontSize: '13px',
    color: '#666',
  },
  address: {
    fontSize: '13px',
  },
  stats: {
    display: 'flex',
    gap: '16px',
    marginBottom: '10px',
    paddingBottom: '10px',
    borderBottom: '1px solid #eee',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    fontSize: '12px',
  },
  lastVisit: {
    fontSize: '12px',
    color: '#666',
  },
  category: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#666',
    marginBottom: '10px',
  },
  categoryIcon: {
    width: '20px',
    height: '20px',
  },
  photosSection: {
    marginTop: '12px',
    marginBottom: '12px',
  },
  photoCarousel: {
    position: 'relative',
    width: '100%',
    height: '200px',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  carouselPhoto: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  prevButton: {
    position: 'absolute',
    left: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'rgba(0, 0, 0, 0.5)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '16px',
  },
  nextButton: {
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'rgba(0, 0, 0, 0.5)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '16px',
  },
  photoCounter: {
    position: 'absolute',
    bottom: '8px',
    right: '8px',
    background: 'rgba(0, 0, 0, 0.5)',
    color: 'white',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
  },
  noPhotos: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px',
    backgroundColor: '#f9f9f9',
    borderRadius: '6px',
    marginTop: '10px',
    marginBottom: '10px',
  },
  noPhotosText: {
    fontSize: '13px',
    color: '#999',
    fontStyle: 'italic',
  },
  loading: {
    fontSize: '12px',
    color: '#999',
    fontStyle: 'italic',
    marginBottom: '10px',
  },
  googleData: {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid #eee',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px',
    marginBottom: '8px',
  },
  contact: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    marginBottom: '6px',
  },
  photos: {
    marginTop: '10px',
  },
  photo: {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '6px',
  },
  button: {
    marginTop: '12px',
    width: '100%',
    padding: '8px 16px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
};

export default CheckinPopupWithPhotos;
