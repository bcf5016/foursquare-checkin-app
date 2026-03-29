import { useState, useEffect } from 'react';
import { FaTrophy, FaSortAmountDown, FaLightbulb } from 'react-icons/fa';
import VenueCard from './VenueCard';
import RecommendationsModal from './RecommendationsModal';
import checkinService from '../../services/checkinService';
import { toast } from 'react-toastify';

const TopLocationsPage = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('most_visited');
  const [limit, setLimit] = useState(50);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  const sortOptions = [
    { value: 'most_visited', label: 'Most Visited' },
    { value: 'least_visited', label: 'Least Visited' },
    { value: 'recently_visited', label: 'Recently Visited' },
    { value: 'first_visited', label: 'First Visited' },
    { value: 'alphabetical', label: 'A to Z' },
    { value: 'alphabetical_reverse', label: 'Z to A' },
  ];

  const limitOptions = [
    { value: 25, label: 'Top 25' },
    { value: 50, label: 'Top 50' },
    { value: 100, label: 'Top 100' },
    { value: 500, label: 'All Venues' },
  ];

  useEffect(() => {
    loadVenues();
  }, [sortBy, limit]);

  const loadVenues = async () => {
    try {
      setLoading(true);
      const data = await checkinService.getSortedVenues(sortBy, limit);
      setVenues(data);
    } catch (error) {
      console.error('Failed to load venues:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetRecommendations = async () => {
    try {
      setRecommendationsLoading(true);
      setShowRecommendations(true);
      const data = await checkinService.getRecommendations();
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
    return (
      <div style={styles.loading}>
        <div>Loading venues...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div style={styles.titleContainer}>
            <FaTrophy size={32} color="#FFD700" />
            <h1 style={styles.title}>Top Locations</h1>
          </div>
          <div style={styles.subtitle}>
            {venues.length} location{venues.length !== 1 ? 's' : ''} found
          </div>
        </div>

        <div style={styles.controls}>
          <div style={styles.controlGroup}>
            <FaSortAmountDown size={16} color="#666" />
            <label style={styles.label}>Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={styles.select}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.controlGroup}>
            <label style={styles.label}>Show:</label>
            <select
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value))}
              style={styles.select}
            >
              {limitOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGetRecommendations}
            style={styles.recommendButton}
            disabled={venues.length === 0}
          >
            <FaLightbulb size={16} />
            Get AI Recommendations
          </button>
        </div>
      </div>

      {venues.length === 0 ? (
        <div style={styles.empty}>
          <h2>No venues found</h2>
          <p>Start checking in to see your top locations here.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {venues.map((venue) => (
            <VenueCard key={venue.id} venue={venue} />
          ))}
        </div>
      )}

      {showRecommendations && (
        <RecommendationsModal
          recommendations={recommendations?.recommendations}
          patterns={recommendations?.patterns}
          summary={recommendations?.summary}
          loading={recommendationsLoading}
          onClose={() => setShowRecommendations(false)}
        />
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '40px 20px',
    maxWidth: '1400px',
    margin: '0 auto',
    minHeight: 'calc(100vh - 73px)',
    background: '#f5f5f5',
  },
  header: {
    marginBottom: '32px',
    background: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  headerTop: {
    marginBottom: '24px',
  },
  titleContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '8px',
  },
  title: {
    margin: 0,
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: '16px',
    color: '#666',
    marginLeft: '48px',
  },
  controls: {
    display: 'flex',
    gap: '24px',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#666',
  },
  select: {
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '14px',
    backgroundColor: 'white',
    cursor: 'pointer',
    minWidth: '180px',
  },
  recommendButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    backgroundColor: '#FFD700',
    color: '#333',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 2px 8px rgba(255, 215, 0, 0.3)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '24px',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: 'calc(100vh - 73px)',
    fontSize: '18px',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: 'calc(100vh - 300px)',
    textAlign: 'center',
  },
};

export default TopLocationsPage;
