import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import venueService from '../../services/venueService';
import checkinService from '../../services/checkinService';
import { formatDateTime } from '../../utils/formatters';
import { FaArrowLeft, FaMapMarkerAlt, FaStar, FaLightbulb } from 'react-icons/fa';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import RecommendationsModal from './RecommendationsModal';
import { toast } from 'react-toastify';

const VenueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [venue, setVenue] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [placeDetails, setPlaceDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  useEffect(() => {
    loadVenueData();
  }, [id]);

  const loadVenueData = async () => {
    try {
      setLoading(true);
      const [venueData, checkinsData] = await Promise.all([
        venueService.getVenueById(id),
        checkinService.getCheckinsByVenue(id),
      ]);

      setVenue(venueData);
      setCheckins(checkinsData);

      // Load Google Places data
      try {
        const response = await api.get(`/places/venue/${id}`);
        setPlaceDetails(response.data);
      } catch (error) {
        console.error('Failed to load place details:', error);
      }
    } catch (error) {
      console.error('Failed to load venue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetRecommendations = async () => {
    try {
      setRecommendationsLoading(true);
      setShowRecommendations(true);
      const data = await checkinService.getLocationRecommendations(id);
      setRecommendations(data);
    } catch (error) {
      console.error('Failed to load recommendations:', error);
      toast.error('Failed to generate recommendations. Please make sure your API key is configured.');
      setShowRecommendations(false);
    } finally {
      setRecommendationsLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading...</div>;
  }

  if (!venue) {
    return <div style={styles.error}>Venue not found</div>;
  }

  const defaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton}>
          <FaArrowLeft /> Back
        </button>
      </div>

      <div style={styles.content}>
        <div style={styles.main}>
          <h1 style={styles.title}>{venue.name}</h1>

          <div style={styles.info}>
            <FaMapMarkerAlt />
            <span>{venue.address || venue.city || 'No address available'}</span>
          </div>

          {venue.category && (
            <div style={styles.category}>
              {venue.category_icon_url && (
                <img src={venue.category_icon_url} alt={venue.category} style={styles.icon} />
              )}
              <span>{venue.category}</span>
            </div>
          )}

          <div style={styles.map}>
            <MapContainer
              center={[parseFloat(venue.latitude), parseFloat(venue.longitude)]}
              zoom={15}
              style={{ width: '100%', height: '300px' }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker
                position={[parseFloat(venue.latitude), parseFloat(venue.longitude)]}
                icon={defaultIcon}
              >
                <Popup>{venue.name}</Popup>
              </Marker>
            </MapContainer>
          </div>

          {placeDetails && (
            <div style={styles.googleSection}>
              <h2>Google Places Information</h2>

              {placeDetails.rating && (
                <div style={styles.rating}>
                  <FaStar color="#FDB022" size={20} />
                  <strong style={{ fontSize: '24px', marginLeft: '8px' }}>
                    {placeDetails.rating.toFixed(1)}
                  </strong>
                  <span style={{ marginLeft: '8px', color: '#666' }}>
                    ({placeDetails.user_ratings_total} reviews)
                  </span>
                </div>
              )}

              {placeDetails.website && (
                <div style={styles.detail}>
                  <strong>Website:</strong>
                  <a href={placeDetails.website} target="_blank" rel="noopener noreferrer">
                    {placeDetails.website}
                  </a>
                </div>
              )}

              {placeDetails.phone_number && (
                <div style={styles.detail}>
                  <strong>Phone:</strong>
                  <a href={`tel:${placeDetails.phone_number}`}>{placeDetails.phone_number}</a>
                </div>
              )}

              {placeDetails.photos && placeDetails.photos.length > 0 && (
                <div style={styles.photos}>
                  {placeDetails.photos.slice(0, 3).map((photo, index) => (
                    <img
                      key={index}
                      src={photo.url}
                      alt={`${venue.name} ${index + 1}`}
                      style={styles.photo}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div style={styles.sidebar}>
          <div style={styles.statsCard}>
            <h3>Check-in History</h3>
            <div style={styles.stat}>
              <strong style={{ fontSize: '32px' }}>{checkins.length}</strong>
              <span>Total Visits</span>
            </div>
          </div>

          <button
            onClick={handleGetRecommendations}
            style={styles.recommendButton}
          >
            <FaLightbulb size={16} />
            Get AI Recommendations
          </button>

          <div style={styles.timeline}>
            <h3>Recent Check-ins</h3>
            {checkins.length === 0 ? (
              <p>No check-ins found</p>
            ) : (
              <div style={styles.checkinList}>
                {checkins.slice(0, 20).map((checkin) => (
                  <div key={checkin.id} style={styles.checkinItem}>
                    <div style={styles.checkinDate}>
                      {formatDateTime(checkin.checkin_date)}
                    </div>
                    {checkin.shout && (
                      <div style={styles.checkinShout}>"{checkin.shout}"</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showRecommendations && (
        <RecommendationsModal
          recommendations={recommendations?.recommendations}
          patterns={recommendations?.patterns}
          summary={recommendations?.summary}
          insights={recommendations?.insights}
          loading={recommendationsLoading}
          onClose={() => setShowRecommendations(false)}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    height: 'calc(100vh - 73px)',
    overflowY: 'auto',
    background: '#f5f5f5',
  },
  header: {
    background: 'white',
    padding: '16px 24px',
    borderBottom: '1px solid #e0e0e0',
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#3388ff',
    fontWeight: '500',
  },
  content: {
    display: 'flex',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '24px',
    gap: '24px',
  },
  main: {
    flex: 1,
    background: 'white',
    borderRadius: '8px',
    padding: '24px',
  },
  title: {
    margin: '0 0 16px 0',
    fontSize: '28px',
    fontWeight: 'bold',
  },
  info: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px',
    color: '#666',
  },
  category: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '24px',
  },
  icon: {
    width: '24px',
    height: '24px',
  },
  map: {
    marginBottom: '24px',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  googleSection: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e0e0e0',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '16px',
  },
  detail: {
    marginBottom: '12px',
    fontSize: '14px',
  },
  photos: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px',
    marginTop: '16px',
  },
  photo: {
    width: '100%',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '8px',
  },
  sidebar: {
    width: '350px',
  },
  statsCard: {
    background: 'white',
    borderRadius: '8px',
    padding: '24px',
    marginBottom: '24px',
  },
  recommendButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '14px 24px',
    backgroundColor: '#FFD700',
    color: '#333',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 2px 8px rgba(255, 215, 0, 0.3)',
    marginBottom: '24px',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: '16px',
  },
  timeline: {
    background: 'white',
    borderRadius: '8px',
    padding: '24px',
  },
  checkinList: {
    marginTop: '16px',
  },
  checkinItem: {
    padding: '12px',
    borderBottom: '1px solid #eee',
  },
  checkinDate: {
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '4px',
  },
  checkinShout: {
    fontSize: '13px',
    color: '#666',
    fontStyle: 'italic',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
  },
  error: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
  },
};

export default VenueDetail;
