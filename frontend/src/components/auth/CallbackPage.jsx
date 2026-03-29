import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-toastify';

const CallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, syncCheckins } = useAuth();
  const [status, setStatus] = useState('Authenticating...');

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      const shouldSync = searchParams.get('sync') === 'true';

      if (!token) {
        toast.error('Authentication failed');
        navigate('/login?error=no_token');
        return;
      }

      try {
        // Store token and load user
        login(token);
        setStatus('Authentication successful!');

        // Trigger sync if needed
        if (shouldSync) {
          setStatus('Syncing your check-ins...');
          const result = await syncCheckins();

          toast.success(
            `Synced ${result.summary.totalCheckins} check-ins from ${result.summary.newVenues} venues!`
          );
        }

        // Navigate to map
        setTimeout(() => {
          navigate('/map');
        }, 1000);
      } catch (error) {
        console.error('Callback error:', error);
        toast.error('Failed to complete authentication');
        navigate('/login?error=callback_failed');
      }
    };

    handleCallback();
  }, [searchParams, navigate, login, syncCheckins]);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.spinner}></div>
        <h2 style={styles.title}>{status}</h2>
        <p style={styles.description}>
          Please wait while we set up your account...
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '40px',
    maxWidth: '400px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
  },
  spinner: {
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #3388ff',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 20px',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#333',
  },
  description: {
    fontSize: '14px',
    color: '#666',
  },
};

export default CallbackPage;
