import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatRelativeTime } from '../../utils/formatters';
import { FaMapMarkerAlt, FaStar, FaPhone, FaGlobe } from 'react-icons/fa';
import api from '../../services/api';

const VenuePopup = ({ venue }) => {
  const navigate = useNavigate();
  const [placeDetails, setPlaceDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only fetch if venue has enough check-ins
    if (venue.checkin_count >= 3) {
      loadPlaceDetails();
    }
  }, [venue.id]);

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

  const handleViewDetails = () => {
    navigate(`/venues/${venue.id}`);
  };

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

export default VenuePopup;
