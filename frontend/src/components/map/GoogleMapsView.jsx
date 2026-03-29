import { useState, useMemo, useEffect, useCallback } from 'react';
import { GoogleMap, Marker, InfoWindow, useJsApiLoader } from '@react-google-maps/api';
import { useNavigate } from 'react-router-dom';
import checkinService from '../../services/checkinService';
import { formatDateTime } from '../../utils/formatters';
import { FaArrowLeft, FaMapMarkerAlt } from 'react-icons/fa';

const GoogleMapsView = () => {
  const navigate = useNavigate();
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [filters, setFilters] = useState({
    searchQuery: '',
    startDate: '',
    endDate: '',
  });

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  useEffect(() => {
    loadCheckins();
  }, []);

  const loadCheckins = async () => {
    try {
      setLoading(true);
      const data = await checkinService.getAllCheckins();
      setCheckins(data);
    } catch (error) {
      console.error('Failed to load check-ins:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate venue frequency for color coding
  const venueFrequency = useMemo(() => {
    const frequency = {};
    checkins.forEach(checkin => {
      const venueKey = `${checkin.latitude},${checkin.longitude}`;
      frequency[venueKey] = (frequency[venueKey] || 0) + 1;
    });
    return frequency;
  }, [checkins]);

  // Get color based on frequency
  const getColorByFrequency = (count) => {
    if (count === 1) return '#3388ff'; // Blue
    if (count === 2) return '#5599ff'; // Light blue
    if (count <= 4) return '#ffaa00';  // Orange
    if (count <= 7) return '#ff7700';  // Dark orange
    return '#ff4444';                   // Red
  };

  // Filter check-ins based on filters
  const filteredCheckins = useMemo(() => {
    if (!checkins) return [];

    return checkins.filter(checkin => {
      if (filters.searchQuery && !checkin.venue_name.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
        return false;
      }

      if (filters.startDate) {
        const checkinDate = new Date(checkin.checkin_date);
        const startDate = new Date(filters.startDate);
        if (checkinDate < startDate) return false;
      }

      if (filters.endDate) {
        const checkinDate = new Date(checkin.checkin_date);
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59);
        if (checkinDate > endDate) return false;
      }

      return true;
    });
  }, [checkins, filters]);

  // Calculate map center and bounds
  const mapCenter = useMemo(() => {
    if (filteredCheckins.length === 0) {
      return { lat: 39.7392, lng: -104.9903 }; // Default to Denver, Colorado
    }

    const lats = filteredCheckins.map(c => parseFloat(c.latitude));
    const lngs = filteredCheckins.map(c => parseFloat(c.longitude));

    return {
      lat: (Math.max(...lats) + Math.min(...lats)) / 2,
      lng: (Math.max(...lngs) + Math.min(...lngs)) / 2,
    };
  }, [filteredCheckins]);

  const mapOptions = {
    zoomControl: true,
    mapTypeControl: true,
    streetViewControl: true,
    fullscreenControl: true,
  };

  if (loadError) {
    return (
      <div style={styles.error}>
        <h2>Error loading Google Maps</h2>
        <p>Please check your API key and ensure Maps JavaScript API is enabled.</p>
        <button onClick={() => navigate('/map-selection')} style={styles.backButton}>
          <FaArrowLeft /> Back to Map Selection
        </button>
      </div>
    );
  }

  if (loading || !isLoaded) {
    return (
      <div style={styles.loading}>
        <div>Loading map...</div>
      </div>
    );
  }

  if (!checkins || checkins.length === 0) {
    return (
      <div style={styles.empty}>
        <h2>No check-ins found</h2>
        <p>Click the Sync button in the header to load your check-ins from Foursquare.</p>
        <button onClick={() => navigate('/map-selection')} style={styles.backButton}>
          <FaArrowLeft /> Back to Map Selection
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <button onClick={() => navigate('/map-selection')} style={styles.backButtonSmall}>
          <FaArrowLeft /> Change Map Type
        </button>

        <h3 style={styles.sidebarTitle}>Google Maps View</h3>
        <p style={styles.sidebarSubtitle}>
          Viewing {filteredCheckins.length} of {checkins.length} check-ins
        </p>

        <div style={styles.filterGroup}>
          <label style={styles.label}>Search Venues</label>
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.searchQuery}
            onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
            style={styles.input}
          />
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.label}>Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            style={styles.input}
          />
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.label}>End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            style={styles.input}
          />
        </div>

        <button
          onClick={() => setFilters({ searchQuery: '', startDate: '', endDate: '' })}
          style={styles.clearButton}
        >
          Clear Filters
        </button>

        <div style={styles.info}>
          <h4 style={styles.infoTitle}>About This View</h4>
          <p style={styles.infoText}>
            All check-ins displayed on Google Maps with Street View and satellite imagery options.
          </p>
        </div>

        <div style={styles.legend}>
          <h4 style={styles.legendTitle}>Marker Colors</h4>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, background: '#3388ff' }}></div>
            <span>1-2 visits</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, background: '#ffaa00' }}></div>
            <span>3-4 visits</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, background: '#ff7700' }}></div>
            <span>5-7 visits</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendColor, background: '#ff4444' }}></div>
            <span>8+ visits</span>
          </div>
        </div>
      </div>

      <div style={styles.mapWrapper}>
        <GoogleMap
          mapContainerStyle={{ width: '100%', height: '100%' }}
          center={mapCenter}
          zoom={12}
          options={mapOptions}
        >
          {filteredCheckins.map((checkin) => {
            const venueKey = `${checkin.latitude},${checkin.longitude}`;
            const count = venueFrequency[venueKey] || 1;
            const color = getColorByFrequency(count);

            return (
              <Marker
                key={checkin.id}
                position={{
                  lat: parseFloat(checkin.latitude),
                  lng: parseFloat(checkin.longitude),
                }}
                icon={{
                  path: window.google.maps.SymbolPath.CIRCLE,
                  fillColor: color,
                  fillOpacity: 1,
                  strokeColor: '#ffffff',
                  strokeWeight: 2,
                  scale: 6,
                }}
                onClick={() => setSelectedMarker(checkin)}
              />
            );
          })}

          {selectedMarker && (
            <InfoWindow
              position={{
                lat: parseFloat(selectedMarker.latitude),
                lng: parseFloat(selectedMarker.longitude),
              }}
              onCloseClick={() => setSelectedMarker(null)}
            >
              <div style={styles.infoWindow}>
                <h3 style={styles.infoWindowTitle}>{selectedMarker.venue_name}</h3>
                <div style={styles.infoWindowDate}>
                  <FaMapMarkerAlt size={12} />
                  <span>{formatDateTime(selectedMarker.checkin_date)}</span>
                </div>
                {selectedMarker.shout && (
                  <div style={styles.infoWindowShout}>"{selectedMarker.shout}"</div>
                )}
                <div style={styles.infoWindowFrequency}>
                  Total visits: {venueFrequency[`${selectedMarker.latitude},${selectedMarker.longitude}`] || 1}
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    height: 'calc(100vh - 73px)',
    overflow: 'hidden',
  },
  sidebar: {
    width: '300px',
    background: 'white',
    borderRight: '1px solid #e0e0e0',
    padding: '20px',
    overflowY: 'auto',
  },
  backButtonSmall: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#f5f5f5',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    marginBottom: '20px',
    width: '100%',
    justifyContent: 'center',
  },
  sidebarTitle: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: 'bold',
  },
  sidebarSubtitle: {
    margin: '0 0 20px 0',
    fontSize: '14px',
    color: '#666',
  },
  filterGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '500',
  },
  input: {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  clearButton: {
    width: '100%',
    padding: '10px',
    background: '#f5f5f5',
    border: '1px solid #ddd',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    marginBottom: '20px',
  },
  info: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0',
  },
  infoTitle: {
    margin: '0 0 8px 0',
    fontSize: '14px',
    fontWeight: 'bold',
  },
  infoText: {
    margin: 0,
    fontSize: '13px',
    color: '#666',
    lineHeight: '1.5',
  },
  legend: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0',
  },
  legendTitle: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: 'bold',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px',
    fontSize: '14px',
  },
  legendColor: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  mapWrapper: {
    flex: 1,
    position: 'relative',
  },
  infoWindow: {
    minWidth: '200px',
    padding: '4px',
  },
  infoWindowTitle: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
  },
  infoWindowDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#666',
    marginBottom: '8px',
  },
  infoWindowShout: {
    fontSize: '13px',
    fontStyle: 'italic',
    color: '#666',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #eee',
  },
  infoWindowFrequency: {
    fontSize: '12px',
    color: '#666',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #eee',
    fontWeight: '500',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    textAlign: 'center',
    padding: '20px',
  },
  error: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    textAlign: 'center',
    padding: '20px',
  },
  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '20px',
    padding: '12px 24px',
    background: '#3388ff',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
  },
};

export default GoogleMapsView;
