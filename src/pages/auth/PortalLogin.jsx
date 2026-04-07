import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUTMCapture } from '../../hooks/useUTMCapture';
import { apiUrl } from '../../config/api';
import { PORTAL_CONFIG, getPortalUrl } from '../../config/portal';
import { Alert, ZenoLogo } from '../../components/ui';
import {
  GraduationCap, Users, Award, Handshake, UserPlus, Shield,
  ArrowRight, Eye, EyeOff, Lock, Mail, HelpCircle
} from 'lucide-react';

const PORTAL_ICONS = {
  GraduationCap, Users, Award, Handshake, UserPlus, Shield,
};

const PORTAL_COLORS = {
  blue: { bg: 'from-blue-500/10 to-blue-600/5', accent: 'text-blue-600', ring: 'ring-blue-500/20', btn: 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20' },
  green: { bg: 'from-green-500/10 to-green-600/5', accent: 'text-green-600', ring: 'ring-green-500/20', btn: 'bg-green-600 hover:bg-green-700 shadow-green-600/20' },
  purple: { bg: 'from-purple-500/10 to-purple-600/5', accent: 'text-purple-600', ring: 'ring-purple-500/20', btn: 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/20' },
  amber: { bg: 'from-amber-500/10 to-amber-600/5', accent: 'text-amber-600', ring: 'ring-amber-500/20', btn: 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' },
  violet: { bg: 'from-violet-500/10 to-violet-600/5', accent: 'text-violet-600', ring: 'ring-violet-500/20', btn: 'bg-violet-600 hover:bg-violet-700 shadow-violet-600/20' },
  indigo: { bg: 'from-indigo-500/10 to-indigo-600/5', accent: 'text-indigo-600', ring: 'ring-indigo-500/20', btn: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20' },
};

// OAuth provider config per portal type
const PORTAL_PROVIDERS = {
  student:   ['microsoft', 'google'],
  parent:    ['google'],
  alumni:    ['google'],
  partner:   ['google'],
  candidate: ['google'],
  staff:     ['microsoft'],
};

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" width="18" height="18">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const MicrosoftLogo = () => (
  <svg viewBox="0 0 21 21" width="18" height="18">
    <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
    <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
    <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
  </svg>
);

/**
 * Portal-specific login page.
 * Rendered on subdomain portals (etudiant.localhost, parent.localhost, etc.)
 * Skips role selection — goes directly to the login flow for that portal.
 */
export default function PortalLogin({ portal = 'staff' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoading, error, clearError, login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useUTMCapture();

  const config = PORTAL_CONFIG[portal] || PORTAL_CONFIG.staff;
  const colors = PORTAL_COLORS[config.color] || PORTAL_COLORS.indigo;
  const Icon = PORTAL_ICONS[config.icon] || Shield;
  const providers = PORTAL_PROVIDERS[portal] || ['google'];
  const hasEmailLogin = providers.includes('email');

  useEffect(() => {
    if (location.state?.error) {
      setTimeout(() => clearError(), 5000);
    }
  }, [location.state, clearError]);

  const loginWith = async (provider) => {
    try {
      const roleHint = portal === 'staff' ? 'staff' : config.allowedRoles[0] || '';
      const endpoint = provider === 'google' ? 'auth/google' : 'auth/microsoft';
      const res = await fetch(apiUrl(`${endpoint}?role=${roleHint}`));
      const data = await res.json();
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (err) {
      console.error('OAuth error:', err);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) navigate('/');
  };

  return (
    <main className="flex min-h-screen flex-col md:flex-row overflow-hidden">
      {/* ─── Left Hero Section ─── */}
      <section
        className={`hidden md:flex w-1/2 relative flex-col justify-center p-12 lg:p-20 overflow-hidden border-r border-[var(--border-subtle)] bg-gradient-to-br ${colors.bg}`}
      >
        <div className="absolute top-20 left-20 w-32 h-32 bg-primary-500/5 blur-3xl rounded-full" />
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-primary-300/20 blur-[100px] rounded-full" />

        <div className="relative z-10 w-full max-w-lg mx-auto text-center space-y-8">
          <div className={`w-24 h-24 mx-auto rounded-3xl bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-xl ${colors.accent}`}>
            <Icon size={48} />
          </div>

          <div className="space-y-4">
            <h2 className="text-4xl font-black font-display text-[var(--text-primary)] leading-tight">
              {config.label}
            </h2>
            <p className="text-[var(--text-secondary)] text-lg leading-relaxed max-w-md mx-auto">
              {config.description}
            </p>
          </div>

          <div className="flex justify-center">
            <div className="px-6 py-3 bg-white/50 backdrop-blur-md rounded-full border border-primary-500/10 text-sm font-bold flex items-center shadow-sm">
              <ZenoLogo size={24} className="mr-3" />
              <span className="text-[var(--text-primary)]">Epitech Africa</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Right Side: Login Form ─── */}
      <section className="flex-1 bg-[var(--bg-base)] flex flex-col justify-between p-8 md:p-12 lg:p-16">
        {/* Header */}
        <div className="flex items-center space-x-3 mb-12">
          <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/20 overflow-hidden">
            <ZenoLogo size={40} />
          </div>
          <h1 className="text-2xl font-black font-display tracking-tight text-[var(--text-primary)]">
            Zeno Academy
          </h1>
        </div>

        {/* Main Content */}
        <div className="max-w-md mx-auto w-full space-y-8 flex-1 flex flex-col justify-center">
          {error && (
            <Alert variant="error" className="mb-4">{error}</Alert>
          )}

          {/* Portal header */}
          <div className="flex items-center gap-4 mb-2">
            <div className={`w-14 h-14 rounded-full bg-[var(--accent-container)] flex items-center justify-center ${colors.accent}`}>
              <Icon size={24} />
            </div>
            <div>
              <h3 className="font-bold font-display text-[var(--text-primary)] text-lg">{config.label}</h3>
              <p className="text-sm text-[var(--text-secondary)]">Connectez-vous pour continuer</p>
            </div>
          </div>

          {/* Email/Password form for staff */}
          {hasEmailLogin && (
            <>
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Email</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nom@epitech.eu"
                      required
                      className="w-full pl-12 pr-4 py-3.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Mot de passe</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Votre mot de passe"
                      required
                      className="w-full pl-12 pr-12 py-3.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3.5 text-white font-bold rounded-full transition-colors duration-200 disabled:opacity-50 shadow-lg ${colors.btn}`}
                >
                  {isLoading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>

              {/* Divider before OAuth */}
              {providers.filter(p => p !== 'email').length > 0 && (
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                  <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">ou</span>
                  <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                </div>
              )}
            </>
          )}

          {/* OAuth providers */}
          <div className="space-y-3">
            {!hasEmailLogin && (
              <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                Connectez-vous avec
              </p>
            )}

            {providers.includes('google') && (
              <button
                onClick={() => loginWith('google')}
                disabled={isLoading}
                className="w-full flex items-center gap-3 p-4 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--accent-container)] hover:border-primary-500/10 transition-all duration-300 disabled:opacity-50 group"
              >
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <GoogleLogo />
                </div>
                <span className="text-sm font-medium text-[var(--text-primary)]">Continuer avec Google</span>
                <ArrowRight size={16} className="ml-auto text-[var(--text-muted)] group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
              </button>
            )}

            {providers.includes('microsoft') && (
              <button
                onClick={() => loginWith('microsoft')}
                disabled={isLoading}
                className="w-full flex items-center gap-3 p-4 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--accent-container)] hover:border-primary-500/10 transition-all duration-300 disabled:opacity-50 group"
              >
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <MicrosoftLogo />
                </div>
                <span className="text-sm font-medium text-[var(--text-primary)]">Continuer avec Microsoft 365</span>
                <ArrowRight size={16} className="ml-auto text-[var(--text-muted)] group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
              </button>
            )}
          </div>

          {/* Contextual help */}
          <div className="bg-[var(--bg-elevated)] rounded-2xl p-4 border border-[var(--border-subtle)]">
            {portal === 'candidate' && (
              <p className="text-sm text-[var(--text-secondary)]">
                Utilisez votre compte Google personnel. Si c'est votre premiere connexion, votre dossier de candidature sera automatiquement cree.
                <a href="/signup" className="ml-1 text-primary-500 font-medium hover:underline">Pas encore inscrit ?</a>
              </p>
            )}
            {portal === 'student' && (
              <p className="text-sm text-[var(--text-secondary)]">
                Connectez-vous avec votre compte Microsoft Epitech (@epitech.eu) ou votre compte Google personnel.
              </p>
            )}
            {portal === 'parent' && (
              <p className="text-sm text-[var(--text-secondary)]">
                Connectez-vous avec votre compte Google. Si c'est votre premiere visite, contactez l'administration pour lier votre compte a celui de votre enfant.
              </p>
            )}
            {portal === 'alumni' && (
              <p className="text-sm text-[var(--text-secondary)]">
                Connectez-vous avec votre compte Google pour acceder au reseau Alumni Epitech Africa.
              </p>
            )}
            {portal === 'partner' && (
              <p className="text-sm text-[var(--text-secondary)]">
                Connectez-vous avec votre compte Google professionnel pour gerer vos offres et collaborations.
              </p>
            )}
            {portal === 'staff' && (
              <p className="text-sm text-[var(--text-secondary)]">
                Connectez-vous avec votre compte Microsoft 365 professionnel Epitech (@epitech.eu).
              </p>
            )}
          </div>

          {/* Link to other portals */}
          <div className="pt-2 flex flex-col items-center gap-3">
            <button className="text-primary-500 font-bold hover:text-primary-500/80 transition-all flex items-center space-x-2 py-2 px-6">
              <HelpCircle size={16} />
              <span>Besoin d'aide pour vous connecter ?</span>
            </button>
            <a
              href={getPortalUrl('staff', '/login')}
              className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              Vous n'etes pas {config.shortLabel.toLowerCase()} ? Changer de portail &rarr;
            </a>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 w-full">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-8 space-y-4 md:space-y-0">
            <p>&copy; 2026 Zeno Academy. Built for the Ethereal Campus.</p>
            <div className="flex items-center space-x-6">
              <a className="hover:text-primary-500 transition-colors" href="#">Privacy Policy</a>
              <a className="hover:text-primary-500 transition-colors" href="#">Terms of Service</a>
              <a className="hover:text-primary-500 transition-colors flex items-center" href="#">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
                System Status
              </a>
            </div>
          </div>
        </footer>
      </section>
    </main>
  );
}
