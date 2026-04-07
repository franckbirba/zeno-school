import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { getStoredUTM, clearStoredUTM } from '../../hooks/useUTMCapture';
import { apiUrl } from '../../config/api';
import { CheckCircle, XCircle } from 'lucide-react';
import { LoadingSpinner, Center, Card, Stack, Heading, Text } from '../../components/ui';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const handleOAuthCallback = useAuthStore(state => state.handleOAuthCallback);
  const [status, setStatus] = useState('processing'); // processing, success, error

  useEffect(() => {
    const errorMessage = searchParams.get('error') || searchParams.get('message');
    const authSuccess = searchParams.get('authSuccess');

    if (errorMessage) {
      setStatus('error');
      setTimeout(() => {
        navigate('/login', { state: { error: errorMessage } });
      }, 2000);
      return;
    }

    if (authSuccess) {
      // Token is in httpOnly cookie — fetch user data AND real JWT for apiService
      // Use same-origin /api/* so the cookie is sent (avoids cross-origin issues with VITE_API_URL)
      const sameOriginApi = `${window.location.origin}/api`;
      Promise.all([
        fetch(`${sameOriginApi}/auth/me`, { credentials: 'include' }).then(r => {
          if (!r.ok) throw new Error('Session invalide');
          return r.json();
        }),
        fetch(`${sameOriginApi}/auth/token`, { credentials: 'include' }).then(r => {
          if (!r.ok) return null;
          return r.json();
        }),
      ])
        .then(([meData, tokenData]) => {
          const user = meData.user;
          handleOAuthCallback(tokenData?.token || null, user);

          // Send stored UTM attribution to server (fire-and-forget)
          const storedUTM = getStoredUTM();
          if (storedUTM) {
            fetch(apiUrl('api/auth/utm'), {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ utm: storedUTM }),
            }).then(() => clearStoredUTM()).catch(() => {});
          }

          setStatus('success');

          // Redirect to the correct portal based on role
          const roleRedirects = {
            candidate: '/candidate',
            student: '/student',
            parent: '/parent-portal',
          };
          const redirectPath = roleRedirects[user.role] || '/';

          setTimeout(() => {
            navigate(redirectPath);
          }, 1500);
        })
        .catch(error => {
          console.error('OAuth callback error:', error);
          setStatus('error');
          setTimeout(() => {
            navigate('/login', { state: { error: 'Erreur lors de la connexion' } });
          }, 2000);
        });
    } else {
      setStatus('error');
      setTimeout(() => {
        navigate('/login', { state: { error: 'Paramètres manquants' } });
      }, 2000);
    }
  }, [searchParams, navigate, handleOAuthCallback]);

  return (
    <Center className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-50 p-4">
      <Card className="shadow-xl p-8 w-full max-w-md text-center">
        {status === 'processing' && (
          <Stack gap={4} className="items-center">
            <Center className="w-16 h-16 bg-primary-100 rounded-full">
              <LoadingSpinner size="lg" className="text-primary-600" />
            </Center>
            <Heading level={2}>Authentification en cours...</Heading>
            <Text muted>
              Veuillez patienter pendant que nous finalisons votre connexion.
            </Text>
          </Stack>
        )}

        {status === 'success' && (
          <Stack gap={4} className="items-center">
            <Center className="w-16 h-16 bg-green-100 rounded-full">
              <CheckCircle className="text-green-600" size={32} />
            </Center>
            <Heading level={2}>Connexion réussie !</Heading>
            <Text muted>
              Redirection vers votre tableau de bord...
            </Text>
          </Stack>
        )}

        {status === 'error' && (
          <Stack gap={4} className="items-center">
            <Center className="w-16 h-16 bg-red-100 rounded-full">
              <XCircle className="text-red-600" size={32} />
            </Center>
            <Heading level={2}>Erreur d'authentification</Heading>
            <Text muted>
              Redirection vers la page de connexion...
            </Text>
          </Stack>
        )}
      </Card>
    </Center>
  );
}
