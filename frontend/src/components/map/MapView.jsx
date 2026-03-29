import { useState, useMemo } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { useCheckins } from '../../hooks/useCheckins';
import CustomMarker from './CustomMarker';
import 'leaflet/dist/leaflet.css';

const MapView = () => {
  const { venues, loading } = useCheckins();
  const [filters, setFilters] = useState({
    minVisits: 1,
    searchQuery: '',
  });

  // Calculate map bounds from venues
  const bounds = useMemo(() => {
    if (!venues || venues.length === 0) return null;

    const lats = venues.map(v => parseFloat(v.latitude));
    const lngs = venues.map(v => parseFloat(v.longitude));

    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)],
    ];
  }, [venues]);

  // Filter venues based on filters
  const filteredVenues = useMemo(() => {
    if (!venues) return [];

    return venues.filter(venue => {
      // Filter by minimum visits
      if (venue.checkin_count < filters.minVisits) return false;

      // Filter by search query
      if (filters.searchQuery && !venue.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) {
        return false;
      }

      return true;
    });
  }, [venues, filters]);

  // Default center (San Francisco)
  const defaultCenter = [37.7749, -122.4194];
  const defaultZoom = 12;

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading map...</div>
      </div>
    );
  }

  if (!venues || venues.length === 0) {
    return (
      <div style={styles.empty}>
        <h2>No check-ins found</h2>
        <p>Click the Sync button in the header to load your check-ins from Foursquare.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <h3 style={styles.sidebarTitle}>Filters</h3>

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
          <label style={styles.label}>
            Minimum Visits: {filters.minVisits}
          </label>
          <input
            type="range"
            min="1"
            max="20"
            value={filters.minVisits}
            onChange={(e) => setFilters({ ...filters, minVisits: parseInt(e.target.value) })}
            style={styles.slider}
          />
        </div>

        <div style={styles.results}>
          <strong>{filteredVenues.length}</strong> venues shown
        </div>

        <div style={styles.legend}>
          <h4>Legend</h4>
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

          <MarkerClusterGroup
            chunkedLoading
            maxClusterRadius={50}
            spiderfyOnMaxZoom={true}
            showCoverageOnHover={false}
          >
            {filteredVenues.map((venue) => (
              <CustomMarker key={venue.id} venue={venue} />
            ))}
          </MarkerClusterGroup>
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
  sidebarTitle: {
    margin: '0 0 20px 0',
    fontSize: '18px',
    fontWeight: 'bold',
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
  slider: {
    width: '100%',
  },
  results: {
    padding: '12px',
    background: '#f5f5f5',
    borderRadius: '6px',
    fontSize: '14px',
    marginBottom: '20px',
  },
  legend: {
    marginTop: '20px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px',
    fontSize: '14px',
  },
  legendColor: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  mapWrapper: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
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
};

export default MapView;
