import { useState, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import checkinService from '../../services/checkinService';
import CheckinPopupWithPhotos from './CheckinPopupWithPhotos';
import { formatDateTime } from '../../utils/formatters';
import { FaArrowLeft, FaMapMarkerAlt } from 'react-icons/fa';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const AllCheckinsMap = () => {
  const navigate = useNavigate();
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    searchQuery: '',
    startDate: '',
    endDate: '',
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

  // Calculate map bounds from check-ins
  const bounds = useMemo(() => {
    if (!checkins || checkins.length === 0) return null;

    const lats = checkins.map(c => parseFloat(c.latitude));
    const lngs = checkins.map(c => parseFloat(c.longitude));

    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)],
    ];
  }, [checkins]);

  // Filter check-ins based on filters
  const filteredCheckins = useMemo(() => {
    if (!checkins) return [];

    return checkins.filter(checkin => {
      // Filter by search query
      if (filters.searchQuery && !checkin.venue_name.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
        return false;
      }

      // Filter by date range
      if (filters.startDate) {
        const checkinDate = new Date(checkin.checkin_date);
        const startDate = new Date(filters.startDate);
        if (checkinDate < startDate) return false;
      }

      if (filters.endDate) {
        const checkinDate = new Date(checkin.checkin_date);
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59); // Include the entire end date
        if (checkinDate > endDate) return false;
      }

      return true;
    });
  }, [checkins, filters]);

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

  // Create custom colored marker icon (50% smaller)
  const createColoredIcon = (checkin) => {
    const venueKey = `${checkin.latitude},${checkin.longitude}`;
    const count = venueFrequency[venueKey] || 1;
    const color = getColorByFrequency(count);

    return L.divIcon({
      html: `
        <div style="
          width: 12px;
          height: 12px;
          background-color: ${color};
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        "></div>
      `,
      className: 'custom-checkin-marker',
      iconSize: [12, 12],
      iconAnchor: [6, 6],
      popupAnchor: [0, -6],
    });
  };

  // Default center (San Francisco)
  const defaultCenter = [37.7749, -122.4194];
  const defaultZoom = 12;

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading check-ins...</div>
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

        <h3 style={styles.sidebarTitle}>All Check-ins</h3>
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
            Every single check-in is shown as an individual marker on the map. No clustering - see all your visits at once!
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
        <MapContainer
          bounds={bounds}
          zoom={defaultZoom}
          center={defaultCenter}
          style={styles.map}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {filteredCheckins.map((checkin) => (
            <Marker
              key={checkin.id}
              position={[parseFloat(checkin.latitude), parseFloat(checkin.longitude)]}
              icon={createColoredIcon(checkin)}
            >
              <Popup maxWidth={400} minWidth={300}>
                <CheckinPopupWithPhotos
                  venue={{
                    id: checkin.venue_id,
                    name: checkin.venue_name,
                    latitude: checkin.latitude,
                    longitude: checkin.longitude,
                    address: checkin.address,
                    city: checkin.city,
                    category: checkin.category,
                    category_icon_url: checkin.category_icon_url,
                    checkin_count: venueFrequency[`${checkin.latitude},${checkin.longitude}`] || 1,
                    last_visit_date: checkin.checkin_date,
                  }}
                  checkinId={checkin.id}
                />
                <div style={styles.popup}>
                  <div style={styles.popupDate}>
                    <FaMapMarkerAlt size={12} />
                    <span>{formatDateTime(checkin.checkin_date)}</span>
                  </div>
                  {checkin.shout && (
                    <div style={styles.popupShout}>"{checkin.shout}"</div>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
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
  mapWrapper: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  popup: {
    minWidth: '200px',
  },
  popupTitle: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  popupDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: '#666',
    marginBottom: '8px',
  },
  popupShout: {
    fontSize: '13px',
    fontStyle: 'italic',
    color: '#666',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #eee',
  },
  popupFrequency: {
    fontSize: '12px',
    color: '#666',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #eee',
    fontWeight: '500',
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

export default AllCheckinsMap;
