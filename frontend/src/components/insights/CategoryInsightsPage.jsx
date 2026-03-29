import { useState, useEffect, useRef } from 'react';
import { FaChartBar, FaLightbulb, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';

const CategoryInsightsPage = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [venues, setVenues] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const insightsRef = useRef(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get('/venues/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to load categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = async (category) => {
    try {
      setSelectedCategory(category);
      setInsights(null);
      setInsightsLoading(false);

      // Load venues in this category
      const response = await api.get(`/venues/category/${encodeURIComponent(category)}`);
      setVenues(response.data);
    } catch (error) {
      console.error('Failed to load venues:', error);
      toast.error('Failed to load venues');
    }
  };

  const handleGetInsights = async () => {
    if (!selectedCategory) return;

    try {
      setInsightsLoading(true);
      const response = await api.get(`/recommendations/category/${encodeURIComponent(selectedCategory)}`);
      console.log('Insights response:', response.data);
      setInsights(response.data);
      toast.success('Insights generated successfully!');

      // Scroll to insights section after a short delay to allow render
      setTimeout(() => {
        insightsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (error) {
      console.error('Failed to load insights:', error);
      toast.error('Failed to generate insights. Please check your API configuration.');
    } finally {
      setInsightsLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading categories...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <FaChartBar size={32} color="#3388ff" />
          <div>
            <h1 style={styles.title}>Category Insights</h1>
            <p style={styles.subtitle}>
              Explore your check-in patterns by venue category
            </p>
          </div>
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.sidebar}>
          <h3 style={styles.sidebarTitle}>Categories</h3>
          <p style={styles.sidebarSubtitle}>
            {categories.length} categories found
          </p>

          <div style={styles.categoryList}>
            {categories.map((cat) => (
              <div
                key={cat.category}
                style={{
                  ...styles.categoryItem,
                  ...(selectedCategory === cat.category ? styles.categoryItemActive : {}),
                }}
                onClick={() => handleCategorySelect(cat.category)}
              >
                <div style={styles.categoryName}>{cat.category}</div>
                <div style={styles.categoryCount}>{cat.checkin_count} check-ins</div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.main}>
          {!selectedCategory ? (
            <div style={styles.empty}>
              <FaMapMarkerAlt size={64} color="#ccc" />
              <h2>Select a Category</h2>
              <p>Choose a venue category from the left to view insights</p>
            </div>
          ) : (
            <>
              <div style={styles.categoryHeader}>
                <h2 style={styles.categoryTitle}>{selectedCategory}</h2>
                <button
                  onClick={handleGetInsights}
                  style={styles.insightsButton}
                  disabled={insightsLoading}
                >
                  <FaLightbulb size={16} />
                  {insightsLoading ? 'Generating...' : 'Get AI Insights'}
                </button>
              </div>

              <div style={styles.venuesSection}>
                <h3 style={styles.sectionTitle}>
                  Your Venues ({venues.length})
                </h3>

                <div style={styles.venueGrid}>
                  {venues.map((venue) => (
                    <div key={venue.id} style={styles.venueCard}>
                      <div style={styles.venueName}>{venue.name}</div>
                      <div style={styles.venueLocation}>
                        {[venue.city, venue.state].filter(Boolean).join(', ')}
                      </div>
                      <div style={styles.venueStats}>
                        <span style={styles.venueCount}>
                          {venue.checkin_count} visit{venue.checkin_count !== '1' ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {insights && (
                <div ref={insightsRef} style={styles.insightsSection}>
                  <div style={styles.insightsHeader}>
                    <FaLightbulb size={24} color="#FFD700" />
                    <h3 style={styles.sectionTitle}>AI Insights</h3>
                  </div>

                  {insights.summary && (
                    <div style={styles.summaryCard}>
                      <p style={styles.summaryText}>{insights.summary}</p>
                    </div>
                  )}

                  {insights.statistics && (
                    <div style={styles.statsGrid}>
                      <div style={styles.statCard}>
                        <div style={styles.statValue}>{insights.statistics.totalVisits}</div>
                        <div style={styles.statLabel}>Total Visits</div>
                      </div>
                      <div style={styles.statCard}>
                        <div style={styles.statValue}>{insights.statistics.uniqueVenues}</div>
                        <div style={styles.statLabel}>Unique Venues</div>
                      </div>
                      <div style={styles.statCard}>
                        <div style={styles.statValue}>{insights.statistics.averageVisitsPerVenue}</div>
                        <div style={styles.statLabel}>Avg Visits/Venue</div>
                      </div>
                      {insights.statistics.topCity && (
                        <div style={styles.statCard}>
                          <div style={styles.statValue}>{insights.statistics.topCity}</div>
                          <div style={styles.statLabel}>Top City</div>
                        </div>
                      )}
                    </div>
                  )}

                  {insights.insights && (
                    <div style={styles.insightCards}>
                      {insights.insights.frequency && (
                        <div style={styles.insightCard}>
                          <h4 style={styles.insightTitle}>Frequency Pattern</h4>
                          <p style={styles.insightText}>{insights.insights.frequency}</p>
                        </div>
                      )}
                      {insights.insights.geographic && (
                        <div style={styles.insightCard}>
                          <h4 style={styles.insightTitle}>Geographic Pattern</h4>
                          <p style={styles.insightText}>{insights.insights.geographic}</p>
                        </div>
                      )}
                      {insights.insights.favorites && (
                        <div style={styles.insightCard}>
                          <h4 style={styles.insightTitle}>Your Favorites</h4>
                          <p style={styles.insightText}>{insights.insights.favorites}</p>
                        </div>
                      )}
                      {insights.insights.trends && (
                        <div style={styles.insightCard}>
                          <h4 style={styles.insightTitle}>Trends</h4>
                          <p style={styles.insightText}>{insights.insights.trends}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {insights.recommendations && insights.recommendations.length > 0 && (
                    <div style={styles.recommendationsSection}>
                      <h4 style={styles.recommendationsTitle}>Recommendations</h4>
                      {insights.recommendations.map((rec, index) => (
                        <div key={index} style={styles.recommendationCard}>
                          <h5 style={styles.recommendationTitle}>{rec.title}</h5>
                          <p style={styles.recommendationText}>{rec.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: 'calc(100vh - 73px)',
    background: '#f5f5f5',
  },
  header: {
    background: 'white',
    borderBottom: '1px solid #e0e0e0',
    padding: '32px 24px',
  },
  headerContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    margin: 0,
    fontSize: '16px',
    color: '#666',
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '24px',
    display: 'flex',
    gap: '24px',
  },
  sidebar: {
    width: '300px',
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    height: 'fit-content',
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
  categoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: 'calc(100vh - 300px)',
    overflowY: 'auto',
  },
  categoryItem: {
    padding: '12px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '2px solid transparent',
  },
  categoryItemActive: {
    background: '#e3f2fd',
    border: '2px solid #3388ff',
  },
  categoryName: {
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '4px',
  },
  categoryCount: {
    fontSize: '12px',
    color: '#666',
  },
  main: {
    flex: 1,
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '400px',
    textAlign: 'center',
  },
  categoryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    paddingBottom: '16px',
    borderBottom: '2px solid #e0e0e0',
  },
  categoryTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
  },
  insightsButton: {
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
  },
  venuesSection: {
    marginBottom: '32px',
  },
  sectionTitle: {
    margin: '0 0 16px 0',
    fontSize: '18px',
    fontWeight: 'bold',
  },
  venueGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px',
  },
  venueCard: {
    padding: '16px',
    background: '#f8f9fa',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
  },
  venueName: {
    fontSize: '14px',
    fontWeight: 'bold',
    marginBottom: '4px',
  },
  venueLocation: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '8px',
  },
  venueStats: {
    fontSize: '12px',
    color: '#3388ff',
    fontWeight: '500',
  },
  venueCount: {
    fontSize: '12px',
  },
  insightsSection: {
    marginTop: '32px',
    paddingTop: '32px',
    borderTop: '2px solid #e0e0e0',
    background: 'linear-gradient(to bottom, #fffacd 0%, white 100%)',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(255, 215, 0, 0.2)',
  },
  insightsHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  summaryCard: {
    padding: '20px',
    background: '#f0f8ff',
    borderRadius: '8px',
    marginBottom: '24px',
  },
  summaryText: {
    margin: 0,
    fontSize: '16px',
    color: '#333',
    lineHeight: '1.6',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    padding: '20px',
    background: '#f8f9fa',
    borderRadius: '8px',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#3388ff',
    marginBottom: '8px',
  },
  statLabel: {
    fontSize: '12px',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  insightCards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  insightCard: {
    padding: '20px',
    background: '#f8f9fa',
    borderRadius: '8px',
    border: '1px solid #e0e0e0',
  },
  insightTitle: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#1976d2',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  insightText: {
    margin: 0,
    fontSize: '14px',
    color: '#555',
    lineHeight: '1.6',
  },
  recommendationsSection: {
    marginTop: '24px',
  },
  recommendationsTitle: {
    margin: '0 0 16px 0',
    fontSize: '18px',
    fontWeight: 'bold',
  },
  recommendationCard: {
    padding: '16px',
    background: '#fff8e1',
    borderRadius: '8px',
    marginBottom: '12px',
    border: '1px solid #ffe082',
  },
  recommendationTitle: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
  },
  recommendationText: {
    margin: 0,
    fontSize: '14px',
    color: '#555',
    lineHeight: '1.6',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: 'calc(100vh - 73px)',
    fontSize: '18px',
  },
};

export default CategoryInsightsPage;
