import { useNavigate } from 'react-router-dom';
import { useCheckins } from '../../hooks/useCheckins';
import { FaMapMarkerAlt, FaMapPin, FaFire, FaGlobe } from 'react-icons/fa';

const MapSelectionPage = () => {
  const navigate = useNavigate();
  const { stats } = useCheckins();

  const mapTypes = [
    {
      id: 'venue-frequency',
      title: 'Venue Frequency Map',
      description: 'View venues with marker sizes based on visit frequency. Perfect for seeing your most visited places at a glance.',
      icon: <FaFire size={48} color="#ff7700" />,
      route: '/map/venue-frequency',
      features: [
        'Markers sized by visit count',
        'Color-coded by frequency',
        'Venue clustering',
        'Google Places integration'
      ]
    },
    {
      id: 'all-checkins',
      title: 'All Check-ins Map',
      description: 'See every individual check-in spread across the map. No clustering - view all markers at once with color-coded frequency indicators.',
      icon: <FaMapPin size={48} color="#3388ff" />,
      route: '/map/all-checkins',
      features: [
        'Every check-in visible',
        'Color-coded by frequency',
        'No marker clustering',
        'Date range filtering'
      ]
    },
    {
      id: 'google-maps',
      title: 'Google Maps View',
      description: 'Experience your check-ins on Google Maps with Street View, satellite imagery, and the full power of Google\'s mapping platform.',
      icon: <FaGlobe size={48} color="#4285F4" />,
      route: '/map/google-maps',
      features: [
        'Google Maps interface',
        'Street View integration',
        'Satellite imagery',
        'Color-coded markers'
      ]
    }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.header}>
          <FaMapMarkerAlt size={40} color="#3388ff" />
          <h1 style={styles.title}>Choose Your Map View</h1>
          <p style={styles.subtitle}>
            Select how you'd like to visualize your {stats?.total_checkins || 0} check-ins
            across {stats?.unique_venues || 0} venues
          </p>
        </div>

        <div style={styles.grid}>
          {mapTypes.map((mapType) => (
            <div
              key={mapType.id}
              style={styles.card}
              onClick={() => navigate(mapType.route)}
            >
              <div style={styles.cardIcon}>{mapType.icon}</div>
              <h2 style={styles.cardTitle}>{mapType.title}</h2>
              <p style={styles.cardDescription}>{mapType.description}</p>

              <div style={styles.features}>
                <h4 style={styles.featuresTitle}>Features:</h4>
                <ul style={styles.featuresList}>
                  {mapType.features.map((feature, index) => (
                    <li key={index} style={styles.featureItem}>{feature}</li>
                  ))}
                </ul>
              </div>

              <button style={styles.button}>
                View This Map
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 73px)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '40px 20px',
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
    color: 'white',
  },
  title: {
    fontSize: '36px',
    fontWeight: 'bold',
    marginTop: '16px',
    marginBottom: '12px',
  },
  subtitle: {
    fontSize: '18px',
    opacity: 0.9,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '32px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '32px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    },
  },
  cardIcon: {
    marginBottom: '20px',
  },
  cardTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#333',
  },
  cardDescription: {
    fontSize: '16px',
    color: '#666',
    lineHeight: '1.5',
    marginBottom: '20px',
  },
  features: {
    marginBottom: '24px',
    paddingTop: '20px',
    borderTop: '1px solid #eee',
  },
  featuresTitle: {
    fontSize: '14px',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#333',
  },
  featuresList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  featureItem: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '8px',
    paddingLeft: '20px',
    position: 'relative',
    '&::before': {
      content: '✓',
      position: 'absolute',
      left: 0,
      color: '#4CAF50',
      fontWeight: 'bold',
    },
  },
  button: {
    width: '100%',
    padding: '14px 24px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
};

export default MapSelectionPage;
