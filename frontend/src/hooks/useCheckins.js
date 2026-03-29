import { useContext } from 'react';
import { CheckinContext } from '../contexts/CheckinContext';

export const useCheckins = () => {
  const context = useContext(CheckinContext);

  if (!context) {
    throw new Error('useCheckins must be used within a CheckinProvider');
  }

  return context;
};
