import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

const iconProps = { size: 14, strokeWidth: 1.5 };
import { useAuthStore } from '../store/authStore';
import { LoadingSpinner } from '../components/ui';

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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary-500 p-12 flex-col justify-between">
        <div>
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-8">
            <span className="text-primary-500 font-bold text-xl">Z</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Zeno</h1>
          <p className="text-xl text-white/80">Plateforme de gestion scolaire pour Epitech Africa</p>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-4 text-white/90">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-lg">1</span>
            </div>
            <p>Gestion des admissions et inscriptions</p>
          </div>
          <div className="flex items-center gap-4 text-white/90">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-lg">2</span>
            </div>
            <p>Suivi pédagogique et notation</p>
          </div>
          <div className="flex items-center gap-4 text-white/90">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <span className="text-lg">3</span>
            </div>
            <p>Finance et reporting</p>
          </div>
        </div>

        <p className="text-white/60 text-sm">© 2026 Epitech Africa · Campus Abidjan</p>
      </div>

      {/* Right - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-12 h-12 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-xl">Z</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Zeno</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900">Connexion</h2>
            <p className="text-gray-500 mt-1">Accédez à votre espace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 border border-red-200 rounded-lg text-red-600 text-sm">
                <AlertCircle {...iconProps} />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg focus:bg-gray-100 focus:outline-none"
                placeholder="votre@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mot de passe</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg focus:bg-gray-100 focus:outline-none pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff {...iconProps} /> : <Eye {...iconProps} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                Se souvenir
              </label>
              <button type="button" className="text-sm text-primary-500 hover:text-primary-600">
                Mot de passe oublié ?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <LoadingSpinner size="sm" className="text-white" /> Connexion...
                </span>
              ) : (
                'Se connecter'
              )}
            </button>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 bg-gray-50 text-sm text-gray-400">ou</span>
              </div>
            </div>

            {/* OAuth Buttons */}
            <button
              type="button"
              onClick={loginWithGoogle}
              disabled={isLoading}
              className="w-full px-3 py-2 text-sm border border-gray-100 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-3"
            >
              <GoogleLogo />
              Continuer avec Google
            </button>

            <button
              type="button"
              onClick={loginWithMicrosoft}
              disabled={isLoading}
              className="w-full px-3 py-2 text-sm border border-gray-100 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-3"
            >
              <MicrosoftLogo />
              Continuer avec Microsoft 365
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500 text-center mb-4">Comptes démo</p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((account, i) => (
                <button
                  key={i}
                  onClick={() => { setEmail(account.email); setPassword(account.password); }}
                  className="p-3 border border-gray-100 hover:bg-gray-50 rounded-lg text-left transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900">{account.role}</p>
                  <p className="text-xs text-gray-500 truncate">{account.email}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
