import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
  Heading,
  Text,
  Strong,
  Muted,
  Stack,
  Flex,
  Inline,
  Center,
  Alert,
  Button,
  ZenoLogo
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
  const { loginWithMicrosoft, loginWithGoogle, isLoading, error, clearError } = useAuthStore();

  useEffect(() => {
    if (location.state?.error) {
      setTimeout(() => clearError(), 5000);
    }
  }, [location.state, clearError]);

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
            <Text className="text-gray-400 text-xs font-mono ml-3">zeno@epitech-africa ~ </Text>
          </div>

          {/* Terminal Content */}
          <div className="flex-1 p-8 font-mono text-base overflow-auto flex flex-col justify-center">
            {/* ASCII Logo */}
            <pre className="text-emerald-400 text-[6px] leading-[6px] mb-8 select-none whitespace-pre">
{`..........................................=*#%%%%%%%%##*=...........................................
....................................-%@@=.................-#@%-.....................................
.................................*@@@@@-...................#@@@@@#..................................
...............................*@@@@@@*...................+@@@@@@@@@................................
.............................:@@@@@@@@....................@@@@@@@@@@@+..............................
............................-@@@@@@@@%....................@@@@@@@@@@@@#.............................
.........................@=:@@@@@@@@+:=@-..............:@=-+@@@@@@@@@@*.:@=.........................
.......................:@..#@@@@@@-.*@@=.%............%.-%@*.-@@@@@@@@...*+*........................
.......................+*..@@@@@@@.=@@@@.+...........:*.@@@@=.%@@@@@@@..=@+@........................
.......................+#..%@@@@@@=.:**.:%............#..+*-.=@@@@@@@@..-@+@........................
........................@=.=@@@@@@@@%**#:...............#**%@@@@@@@@@@-...%+........................
.........................+@@@@@@@@@@@%....................@@@@@@@@@@@@@@@%..........................
............................:@@@@@@@@@....................@@@@@@@@@@@@*.............................
..............................@@@@@@@@+.......+***........%@@@@@@@@@@-..............................
...............................:@@@@@@@...................-@@@@@@@@+................................
..................................=@@@@#...................#@@@@@:..................................
.....................................:=#@@#*=-:......:-+*%@@*-......................................`}
            </pre>

            {/* Command 1 */}
            <div className="mb-8">
              <Muted className="mb-2">
                <Strong className="text-emerald-400">$</Strong> zeno --version
              </Muted>
              <div className="text-white text-lg font-bold">Zeno v2.0.0 - School Management Platform</div>
            </div>

            {/* Command 2 */}
            <div className="mb-8">
              <Muted className="mb-2">
                <Strong className="text-emerald-400">$</Strong> zeno --info
              </Muted>
              <div className="text-gray-200 space-y-2 ml-4 text-sm">
                <div><Strong className="text-amber-400">Campus:</Strong> Epitech Africa - Abidjan</div>
                <div><Strong className="text-amber-400">Status:</Strong> <Strong className="text-emerald-400">● Online</Strong></div>
                <div><Strong className="text-amber-400">Uptime:</Strong> 99.9%</div>
              </div>
            </div>

            {/* Command 3 */}
            <div className="mb-8">
              <Muted className="mb-2">
                <Strong className="text-emerald-400">$</Strong> zeno --features
              </Muted>
              <div className="text-gray-200 space-y-2 ml-4 text-sm">
                <div><Strong className="text-emerald-400 mr-2">✓</Strong> Gestion des admissions et inscriptions</div>
                <div><Strong className="text-emerald-400 mr-2">✓</Strong> Suivi pedagogique et notation</div>
                <div><Strong className="text-emerald-400 mr-2">✓</Strong> Finance et reporting</div>
                <div><Strong className="text-emerald-400 mr-2">✓</Strong> Planning et ressources</div>
                <div><Strong className="text-emerald-400 mr-2">✓</Strong> Portails etudiants et parents</div>
              </div>
            </div>

            {/* Command 4 - Blinking cursor */}
            <div>
              <Muted>
                <Strong className="text-emerald-400">$</Strong> <Strong className="animate-pulse text-white">_</Strong>
              </Muted>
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
            <ZenoLogo size={64} className="mb-4" />
            <Heading level={1}>Zeno</Heading>
          </Center>

          <Stack gap={1} className="mb-8">
            <Heading level={1}>Connexion</Heading>
            <Text variant="body" muted>Accedez a votre espace</Text>
          </Stack>

          <Stack gap={4}>
            {error && (
              <Alert variant="error" className="p-3 border border-red-200 rounded-lg">
                {error}
              </Alert>
            )}

            <Button
              variant="secondary"
              onClick={loginWithGoogle}
              disabled={isLoading}
              className="w-full"
            >
              <Inline gap={3} justify="center">
                <GoogleLogo />
                <Text>Continuer avec Google</Text>
              </Inline>
            </Button>

            <Button
              variant="secondary"
              onClick={loginWithMicrosoft}
              disabled={isLoading}
              className="w-full"
            >
              <Inline gap={3} justify="center">
                <MicrosoftLogo />
                <Text>Continuer avec Microsoft 365</Text>
              </Inline>
            </Button>
          </Stack>
        </Stack>
      </Center>
    </Flex>
  );
}
