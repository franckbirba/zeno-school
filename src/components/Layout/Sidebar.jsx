import React from 'react';
import {
  Home, Users, GraduationCap, BookOpen, ClipboardCheck,
  Calendar, Building2, Briefcase, DollarSign, Settings,
  ChevronDown, ChevronRight, UserCircle, Heart, Package,
  Users2, Network, BarChart3, LogOut, Zap, UserCheck, CalendarClock,
  GanttChartSquare, Target, FileEdit, Plug, FileText, MessageSquare, Mail,
  Trophy, UserCog, Database, CheckCircle, Cpu, ClipboardList,
  Gavel, Scale, Layers, FolderOpen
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
      { id: 'tig-management', label: 'Gestion TIG', icon: ClipboardCheck },
      { id: 'class-councils', label: 'Conseils de Classe', icon: Scale },
      { id: 'disciplinary-councils', label: 'Conseils de Discipline', icon: Gavel },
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
      { id: 'file-explorer', label: 'Explorateur Fichiers', icon: FolderOpen },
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
      { id: 'buildings', label: 'Bâtiments', icon: Layers },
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
    <aside className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 text-gray-900 z-40 transition-all duration-200 flex flex-col ${isOpen ? 'w-60' : 'w-16'}`}>
      {/* Logo */}
      <div className="h-14 flex items-center justify-center border-b border-gray-200">
        {isOpen ? (
          <div className="flex items-center gap-2 px-3">
            <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center">
              <Zap size={17} className="text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-sm">Epitech</h1>
              <p className="text-xs text-gray-600">Campus Manager</p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center">
            <Zap size={17} className="text-white" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        {MODULES.map(module => (
          <div key={module.id}>
            {module.children ? (
              <>
                <button
                  onClick={() => toggleSection(module.id)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors duration-150 ${
                    expandedSections.includes(module.id)
                      ? 'bg-gray-100 text-gray-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <module.icon size={17} strokeWidth={1.5} />
                  {isOpen && (
                    <>
                      <span className="flex-1 text-left font-medium">{module.label}</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-150 ${expandedSections.includes(module.id) ? 'rotate-180' : ''}`}
                      />
                    </>
                  )}
                </button>

                {isOpen && expandedSections.includes(module.id) && (
                  <div className="mt-0.5 ml-2 space-y-0.5 border-l border-gray-200 pl-2">
                    {module.children.map(child => (
                      <button
                        key={child.id}
                        onClick={() => setActiveModule(child.id)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors duration-150 ${
                          activeModule === child.id
                            ? 'bg-primary-600 text-white font-medium'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <child.icon size={16} strokeWidth={activeModule === child.id ? 2 : 1.5} />
                        <span>{child.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => setActiveModule(module.id)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors duration-150 ${
                  activeModule === module.id
                    ? 'bg-primary-600 text-white font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <module.icon size={17} strokeWidth={activeModule === module.id ? 2 : 1.5} />
                {isOpen && <span className="font-medium">{module.label}</span>}
              </button>
            )}
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="p-2 border-t border-gray-200">
        {user && (
          <div className={`flex items-center gap-2 p-1.5 rounded-md hover:bg-gray-50 transition-colors ${isOpen ? '' : 'justify-center'}`}>
            <div className="w-8 h-8 rounded-md bg-primary-600 flex items-center justify-center text-white font-semibold text-xs">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            {isOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-gray-600 truncate">
                  {user.roleInfo?.label}
                </p>
              </div>
            )}
            {isOpen && (
              <button
                onClick={handleLogout}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="Déconnexion"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
