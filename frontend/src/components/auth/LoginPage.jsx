import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';
import { FaMapMarkerAlt } from 'react-icons/fa';

const LoginPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error');

  useEffect(() => {
    if (user) {
      navigate('/map');
    }
  }, [user, navigate]);

  const handleLogin = () => {
    authService.initiateOAuth();
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.icon}>
          <FaMapMarkerAlt size={64} color="#3388ff" />
        </div>

        <h1 style={styles.title}>Foursquare Check-in Visualizer</h1>

        <p style={styles.description}>
          Visualize your Foursquare check-ins on an interactive map with
          frequency-based markers and Google Places integration.
        </p>

        {error && (
          <div style={styles.error}>
            Authentication failed. Please try again.
          </div>
        )}

        <button onClick={handleLogin} style={styles.button}>
          Connect with Foursquare
        </button>

        <div style={styles.features}>
          <h3>Features:</h3>
          <ul>
            <li>Interactive map visualization</li>
            <li>Frequency-based marker sizing</li>
            <li>Google Places integration</li>
            <li>Check-in statistics and insights</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '500px',
    width: '100%',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
    textAlign: 'center',
  },
  icon: {
    marginBottom: '20px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    marginBottom: '16px',
    color: '#333',
  },
  description: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '24px',
    lineHeight: '1.5',
  },
  error: {
    background: '#ffebee',
    color: '#c62828',
    padding: '12px',
    borderRadius: '6px',
    marginBottom: '20px',
  },
  button: {
    background: '#FA4778',
    color: 'white',
    border: 'none',
    padding: '14px 32px',
    fontSize: '16px',
    fontWeight: 'bold',
    borderRadius: '8px',
    cursor: 'pointer',
    width: '100%',
    marginBottom: '24px',
    transition: 'background 0.2s',
  },
  features: {
    textAlign: 'left',
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #eee',
  },
};

export default LoginPage;
