import React from 'react';
import {
  Home, Users, GraduationCap, BookOpen, ClipboardCheck,
  Calendar, Building2, Briefcase, DollarSign, Settings,
  ChevronDown, UserCircle, Heart, Package,
  Users2, Network, BarChart3, LogOut, UserCheck, CalendarClock,
  GanttChartSquare, Target, FileEdit, FileText, MessageSquare,
  Trophy, UserCog, Database, CheckCircle, Cpu, ClipboardList,
  Gavel, Scale, Layers, FolderOpen
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const MODULES = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    icon: Home,
  },
  {
    id: 'academic',
    label: 'Pédagogie',
    icon: GraduationCap,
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
    children: [
      { id: 'admissions', label: 'Pipeline Admissions', icon: UserCircle },
      { id: 'enrollments', label: 'Inscriptions', icon: ClipboardCheck },
      { id: 'interview-slots', label: 'Créneaux d\'entretien', icon: Calendar },
      { id: 'quiz-management', label: 'QCM & Tests', icon: ClipboardList },
      { id: 'templates', label: 'Templates Messages', icon: MessageSquare },
    ]
  },
  {
    id: 'crm-section',
    label: 'CRM & Documents',
    icon: FileText,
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
  },
  {
    id: 'reports',
    label: 'Rapports',
    icon: BarChart3,
  },
  {
    id: 'pedagogical-analytics',
    label: 'Analytics Pédago',
    icon: BarChart3,
  },
  {
    id: 'data-import',
    label: 'Import/Export',
    icon: Database,
  },
  {
    id: 'forms-manager',
    label: 'Formulaires',
    icon: FileText,
  },
  {
    id: 'settings',
    label: 'Paramètres',
    icon: Settings,
  },
];

export default function Sidebar({ isOpen, activeModule, setActiveModule, expandedSections, toggleSection }) {
  const { user, logout } = useAuthStore();

  return (
    <aside className={`fixed left-0 top-0 h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] z-40 transition-all duration-200 flex flex-col ${isOpen ? 'w-64' : 'w-20'}`}>
      {/* Logo */}
      <div className={`h-16 flex items-center ${isOpen ? 'px-5' : 'justify-center'}`}>
        {isOpen ? (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[var(--accent-primary)] flex items-center justify-center">
              <span className="text-[var(--text-on-accent)] font-bold text-lg">Z</span>
            </div>
            <div>
              <h1 className="font-semibold text-[var(--text-primary)]">Zeno</h1>
              <p className="text-xs text-[var(--text-muted)]">Epitech Africa</p>
            </div>
          </div>
        ) : (
          <div className="w-10 h-10 rounded bg-[var(--accent-primary)] flex items-center justify-center">
            <span className="text-[var(--text-on-accent)] font-bold text-lg">Z</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className={`flex-1 py-2 space-y-0.5 overflow-y-auto scrollbar-minimal ${isOpen ? 'px-3' : 'px-2'}`}>
        {MODULES.map(module => (
          <div key={module.id}>
            {module.children ? (
              <>
                <button
                  onClick={() => toggleSection(module.id)}
                  className={`w-full flex items-center rounded text-sm transition-colors duration-150 ${
                    isOpen ? 'gap-3 px-3 py-2.5' : 'justify-center p-3'
                  } ${
                    expandedSections.includes(module.id)
                      ? 'text-[var(--text-primary)] bg-[var(--bg-elevated)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                  title={!isOpen ? module.label : undefined}
                >
                  <module.icon size={20} strokeWidth={1.75} />
                  {isOpen && (
                    <>
                      <span className="flex-1 text-left font-medium">{module.label}</span>
                      <ChevronDown
                        size={16}
                        className={`text-[var(--text-muted)] transition-transform duration-150 ${expandedSections.includes(module.id) ? 'rotate-180' : ''}`}
                      />
                    </>
                  )}
                </button>

                {isOpen && expandedSections.includes(module.id) && (
                  <div className="mt-1 ml-4 pl-4 border-l border-[var(--border-default)] space-y-0.5">
                    {module.children.map(child => (
                      <button
                        key={child.id}
                        onClick={() => setActiveModule(child.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors duration-150 ${
                          activeModule === child.id
                            ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-medium'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <child.icon size={16} strokeWidth={activeModule === child.id ? 2 : 1.75} />
                        <span>{child.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => setActiveModule(module.id)}
                className={`w-full flex items-center rounded text-sm transition-colors duration-150 ${
                  isOpen ? 'gap-3 px-3 py-2.5' : 'justify-center p-3'
                } ${
                  activeModule === module.id
                    ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-medium'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={!isOpen ? module.label : undefined}
              >
                <module.icon size={20} strokeWidth={activeModule === module.id ? 2 : 1.75} />
                {isOpen && <span className="font-medium">{module.label}</span>}
              </button>
            )}
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="p-3 mt-auto">
        {user && (
          <div className={`flex items-center gap-3 p-3 rounded bg-[var(--bg-elevated)] ${isOpen ? '' : 'justify-center'}`}>
            <div className="w-9 h-9 rounded bg-[var(--accent-primary)] flex items-center justify-center text-[var(--text-on-accent)] font-medium text-sm">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            {isOpen && (
              <>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {user.roleInfo?.label}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-[var(--text-muted)] hover:text-[var(--accent-error)] hover:bg-[rgba(239,68,68,0.1)] rounded transition-colors"
                  title="Déconnexion"
                >
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
