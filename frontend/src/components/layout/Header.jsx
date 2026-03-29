import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCheckins } from '../../hooks/useCheckins';
import { FaMapMarkerAlt, FaSignOutAlt, FaSync, FaMap, FaTrophy, FaChartBar, FaCamera, FaList } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useState } from 'react';

const Header = () => {
  const { user, logout, syncCheckins } = useAuth();
  const { stats, refreshData } = useCheckins();
  const navigate = useNavigate();
  const location = useLocation();
  const [syncing, setSyncing] = useState(false);

  const showMapSelectionButton = !location.pathname.includes('/map-selection');
  const showTopLocationsButton = !location.pathname.includes('/top-locations');
  const showAllPlacesButton = !location.pathname.includes('/all-places');
  const showCategoryInsightsButton = !location.pathname.includes('/category-insights');
  const showPhotosButton = !location.pathname.includes('/photos');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await syncCheckins();
      toast.success(`Synced ${result.summary.newCheckins} new check-ins!`);
      await refreshData();
    } catch (error) {
      toast.error('Failed to sync check-ins');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <header style={styles.header}>
      <div style={styles.container}>
        <div style={styles.left}>
          <FaMapMarkerAlt size={24} color="#3388ff" />
          <h1 style={styles.title}>Foursquare Visualizer</h1>
        </div>

        <div style={styles.center}>
          {stats && (
            <div style={styles.stats}>
              <div style={styles.stat}>
                <strong>{stats.total_checkins || 0}</strong>
                <span>Check-ins</span>
              </div>
              <div style={styles.stat}>
                <strong>{stats.unique_venues || 0}</strong>
                <span>Venues</span>
              </div>
            </div>
          )}
        </div>

        <div style={styles.right}>
          {showMapSelectionButton && (
            <button
              onClick={() => navigate('/map-selection')}
              style={styles.mapButton}
              title="Change map view"
            >
              <FaMap />
              Maps
            </button>
          )}

          {showTopLocationsButton && (
            <button
              onClick={() => navigate('/top-locations')}
              style={styles.topLocationsButton}
              title="View top locations"
            >
              <FaTrophy />
              Top Locations
            </button>
          )}

          {showAllPlacesButton && (
            <button
              onClick={() => navigate('/all-places')}
              style={styles.allPlacesButton}
              title="View all places"
            >
              <FaList />
              All Places
            </button>
          )}

          {showCategoryInsightsButton && (
            <button
              onClick={() => navigate('/category-insights')}
              style={styles.categoryInsightsButton}
              title="View category insights"
            >
              <FaChartBar />
              Category Insights
            </button>
          )}

          {showPhotosButton && (
            <button
              onClick={() => navigate('/photos')}
              style={styles.photosButton}
              title="View photos"
            >
              <FaCamera />
              Photos
            </button>
          )}

          <button
            onClick={handleSync}
            disabled={syncing}
            style={styles.syncButton}
            title="Sync check-ins"
          >
            <FaSync style={{ animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
            {syncing ? 'Syncing...' : 'Sync'}
          </button>

          {user && (
            <div style={styles.user}>
              {user.profile_photo_url && (
                <img
                  src={user.profile_photo_url}
                  alt={user.first_name}
                  style={styles.avatar}
                />
              )}
              <span style={styles.userName}>
                {user.first_name} {user.last_name}
              </span>
            </div>
          )}

          <button onClick={handleLogout} style={styles.logoutButton} title="Logout">
            <FaSignOutAlt />
          </button>
        </div>
      </div>
    </header>
  );
};

const styles = {
  header: {
    background: 'white',
    borderBottom: '1px solid #e0e0e0',
    padding: '16px 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  center: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
  },
  stats: {
    display: 'flex',
    gap: '32px',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    fontSize: '14px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  mapButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#764ba2',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  topLocationsButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#FFD700',
    color: '#333',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  categoryInsightsButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  allPlacesButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#4caf7d',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  photosButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  syncButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  user: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
  },
  userName: {
    fontSize: '14px',
    fontWeight: '500',
  },
  logoutButton: {
    background: '#f5f5f5',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    fontSize: '16px',
    color: '#666',
  },
};

export default Header;
