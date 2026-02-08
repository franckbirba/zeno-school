import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

const iconProps = { size: 14, strokeWidth: 1.5 };
import { useAuthStore } from '../../store/authStore';
import {
  LoadingSpinner,
  Heading,
  Label,
  Text,
  Caption,
  Strong,
  Stack,
  Flex,
  Inline,
  Grid,
  Center,
  Alert,
  Input,
  Checkbox,
  Button
} from '../../components/ui';

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" width="20" height="20">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const MicrosoftLogo = () => (
  <svg viewBox="0 0 21 21" width="20" height="20">
    <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
    <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
    <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
  </svg>
);

export default function Login() {
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginWithMicrosoft, loginWithGoogle, isLoading, error, clearError } = useAuthStore();

  useEffect(() => {
    if (location.state?.error) {
      setTimeout(() => clearError(), 5000);
    }
  }, [location.state, clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    await login(email, password);
  };

  const demoAccounts = [
    { email: 'directeur@epitech.ci', role: 'Directeur', password: 'demo123' },
    { email: 'pedagogy@epitech.ci', role: 'Pédagogie', password: 'demo123' },
    { email: 'daf@epitech.ci', role: 'Finance', password: 'demo123' },
    { email: 'fatou.diallo@epitech.ci', role: 'Étudiant', password: 'demo123' },
  ];

  return (
    <Flex className="min-h-screen bg-gray-50">
      {/* Left - Terminal Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-900 p-8 flex-col">
        {/* Terminal Window */}
        <div className="flex-1 flex flex-col bg-gray-950 rounded-xl border border-gray-700 shadow-2xl overflow-hidden">
          {/* Terminal Header */}
          <div className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-b border-gray-700">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <span className="text-gray-400 text-xs font-mono ml-3">zeno@epitech-africa ~ </span>
          </div>

          {/* Terminal Content */}
          <div className="flex-1 p-8 font-mono text-base overflow-auto flex flex-col justify-center">
            {/* Command 1 */}
            <div className="mb-8">
              <p className="text-gray-500 mb-2">
                <span className="text-emerald-400 font-bold">$</span> zeno --version
              </p>
              <p className="text-white text-lg font-medium">Zeno v2.0.0 - School Management Platform</p>
            </div>

            {/* Command 2 */}
            <div className="mb-8">
              <p className="text-gray-500 mb-2">
                <span className="text-emerald-400 font-bold">$</span> zeno --info
              </p>
              <div className="text-gray-200 space-y-2 ml-4">
                <p><span className="text-amber-400 font-medium">Campus:</span> Epitech Africa - Abidjan</p>
                <p><span className="text-amber-400 font-medium">Status:</span> <span className="text-emerald-400 font-medium">● Online</span></p>
                <p><span className="text-amber-400 font-medium">Uptime:</span> 99.9%</p>
              </div>
            </div>

            {/* Command 3 */}
            <div className="mb-8">
              <p className="text-gray-500 mb-2">
                <span className="text-emerald-400 font-bold">$</span> zeno --features
              </p>
              <div className="text-gray-200 space-y-2 ml-4">
                <p><span className="text-emerald-400 mr-2">✓</span> Gestion des admissions et inscriptions</p>
                <p><span className="text-emerald-400 mr-2">✓</span> Suivi pedagogique et notation</p>
                <p><span className="text-emerald-400 mr-2">✓</span> Finance et reporting</p>
                <p><span className="text-emerald-400 mr-2">✓</span> Planning et ressources</p>
                <p><span className="text-emerald-400 mr-2">✓</span> Portails etudiants et parents</p>
              </div>
            </div>

            {/* Command 4 - Blinking cursor */}
            <div>
              <p className="text-gray-500">
                <span className="text-emerald-400 font-bold">$</span> <span className="animate-pulse text-white">_</span>
              </p>
            </div>
          </div>

          {/* Terminal Footer */}
          <div className="px-4 py-2 bg-gray-800 border-t border-gray-700 text-xs text-gray-500 font-mono">
            (C) 2026 AEIG - Epitech Africa
          </div>
        </div>
      </div>

      {/* Right - Login Form */}
      <Center className="flex-1 p-8">
        <Stack gap={0} className="w-full max-w-md">
          {/* Mobile Logo */}
          <Center className="lg:hidden flex-col mb-8">
            <Center className="w-12 h-12 bg-primary-500 rounded-2xl mb-4">
              <Strong className="text-white text-xl">Z</Strong>
            </Center>
            <Heading level={1}>Zeno</Heading>
          </Center>

          <Stack gap={1} className="mb-8">
            <Heading level={1}>Connexion</Heading>
            <Text variant="body" muted>Accedez a votre espace</Text>
          </Stack>

          <form onSubmit={handleSubmit}>
            <Stack gap={5}>
              {error && (
                <Alert variant="error" className="p-3 border border-red-200 rounded-lg">
                  {error}
                </Alert>
              )}

              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
              />

              <Input
                label="Mot de passe"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                required
                suffix={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
                  >
                    {showPassword ? <EyeOff {...iconProps} /> : <Eye {...iconProps} />}
                  </button>
                }
              />

              <Flex justify="between" align="center">
                <Checkbox label="Se souvenir" />
                <Button variant="ghost" size="sm" type="button">
                  Mot de passe oublie ?
                </Button>
              </Flex>

              <Button
                type="submit"
                variant="primary-solid"
                disabled={isLoading}
                loading={isLoading}
                className="w-full"
              >
                {isLoading ? 'Connexion...' : 'Se connecter'}
              </Button>

              {/* Divider */}
              <div className="relative py-4">
                <Center className="absolute inset-0">
                  <div className="w-full border-t border-gray-200" />
                </Center>
                <Center className="relative">
                  <Caption className="px-4 bg-gray-50">ou</Caption>
                </Center>
              </div>

              {/* OAuth Buttons */}
              <Button
                type="button"
                variant="secondary"
                onClick={loginWithGoogle}
                disabled={isLoading}
                className="w-full"
              >
                <Inline gap={3} justify="center">
                  <GoogleLogo />
                  <span>Continuer avec Google</span>
                </Inline>
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={loginWithMicrosoft}
                disabled={isLoading}
                className="w-full"
              >
                <Inline gap={3} justify="center">
                  <MicrosoftLogo />
                  <span>Continuer avec Microsoft 365</span>
                </Inline>
              </Button>
            </Stack>
          </form>

          {/* Demo accounts */}
          <Stack gap={4} className="mt-8 pt-8 border-t border-gray-200">
            <Center>
              <Text variant="body" muted>Comptes demo</Text>
            </Center>
            <Grid columns={2} gap={2}>
              {demoAccounts.map((account, i) => (
                <button
                  key={i}
                  onClick={() => { setEmail(account.email); setPassword(account.password); }}
                  className="p-3 border border-gray-100 hover:bg-gray-50 rounded-lg text-left transition-colors"
                >
                  <Text variant="value">{account.role}</Text>
                  <Caption className="block truncate">{account.email}</Caption>
                </button>
              ))}
            </Grid>
          </Stack>
        </Stack>
      </Center>
    </Flex>
  );
}
