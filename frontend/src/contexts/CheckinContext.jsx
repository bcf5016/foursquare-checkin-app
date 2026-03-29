import { createContext, useState, useEffect } from 'react';
import venueService from '../services/venueService';
import checkinService from '../services/checkinService';
import { useAuth } from '../hooks/useAuth';

export const CheckinContext = createContext();

export const CheckinProvider = ({ children }) => {
  const { user } = useAuth();
  const [venues, setVenues] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      loadVenues();
      loadStats();
    }
  }, [user]);

  const loadVenues = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await venueService.getVenuesWithFrequency();
      setVenues(data);
    } catch (err) {
      console.error('Failed to load venues:', err);
      setError('Failed to load venues');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await checkinService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const refreshData = async () => {
    await Promise.all([loadVenues(), loadStats()]);
  };

  return (
    <CheckinContext.Provider
      value={{
        venues,
        stats,
        loading,
        error,
        refreshData,
      }}
    >
      {children}
    </CheckinContext.Provider>
  );
};
