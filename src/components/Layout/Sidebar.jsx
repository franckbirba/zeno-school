import React from 'react';
import {
  Home, Users, GraduationCap, BookOpen, ClipboardCheck,
  Calendar, Building2, Briefcase, DollarSign, Settings,
  ChevronDown, ChevronRight, UserCircle, Heart, Package,
  Users2, Network, BarChart3, LogOut, Zap, UserCheck, CalendarClock,
  GanttChartSquare, Target, FileEdit, Plug, FileText, MessageSquare, Mail,
  Trophy, UserCog, Database, CheckCircle, Cpu, ClipboardList
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const MODULES = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    icon: Home,
    color: 'indigo',
  },
  {
    id: 'academic',
    label: 'Pédagogie',
    icon: GraduationCap,
    color: 'blue',
    children: [
      { id: 'students', label: 'Étudiants', icon: Users },
      { id: 'promotions', label: 'Promotions', icon: Users2 },
      { id: 'modules', label: 'Modules & Cursus', icon: BookOpen },
      { id: 'projects', label: 'Projets Étudiants', icon: Target },
      { id: 'grades', label: 'Notation', icon: ClipboardCheck },
      { id: 'epitech-grading', label: 'Notation Epitech', icon: Cpu },
      { id: 'attendance', label: 'Assiduité', icon: Calendar },
      { id: 'pedagogical-team', label: 'Équipe Pédagogique', icon: UserCheck },
      { id: 'teachers', label: 'Enseignants / RH', icon: UserCog },
      { id: 'planning', label: 'Planning', icon: CalendarClock },
      { id: 'retro-planning', label: 'Rétro Planning', icon: GanttChartSquare },
      { id: 'team-dashboard', label: 'Dashboard Équipe', icon: Target },
      { id: 'template-editor', label: 'Templates Rétro Planning', icon: FileEdit },
    ]
  },
  {
    id: 'admissions-section',
    label: 'Admissions',
    icon: UserCircle,
    color: 'green',
    children: [
      { id: 'admissions', label: 'Pipeline Admissions', icon: UserCircle },
      { id: 'interview-slots', label: 'Créneaux d\'entretien', icon: Calendar },
      { id: 'quiz-management', label: 'QCM & Tests', icon: ClipboardList },
      { id: 'templates', label: 'Templates Messages', icon: MessageSquare },
    ]
  },
  {
    id: 'crm-section',
    label: 'CRM & Documents',
    icon: FileText,
    color: 'purple',
    children: [
      { id: 'crm', label: 'Contacts', icon: Users },
      { id: 'documents', label: 'Documents & Templates', icon: FileText },
      { id: 'template-builder', label: 'PDF Template Builder', icon: FileEdit },
      { id: 'document-validation', label: 'Validation Documents', icon: CheckCircle },
    ]
  },
  {
    id: 'campus',
    label: 'Vie Campus',
    icon: Building2,
    color: 'emerald',
    children: [
      { id: 'events', label: 'Événements', icon: Heart },
      { id: 'rooms', label: 'Salles', icon: Building2 },
      { id: 'inventory', label: 'Inventaire', icon: Package },
    ]
  },
  {
    id: 'career',
    label: 'Carrière',
    icon: Briefcase,
    color: 'violet',
    children: [
      { id: 'career-center', label: 'Career Center', icon: Briefcase },
      { id: 'alumni', label: 'Réseau Alumni', icon: Network },
      { id: 'achievements', label: 'Achievements & Badges', icon: Trophy },
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: DollarSign,
    color: 'amber',
  },
  {
    id: 'reports',
    label: 'Rapports',
    icon: BarChart3,
    color: 'slate',
  },
  {
    id: 'pedagogical-analytics',
    label: 'Analytics Pédago',
    icon: BarChart3,
    color: 'indigo',
  },
  {
    id: 'data-import',
    label: 'Import/Export',
    icon: Database,
    color: 'cyan',
  },
  {
    id: 'forms-manager',
    label: 'Formulaires',
    icon: FileText,
    color: 'purple',
  },
  {
    id: 'settings',
    label: 'Paramètres',
    icon: Settings,
    color: 'gray',
  },
];

export default function Sidebar({ isOpen, activeModule, setActiveModule, expandedSections, toggleSection }) {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
  };

  return (
    <aside className={`fixed left-0 top-0 h-full bg-gradient-to-b from-slate-900 to-slate-800 text-white z-40 transition-all duration-300 flex flex-col ${isOpen ? 'w-64' : 'w-20'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-slate-700/50">
        {isOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/25">
              <Zap size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">Epitech</h1>
              <p className="text-xs text-slate-400">Campus Manager</p>
            </div>
          </div>
        ) : (
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/25">
            <Zap size={24} className="text-white" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {MODULES.map(module => (
          <div key={module.id}>
            {module.children ? (
              <>
                <button
                  onClick={() => toggleSection(module.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                    expandedSections.includes(module.id)
                      ? 'bg-slate-700/50 text-white'
                      : 'text-slate-400 hover:bg-slate-700/30 hover:text-white'
                  }`}
                >
                  <module.icon size={20} />
                  {isOpen && (
                    <>
                      <span className="flex-1 text-left text-sm font-medium">{module.label}</span>
                      <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${expandedSections.includes(module.id) ? 'rotate-180' : ''}`}
                      />
                    </>
                  )}
                </button>

                {isOpen && expandedSections.includes(module.id) && (
                  <div className="mt-1 ml-3 space-y-0.5 border-l-2 border-slate-700/50 pl-3">
                    {module.children.map(child => (
                      <button
                        key={child.id}
                        onClick={() => setActiveModule(child.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                          activeModule === child.id
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                            : 'text-slate-400 hover:bg-slate-700/30 hover:text-white'
                        }`}
                      >
                        <child.icon size={16} />
                        <span>{child.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => setActiveModule(module.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  activeModule === module.id
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/25'
                    : 'text-slate-400 hover:bg-slate-700/30 hover:text-white'
                }`}
              >
                <module.icon size={20} />
                {isOpen && <span className="text-sm font-medium">{module.label}</span>}
              </button>
            )}
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-slate-700/50">
        {user && (
          <div className={`flex items-center gap-3 ${isOpen ? '' : 'justify-center'}`}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-semibold text-sm shadow-lg">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            {isOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {user.roleInfo?.label}
                </p>
              </div>
            )}
            {isOpen && (
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title="Déconnexion"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
