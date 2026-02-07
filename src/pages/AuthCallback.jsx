import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { CheckCircle, XCircle } from 'lucide-react';
import { LoadingSpinner } from '../components/ui';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const handleOAuthCallback = useAuthStore(state => state.handleOAuthCallback);
  const [status, setStatus] = useState('processing'); // processing, success, error

  useEffect(() => {
    const token = searchParams.get('token');
    const userStr = searchParams.get('user');
    const errorMessage = searchParams.get('message');

    if (errorMessage) {
      setStatus('error');
      setTimeout(() => {
        navigate('/login', { state: { error: errorMessage } });
      }, 2000);
      return;
    }

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));

        // Save auth data to store
        handleOAuthCallback(token, user);

        setStatus('success');

        // Redirect to dashboard after short delay
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } catch (error) {
        console.error('OAuth callback error:', error);
        setStatus('error');
        setTimeout(() => {
          navigate('/login', { state: { error: 'Erreur lors de la connexion' } });
        }, 2000);
      }
    } else {
      setStatus('error');
      setTimeout(() => {
        navigate('/login', { state: { error: 'Paramètres manquants' } });
      }, 2000);
    }
  }, [searchParams, navigate, handleOAuthCallback]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
        {status === 'processing' && (
          <>
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <LoadingSpinner size="lg" className="text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Authentification en cours...
            </h2>
            <p className="text-gray-600">
              Veuillez patienter pendant que nous finalisons votre connexion.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="text-green-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Connexion réussie !
            </h2>
            <p className="text-gray-600">
              Redirection vers votre tableau de bord...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="text-red-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Erreur d'authentification
            </h2>
            <p className="text-gray-600">
              Redirection vers la page de connexion...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
