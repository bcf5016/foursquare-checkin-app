import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './contexts/AuthContext';
import { CheckinProvider } from './contexts/CheckinContext';
import LoginPage from './components/auth/LoginPage';
import CallbackPage from './components/auth/CallbackPage';
import MapSelectionPage from './components/map/MapSelectionPage';
import MapView from './components/map/MapView';
import AllCheckinsMap from './components/map/AllCheckinsMap';
import GoogleMapsView from './components/map/GoogleMapsView';
import VenueDetail from './components/venue/VenueDetail';
import TopLocationsPage from './components/venue/TopLocationsPage';
import AllPlacesPage from './components/venue/AllPlacesPage';
import CategoryInsightsPage from './components/insights/CategoryInsightsPage';
import PhotoGalleryPage from './components/photos/PhotoGalleryPage';
import Header from './components/layout/Header';
import { useAuth } from './hooks/useAuth';

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
};

function AppContent() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<CallbackPage />} />

          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Header />
                  <Routes>
                    <Route path="/" element={<Navigate to="/map-selection" />} />
                    <Route path="/map-selection" element={<MapSelectionPage />} />
                    <Route path="/map/venue-frequency" element={<MapView />} />
                    <Route path="/map/all-checkins" element={<AllCheckinsMap />} />
                    <Route path="/map/google-maps" element={<GoogleMapsView />} />
                    <Route path="/top-locations" element={<TopLocationsPage />} />
                    <Route path="/all-places" element={<AllPlacesPage />} />
                    <Route path="/category-insights" element={<CategoryInsightsPage />} />
                    <Route path="/photos" element={<PhotoGalleryPage />} />
                    <Route path="/venues/:id" element={<VenueDetail />} />
                    {/* Legacy route redirect */}
                    <Route path="/map" element={<Navigate to="/map-selection" />} />
                  </Routes>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <CheckinProvider>
        <AppContent />
      </CheckinProvider>
    </AuthProvider>
  );
}

export default App;
