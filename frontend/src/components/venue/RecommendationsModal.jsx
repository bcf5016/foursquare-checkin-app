import { FaTimes, FaLightbulb, FaSpinner } from 'react-icons/fa';

const RecommendationsModal = ({ recommendations, patterns, summary, insights, loading, onClose }) => {
  if (!recommendations && !loading) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.headerContent}>
            <FaLightbulb size={28} color="#FFD700" />
            <h2 style={styles.title}>AI-Powered {insights ? 'Location' : ''} Insights</h2>
          </div>
          <button style={styles.closeButton} onClick={onClose}>
            <FaTimes size={20} />
          </button>
        </div>

        {loading ? (
          <div style={styles.loadingContainer}>
            <FaSpinner size={48} color="#3388ff" style={{ animation: 'spin 1s linear infinite' }} />
            <p style={styles.loadingText}>Analyzing your check-in patterns...</p>
          </div>
        ) : (
          <>
            {summary && (
              <div style={styles.summary}>
                <h3 style={styles.summaryTitle}>{insights ? 'Your Connection to This Place' : 'Your Preferences'}</h3>
                <p style={styles.summaryText}>{summary}</p>
              </div>
            )}

            {insights && (
              <div style={styles.insightsSection}>
                <h3 style={styles.sectionTitle}>Visit Insights</h3>

                {insights.visitPattern && (
                  <div style={styles.insightCard}>
                    <h4 style={styles.insightTitle}>Visit Pattern</h4>
                    <p style={styles.insightText}>{insights.visitPattern}</p>
                  </div>
                )}

                {insights.areaPreferences && (
                  <div style={styles.insightCard}>
                    <h4 style={styles.insightTitle}>Area Preferences</h4>
                    <p style={styles.insightText}>{insights.areaPreferences}</p>
                  </div>
                )}

                {insights.loyalty && (
                  <div style={styles.insightCard}>
                    <h4 style={styles.insightTitle}>Loyalty Assessment</h4>
                    <p style={styles.insightText}>{insights.loyalty}</p>
                  </div>
                )}
              </div>
            )}

            {patterns && (
              <div style={styles.patterns}>
                <div style={styles.patternSection}>
                  <h4 style={styles.patternTitle}>Top Categories</h4>
                  <div style={styles.tagContainer}>
                    {patterns.topCategories.map((cat, index) => (
                      <div key={index} style={styles.tag}>
                        {cat.category} ({cat.count})
                      </div>
                    ))}
                  </div>
                </div>

                {patterns.topCities.length > 0 && (
                  <div style={styles.patternSection}>
                    <h4 style={styles.patternTitle}>Top Cities</h4>
                    <div style={styles.tagContainer}>
                      {patterns.topCities.map((city, index) => (
                        <div key={index} style={styles.tag}>
                          {city.city} ({city.count})
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={styles.recommendationsSection}>
              <h3 style={styles.sectionTitle}>{insights ? 'Nearby Recommendations' : 'Top 5 Recommendations'}</h3>

              {recommendations && recommendations.length > 0 ? (
                <div style={styles.recommendationsList}>
                  {recommendations.map((rec, index) => (
                    <div key={index} style={styles.recommendationCard}>
                      <div style={styles.recommendationHeader}>
                        <div style={styles.recommendationNumber}>{index + 1}</div>
                        <div style={styles.recommendationContent}>
                          <h4 style={styles.recommendationTitle}>{rec.title}</h4>
                          {rec.category && (
                            <span style={styles.categoryBadge}>{rec.category}</span>
                          )}
                        </div>
                      </div>
                      <p style={styles.recommendationDescription}>{rec.description}</p>
                      {rec.reasoning && (
                        <div style={styles.reasoning}>
                          <strong>Why this fits:</strong> {rec.reasoning}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={styles.noRecommendations}>
                  Not enough data to generate recommendations. Keep checking in!
                </p>
              )}
            </div>

            <div style={styles.footer}>
              <p style={styles.disclaimer}>
                These recommendations are AI-generated based on your check-in history and may not reflect current availability or your current preferences.
              </p>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '16px',
    maxWidth: '800px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px 24px 16px 24px',
    borderBottom: '2px solid #f0f0f0',
    position: 'sticky',
    top: 0,
    backgroundColor: 'white',
    zIndex: 1,
    borderRadius: '16px 16px 0 0',
  },
  headerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    color: '#666',
    transition: 'color 0.2s',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 24px',
    gap: '24px',
  },
  loadingText: {
    fontSize: '16px',
    color: '#666',
    margin: 0,
  },
  summary: {
    padding: '24px',
    backgroundColor: '#f8f9fa',
    margin: '24px 24px 0 24px',
    borderRadius: '12px',
  },
  summaryTitle: {
    margin: '0 0 12px 0',
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#333',
  },
  summaryText: {
    margin: 0,
    fontSize: '15px',
    color: '#555',
    lineHeight: '1.6',
  },
  insightsSection: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  insightCard: {
    padding: '16px',
    backgroundColor: '#f0f8ff',
    borderRadius: '8px',
    border: '1px solid #b3d9ff',
  },
  insightTitle: {
    margin: '0 0 8px 0',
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
  patterns: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  patternSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  patternTitle: {
    margin: 0,
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tagContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  tag: {
    padding: '6px 12px',
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    borderRadius: '16px',
    fontSize: '13px',
    fontWeight: '500',
  },
  recommendationsSection: {
    padding: '24px',
  },
  sectionTitle: {
    margin: '0 0 20px 0',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#333',
  },
  recommendationsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  recommendationCard: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
    border: '2px solid #e0e0e0',
    transition: 'all 0.2s',
  },
  recommendationHeader: {
    display: 'flex',
    gap: '16px',
    marginBottom: '12px',
  },
  recommendationNumber: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#3388ff',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '18px',
    flexShrink: 0,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    margin: '0 0 8px 0',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#333',
  },
  categoryBadge: {
    display: 'inline-block',
    padding: '4px 10px',
    backgroundColor: '#FFD700',
    color: '#333',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  recommendationDescription: {
    margin: '0 0 12px 0',
    fontSize: '15px',
    color: '#555',
    lineHeight: '1.6',
    paddingLeft: '52px',
  },
  reasoning: {
    paddingLeft: '52px',
    fontSize: '14px',
    color: '#777',
    fontStyle: 'italic',
    lineHeight: '1.5',
  },
  noRecommendations: {
    textAlign: 'center',
    fontSize: '16px',
    color: '#999',
    padding: '40px 20px',
  },
  footer: {
    padding: '16px 24px 24px 24px',
    borderTop: '1px solid #e0e0e0',
  },
  disclaimer: {
    margin: 0,
    fontSize: '12px',
    color: '#999',
    textAlign: 'center',
    lineHeight: '1.5',
  },
};

export default RecommendationsModal;
