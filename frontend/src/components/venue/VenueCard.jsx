import { useNavigate } from 'react-router-dom';
import { FaMapMarkerAlt, FaCalendar, FaHashtag } from 'react-icons/fa';
import { formatDateTime } from '../../utils/formatters';

const VenueCard = ({ venue }) => {
  const navigate = useNavigate();

  const getFrequencyColor = (count) => {
    if (count === 1) return '#3388ff';
    if (count === 2) return '#5599ff';
    if (count <= 4) return '#ffaa00';
    if (count <= 7) return '#ff7700';
    return '#ff4444';
  };

  const getFrequencyLabel = (count) => {
    if (count === 1) return 'First Visit';
    if (count <= 3) return 'Occasional';
    if (count <= 7) return 'Regular';
    if (count <= 15) return 'Frequent';
    return 'Very Frequent';
  };

  const checkinCount = parseInt(venue.checkin_count);
  const frequencyColor = getFrequencyColor(checkinCount);
  const frequencyLabel = getFrequencyLabel(checkinCount);

  return (
    <div
      style={styles.card}
      onClick={() => navigate(`/venues/${venue.id}`)}
    >
      <div style={styles.cardHeader}>
        <div style={styles.markerContainer}>
          <div style={{
            ...styles.frequencyMarker,
            backgroundColor: frequencyColor,
          }}>
            {checkinCount}
          </div>
        </div>
        <div style={styles.headerContent}>
          <h3 style={styles.venueName}>{venue.name}</h3>
          <div style={{
            ...styles.frequencyBadge,
            backgroundColor: frequencyColor,
          }}>
            {frequencyLabel}
          </div>
        </div>
      </div>

      <div style={styles.cardBody}>
        {venue.category && (
          <div style={styles.infoRow}>
            <FaHashtag size={14} color="#666" />
            <span style={styles.infoText}>{venue.category}</span>
          </div>
        )}

        <div style={styles.infoRow}>
          <FaMapMarkerAlt size={14} color="#666" />
          <span style={styles.infoText}>
            {[venue.city, venue.state, venue.country].filter(Boolean).join(', ') || 'Location not available'}
          </span>
        </div>

        {venue.last_visit_date && (
          <div style={styles.infoRow}>
            <FaCalendar size={14} color="#666" />
            <span style={styles.infoText}>
              Last visited: {formatDateTime(venue.last_visit_date)}
            </span>
          </div>
        )}

        {venue.first_visit_date && (
          <div style={styles.infoRow}>
            <FaCalendar size={14} color="#999" />
            <span style={styles.infoTextSecondary}>
              First visited: {formatDateTime(venue.first_visit_date)}
            </span>
          </div>
        )}
      </div>

      <div style={styles.cardFooter}>
        <div style={styles.statsContainer}>
          <div style={styles.stat}>
            <div style={styles.statValue}>{checkinCount}</div>
            <div style={styles.statLabel}>Check-ins</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
    },
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid #eee',
  },
  markerContainer: {
    flexShrink: 0,
  },
  frequencyMarker: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '18px',
    border: '3px solid white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  },
  headerContent: {
    flex: 1,
    minWidth: 0,
  },
  venueName: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  frequencyBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '12px',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600',
  },
  cardBody: {
    marginBottom: '16px',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  infoText: {
    fontSize: '14px',
    color: '#666',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  infoTextSecondary: {
    fontSize: '13px',
    color: '#999',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  cardFooter: {
    paddingTop: '16px',
    borderTop: '1px solid #eee',
  },
  statsContainer: {
    display: 'flex',
    justifyContent: 'center',
  },
  stat: {
    textAlign: 'center',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: '12px',
    color: '#999',
    marginTop: '4px',
  },
};

export default VenueCard;
