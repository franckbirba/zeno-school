import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PORTAL_CONFIG, getPortalFromHostname, getPortalUrl } from '../../config/portal';
import { ZenoLogo } from '../../components/ui';
import {
  GraduationCap, Users, Award, Handshake, UserPlus, Shield,
  ArrowRight, BookOpen, Calendar, BarChart3, MessageSquare,
  Briefcase, FileText, Clock, Star, Settings, PieChart, UserCheck, Layout
} from 'lucide-react';

const PORTAL_ICONS = {
  GraduationCap, Users, Award, Handshake, UserPlus, Shield,
};

const PORTAL_COLORS = {
  blue:   { gradient: 'from-blue-600 to-blue-700', light: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  green:  { gradient: 'from-green-600 to-green-700', light: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
  purple: { gradient: 'from-purple-600 to-purple-700', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  amber:  { gradient: 'from-amber-600 to-amber-700', light: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  violet: { gradient: 'from-violet-600 to-violet-700', light: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-200' },
  indigo: { gradient: 'from-indigo-600 to-indigo-700', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
};

// Features per portal
const PORTAL_FEATURES = {
  student: [
    { icon: BookOpen, title: 'Cours & Modules', desc: 'Accedez a vos supports de cours et suivez votre progression.' },
    { icon: BarChart3, title: 'Notes & Evaluations', desc: 'Consultez vos notes et resultats en temps reel.' },
    { icon: Calendar, title: 'Emploi du temps', desc: 'Visualisez votre planning de cours et evenements.' },
    { icon: MessageSquare, title: 'Messagerie', desc: 'Communiquez avec vos professeurs et camarades.' },
  ],
  parent: [
    { icon: BarChart3, title: 'Suivi academique', desc: 'Suivez les notes et la progression de votre enfant.' },
    { icon: Clock, title: 'Assiduite', desc: 'Consultez les presences et absences en temps reel.' },
    { icon: FileText, title: 'Documents', desc: 'Accedez aux bulletins et documents administratifs.' },
    { icon: MessageSquare, title: 'Communication', desc: 'Echangez avec l\'equipe pedagogique.' },
  ],
  alumni: [
    { icon: Users, title: 'Reseau Alumni', desc: 'Connectez-vous avec les anciens eleves du campus.' },
    { icon: Briefcase, title: 'Opportunites', desc: 'Decouvrez les offres d\'emploi et de mentorat.' },
    { icon: Star, title: 'Experiences', desc: 'Partagez votre parcours et inspirez les etudiants.' },
    { icon: Calendar, title: 'Evenements', desc: 'Participez aux evenements du reseau Alumni.' },
  ],
  partner: [
    { icon: Briefcase, title: 'Offres d\'emploi', desc: 'Publiez des offres et trouvez les meilleurs talents.' },
    { icon: Calendar, title: 'Evenements', desc: 'Organisez des evenements sur le campus.' },
    { icon: Users, title: 'Rencontres', desc: 'Planifiez des rendez-vous avec l\'equipe Epitech.' },
    { icon: Star, title: 'Collaboration', desc: 'Developpez votre partenariat avec Epitech Africa.' },
  ],
  candidate: [
    { icon: FileText, title: 'Dossier de candidature', desc: 'Completez et suivez votre dossier en ligne.' },
    { icon: Calendar, title: 'Entretiens', desc: 'Planifiez vos entretiens d\'admission.' },
    { icon: BarChart3, title: 'Progression', desc: 'Suivez l\'avancement de votre candidature.' },
    { icon: MessageSquare, title: 'Support', desc: 'Posez vos questions a l\'equipe admissions.' },
  ],
  staff: [
    { icon: Layout, title: 'Dashboards', desc: 'Tableaux de bord par equipe : pedagogie, admissions, campus, carriere.' },
    { icon: UserCheck, title: 'Gestion des etudiants', desc: 'Promotions, notes, assiduite, suivi pedagogique complet.' },
    { icon: PieChart, title: 'Analytics & Reporting', desc: 'Indicateurs de performance, exports et rapports personnalises.' },
    { icon: Settings, title: 'Administration', desc: 'Parametres, equipes, roles, integrations et configuration.' },
  ],
};

// Hero titles per portal
const PORTAL_HERO_TITLES = {
  student:   'Votre campus numerique',
  parent:    'Suivez la reussite de votre enfant',
  alumni:    'Le reseau qui vous accompagne',
  partner:   'Collaborez avec Epitech Africa',
  candidate: 'Votre aventure commence ici',
  staff:     'Plateforme de gestion Epitech Africa',
};

/**
 * Portal-specific landing page.
 * Shown on portal subdomains when the user is not authenticated.
 * Each portal gets a branded landing with relevant features.
 */
export default function PortalLanding({ portal: portalProp }) {
  const navigate = useNavigate();
  const portal = portalProp || getPortalFromHostname();
  const config = PORTAL_CONFIG[portal] || PORTAL_CONFIG.staff;
  const colors = PORTAL_COLORS[config.color] || PORTAL_COLORS.indigo;
  const Icon = PORTAL_ICONS[config.icon] || Shield;
  const features = PORTAL_FEATURES[portal] || [];

  return (
    <div className="min-h-screen bg-white">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden">
              <ZenoLogo size={40} />
            </div>
            <div>
              <span className="font-black font-display text-lg text-gray-900">Zeno Academy</span>
              <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${colors.light} ${colors.text}`}>
                {config.shortLabel}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {portal === 'candidate' && (
              <button
                onClick={() => navigate('/signup')}
                className={`px-5 py-2.5 rounded-full text-sm font-bold border ${colors.border} ${colors.text} hover:${colors.light} transition-colors`}
              >
                S'inscrire
              </button>
            )}
            <button
              onClick={() => navigate('/login')}
              className={`px-5 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r ${colors.gradient} shadow-lg hover:shadow-xl transition-all`}
            >
              Se connecter
            </button>
          </div>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-[0.03]`} />
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary-300/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-20 w-64 h-64 bg-primary-500/5 blur-[80px] rounded-full" />

        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-32">
          <div className="max-w-2xl">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${colors.light} ${colors.text} text-sm font-semibold mb-6`}>
              <Icon size={16} />
              {config.label}
            </div>

            <h1 className="text-4xl md:text-6xl font-black font-display text-gray-900 leading-tight mb-6">
              {PORTAL_HERO_TITLES[portal] || config.label}
            </h1>

            <p className="text-lg md:text-xl text-gray-500 leading-relaxed mb-10 max-w-xl">
              {config.description}
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/login')}
                className={`px-8 py-4 rounded-full text-white font-bold bg-gradient-to-r ${colors.gradient} shadow-xl hover:shadow-2xl transition-all text-lg flex items-center gap-2`}
              >
                Acceder a mon espace
                <ArrowRight size={20} />
              </button>
              {portal === 'candidate' && (
                <button
                  onClick={() => navigate('/signup')}
                  className="px-8 py-4 rounded-full font-bold border-2 border-gray-200 text-gray-700 hover:border-gray-300 transition-all text-lg"
                >
                  Creer un compte
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features Grid ─── */}
      {features.length > 0 && (
        <section className="py-20 bg-gray-50/50">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-3xl font-black font-display text-gray-900 mb-4 text-center">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-gray-500 text-center mb-12 max-w-lg mx-auto">
              Votre espace personnalise pour une experience Epitech optimale.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, i) => {
                const FeatureIcon = feature.icon;
                return (
                  <div key={i} className="p-6 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all group">
                    <div className={`w-12 h-12 rounded-xl ${colors.light} ${colors.text} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <FeatureIcon size={24} />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── Other portals ─── */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-gray-400 mb-6">Vous n'etes pas {config.shortLabel.toLowerCase()} ?</p>
          <div className="flex flex-wrap justify-center gap-3">
            {Object.entries(PORTAL_CONFIG)
              .filter(([key]) => key !== portal && key !== 'staff')
              .map(([key, cfg]) => {
                const PortalIcon = PORTAL_ICONS[cfg.icon];
                const pColors = PORTAL_COLORS[cfg.color];
                return (
                  <a
                    key={key}
                    href={getPortalUrl(key, '/')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:${pColors.text} hover:${pColors.border} transition-colors`}
                  >
                    <PortalIcon size={16} />
                    {cfg.shortLabel}
                  </a>
                );
              })}
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="py-8 border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400 space-y-4 md:space-y-0">
          <p>&copy; 2026 Zeno Academy — Epitech Africa</p>
          <div className="flex items-center space-x-6">
            <a className="hover:text-gray-600 transition-colors" href="#">Politique de confidentialite</a>
            <a className="hover:text-gray-600 transition-colors" href="#">Conditions d'utilisation</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
