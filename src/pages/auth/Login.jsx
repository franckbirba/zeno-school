import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUTMCapture } from '../../hooks/useUTMCapture';
import { apiUrl } from '../../config/api';
import { Alert, ZenoLogo } from '../../components/ui';
import {
  User, GraduationCap, Users, Building2, ArrowRight, ArrowLeft,
  HelpCircle, Eye, EyeOff, Lock, Mail
} from 'lucide-react';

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

// Character images for the hero grid
const CHARACTER_IMAGES = [
  { src: `${import.meta.env.BASE_URL}zeno-fullstack-profile.png`, alt: 'Zeno Fullstack' },
  { src: `${import.meta.env.BASE_URL}zeno-cybersec-profile.png`, alt: 'Zeno Cybersec' },
  { src: `${import.meta.env.BASE_URL}zeno-ux-agent.png`, alt: 'Zeno UX Agent' },
  { src: `${import.meta.env.BASE_URL}zeno-devops-profile.png`, alt: 'Zeno DevOps' },
  { src: `${import.meta.env.BASE_URL}zeno-backend-profile.png`, alt: 'Zeno Backend' },
];

// ─── Role definitions ───────────────────────────────────────────────
const ROLES = [
  {
    id: 'candidate',
    icon: User,
    title: 'Je suis candidat',
    subtitle: 'Demarrer ou suivre mon admission',
    providers: ['google'],
  },
  {
    id: 'student',
    icon: GraduationCap,
    title: 'Je suis etudiant',
    subtitle: 'Acceder a mes cours et projets',
    providers: ['microsoft', 'google'],
  },
  {
    id: 'parent',
    icon: Users,
    title: 'Je suis parent',
    subtitle: 'Suivre la progression pedagogique',
    providers: ['google'],
  },
  {
    id: 'staff',
    icon: Building2,
    title: 'Equipe Epitech',
    subtitle: 'Gestion administrative et academique',
    providers: ['microsoft'],
  },
];

export default function Login() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isLoading, error, clearError, login } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState(null);
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useUTMCapture();

  // Auto-detect role from URL params (e.g. /login?role=candidate from UTM)
  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ROLES.find(r => r.id === roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (location.state?.error) {
      setTimeout(() => clearError(), 5000);
    }
  }, [location.state, clearError]);

  // OAuth with role hint
  const loginWith = async (provider) => {
    try {
      const roleHint = selectedRole || '';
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

  // Email/password login for staff
  const handleStaffLogin = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  const handleRoleClick = (roleId) => {
    if (roleId === 'staff') {
      setShowStaffLogin(true);
      setSelectedRole('staff');
    } else {
      setSelectedRole(roleId);
    }
  };

  const handleBack = () => {
    setSelectedRole(null);
    setShowStaffLogin(false);
    setEmail('');
    setPassword('');
    clearError();
  };

  const role = ROLES.find(r => r.id === selectedRole);

  return (
    <main className="flex min-h-screen flex-col md:flex-row overflow-hidden">
      {/* ─── Left Hero Section (hidden on mobile) ─── */}
      <section
        className="hidden md:flex w-1/2 relative flex-col justify-center p-12 lg:p-20 overflow-hidden border-r border-[var(--border-subtle)]"
        style={{ background: 'radial-gradient(circle at top left, #b2e2d4 0%, #f7f9fb 100%)' }}
      >
        {/* Floating decorative blur shapes */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-primary-500/5 blur-3xl rounded-full" />
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-primary-300/20 blur-[100px] rounded-full" />

        <div className="relative z-10 w-full max-w-2xl mx-auto text-center">
          {/* Character Composition */}
          <div className="mb-12 relative h-[400px] flex items-center justify-center">
            {/* Central Logo */}
            <div className="absolute z-20 w-48 h-48 transform -translate-y-4 hover:scale-110 transition-transform duration-700">
              <ZenoLogo size={192} className="w-full h-full drop-shadow-xl" />
            </div>

            {/* Character Grid */}
            <div className="absolute inset-0 grid grid-cols-3 gap-4 opacity-90">
              <div className="flex items-end justify-center">
                <img alt={CHARACTER_IMAGES[0].alt} src={CHARACTER_IMAGES[0].src}
                  className="w-24 h-24 object-contain hover:scale-110 transition-transform rounded-full" />
              </div>
              <div className="flex items-start justify-center">
                <img alt={CHARACTER_IMAGES[1].alt} src={CHARACTER_IMAGES[1].src}
                  className="w-24 h-24 object-contain hover:scale-110 transition-transform rounded-full" />
              </div>
              <div className="flex items-end justify-center">
                <img alt={CHARACTER_IMAGES[2].alt} src={CHARACTER_IMAGES[2].src}
                  className="w-24 h-24 object-contain hover:scale-110 transition-transform rounded-full" />
              </div>
              <div className="flex items-center justify-start">
                <img alt={CHARACTER_IMAGES[3].alt} src={CHARACTER_IMAGES[3].src}
                  className="w-24 h-24 object-contain hover:scale-110 transition-transform rounded-full" />
              </div>
              <div className="flex items-center justify-center">
                {/* Center space occupied by logo */}
              </div>
              <div className="flex items-center justify-end">
                <img alt={CHARACTER_IMAGES[4].alt} src={CHARACTER_IMAGES[4].src}
                  className="w-24 h-24 object-contain hover:scale-110 transition-transform rounded-full" />
              </div>
            </div>
          </div>

          {/* Hero Text */}
          <div className="space-y-4">
            <h2 className="text-5xl font-black font-display text-primary-500 leading-tight">
              Welcome Home, Zeno Scholar
            </h2>
            <p className="text-[var(--text-secondary)] text-xl leading-relaxed max-w-md mx-auto">
              Votre voyage vers l'excellence commence ici. Connectez-vous a l'Ethereal Campus pour explorer votre futur.
            </p>
          </div>

          {/* Live pill badge */}
          <div className="mt-12 flex justify-center gap-4">
            <div className="px-6 py-3 bg-white/50 backdrop-blur-md rounded-full border border-primary-500/10 text-primary-500 text-sm font-bold flex items-center shadow-sm">
              <span className="w-2 h-2 bg-primary-500 rounded-full mr-3 animate-pulse" />
              Ethereal Campus Live
            </div>
          </div>
        </div>
      </section>

      {/* ─── Right Side: Login Actions ─── */}
      <section className="flex-1 bg-[var(--bg-base)] flex flex-col justify-between p-8 md:p-12 lg:p-16">
        {/* Header / Logo */}
        <div className="flex items-center space-x-3 mb-12">
          <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/20 overflow-hidden">
            <ZenoLogo size={40} />
          </div>
          <h1 className="text-2xl font-black font-display tracking-tight text-[var(--text-primary)]">
            Zeno Academy
          </h1>
        </div>

        {/* Main Content */}
        <div className="max-w-md mx-auto w-full space-y-10 flex-1 flex flex-col justify-center">
          {error && (
            <Alert variant="error" className="mb-4">{error}</Alert>
          )}

          {/* ─── Step 1: Role selection ─── */}
          {!selectedRole && (
            <>
              <div className="space-y-2">
                <h2 className="text-4xl font-extrabold font-display text-[var(--text-primary)] leading-tight">
                  Bienvenue sur Zeno
                </h2>
                <p className="text-[var(--text-secondary)] text-lg">
                  Choisissez votre portail pour acceder a l'experience Epitech.
                </p>
              </div>

              {/* Role Buttons — vertical stacked pills */}
              <div className="grid grid-cols-1 gap-4">
                {ROLES.map(r => {
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.id}
                      onClick={() => handleRoleClick(r.id)}
                      className="group flex items-center p-6 bg-[var(--bg-surface)] hover:bg-[var(--accent-container)] transition-all duration-300 rounded-full text-left border border-transparent hover:border-primary-500/10"
                    >
                      <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:bg-primary-500 group-hover:text-white transition-colors duration-300 text-[var(--text-secondary)]">
                        <Icon size={24} />
                      </div>
                      <div className="ml-6">
                        <h3 className="font-bold font-display text-[var(--text-primary)]">{r.title}</h3>
                        <p className="text-sm text-[var(--text-secondary)]">{r.subtitle}</p>
                      </div>
                      <ArrowRight size={20} className="ml-auto text-[var(--text-muted)] group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                    </button>
                  );
                })}
              </div>

              {/* Help link */}
              <div className="pt-4 flex flex-col items-center gap-3">
                <button className="text-primary-500 font-bold hover:text-primary-500/80 transition-all flex items-center space-x-2 py-2 px-6">
                  <HelpCircle size={16} />
                  <span>Besoin d'aide pour vous connecter ?</span>
                </button>
                <a
                  href="/"
                  className="text-base text-[var(--accent-primary)] hover:underline"
                >
                  Voir la page d'accueil &rarr;
                </a>
              </div>
            </>
          )}

          {/* ─── Step 2: Staff email/password login ─── */}
          {showStaffLogin && selectedRole === 'staff' && (
            <div className="space-y-6">
              <button
                onClick={handleBack}
                className="flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <ArrowLeft size={18} /> Changer de profil
              </button>

              <div className="flex items-center gap-4 mb-2">
                <div className="w-14 h-14 rounded-full bg-[var(--accent-container)] flex items-center justify-center text-primary-500">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="font-bold font-display text-[var(--text-primary)] text-lg">Equipe Epitech</h3>
                  <p className="text-sm text-[var(--text-secondary)]">Gestion administrative et academique</p>
                </div>
              </div>

              <form onSubmit={handleStaffLogin} className="space-y-4">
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
                  className="w-full py-3.5 bg-primary-500 text-white font-bold rounded-full hover:bg-primary-600 transition-colors duration-200 disabled:opacity-50 shadow-lg shadow-primary-500/20"
                >
                  {isLoading ? 'Connexion...' : 'Se connecter'}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-[var(--border-subtle)]" />
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider font-semibold">ou</span>
                <div className="flex-1 h-px bg-[var(--border-subtle)]" />
              </div>

              {/* Microsoft OAuth fallback */}
              <button
                onClick={() => loginWith('microsoft')}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] transition-all duration-200 disabled:opacity-50"
              >
                <MicrosoftLogo />
                <span className="text-sm font-medium text-[var(--text-primary)]">Continuer avec Microsoft 365</span>
              </button>
            </div>
          )}

          {/* ─── Step 2: OAuth provider selection (non-staff) ─── */}
          {selectedRole && !showStaffLogin && role && (
            <div className="space-y-6">
              <button
                onClick={handleBack}
                className="flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <ArrowLeft size={18} /> Changer de profil
              </button>

              <div className="flex items-center gap-4 mb-2">
                <div className="w-14 h-14 rounded-full bg-[var(--accent-container)] flex items-center justify-center text-primary-500">
                  <role.icon size={24} />
                </div>
                <div>
                  <h3 className="font-bold font-display text-[var(--text-primary)] text-lg">{role.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)]">{role.subtitle}</p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                  Connectez-vous avec
                </p>

                {role.providers.includes('google') && (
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

                {role.providers.includes('microsoft') && (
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
                {selectedRole === 'candidate' && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Utilisez votre compte Google personnel. Si c'est votre premiere connexion, votre dossier de candidature sera automatiquement cree.
                  </p>
                )}
                {selectedRole === 'student' && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Connectez-vous avec votre compte Microsoft Epitech (@epitech.eu) ou votre compte Google personnel.
                  </p>
                )}
                {selectedRole === 'parent' && (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Connectez-vous avec votre compte Google. Si c'est votre premiere visite, contactez l'administration pour lier votre compte a celui de votre enfant.
                  </p>
                )}
              </div>
            </div>
          )}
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
