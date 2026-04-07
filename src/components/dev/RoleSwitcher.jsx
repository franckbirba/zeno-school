/**
 * RoleSwitcher - DEV ONLY
 *
 * Permet de switcher entre différents rôles pour tester tous les portails
 * sans avoir à se déconnecter/reconnecter avec différents comptes.
 *
 * UNIQUEMENT VISIBLE EN MODE DÉVELOPPEMENT
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useApiStore } from '../../store/apiStore';
import { ChevronDown, RotateCcw, FlaskConical } from 'lucide-react';

// Map from well-known team slugs to a specific role ID
const TEAM_SLUG_TO_ROLE = {
  pedagogy: 'pedagogy',
  admission: 'admissions',
  finance: 'daf',
};

// Portal redirect paths by role
const ROLE_REDIRECT = {
  student:   '/app/student',
  parent:    '/app/parent-portal',
  candidate: '/app/candidate',
  partner:   '/app/partner-portal',
  alumni:    '/app/alumni-portal',
};

// Static system roles (not team-based)
const SYSTEM_ROLES = [
  { devId: 'admin',    role: 'admin',    teams: null, label: 'Admin / Staff',  description: 'Accès complet staff',  color: '#8B5CF6' },
  { devId: 'director', role: 'director', teams: null, label: 'Directeur',      description: 'Vue directeur',        color: '#38BDF8' },
  { devId: 'staff',    role: 'staff',    teams: [],   label: 'Staff Général',  description: 'Staff sans équipe',    color: '#737373' },
];

// Static portal roles
const PORTAL_ROLES = [
  { devId: 'student',   role: 'student',   teams: [], label: 'Étudiant',  description: 'Student Portal',    color: '#10B981' },
  { devId: 'parent',    role: 'parent',    teams: [], label: 'Parent',    description: 'Parent Portal',     color: '#F59E0B' },
  { devId: 'candidate', role: 'candidate', teams: [], label: 'Candidat',  description: 'Candidate Portal',  color: '#EF4444' },
  { devId: 'partner',   role: 'partner',   teams: [], label: 'Partenaire', description: 'Partner Portal',  color: '#6366F1' },
  { devId: 'alumni',    role: 'alumni',    teams: [], label: 'Alumni',     description: 'Alumni Portal',   color: '#0891B2' },
];

// Derive a hex color from a team's Tailwind text color class
const TEAM_COLOR_HEX = {
  'text-blue-600':   '#2563EB',
  'text-purple-600': '#9333EA',
  'text-green-600':  '#16A34A',
  'text-orange-600': '#EA580C',
  'text-red-600':    '#DC2626',
  'text-indigo-600': '#4F46E5',
  'text-teal-600':   '#0D9488',
  'text-pink-600':   '#DB2777',
  'text-yellow-600': '#CA8A04',
};

const getTeamColor = (team) => TEAM_COLOR_HEX[team.color] || '#737373';

// Small colored dot indicator
function ColorDot({ color, size = 8 }) {
  return (
    <span
      style={{ width: size, height: size, backgroundColor: color, flexShrink: 0 }}
      className="rounded-full inline-block"
    />
  );
}

export default function RoleSwitcher() {
  const { user, setDevRole, clearDevRole } = useAuthStore();
  const allTeams = useApiStore(s => s.teams);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isDevMode = user?.__devMode || false;

  // Build dynamic team-based roles from allTeams
  const teamRoles = allTeams.map(team => ({
    devId: `team:${team.slug}`,
    role: TEAM_SLUG_TO_ROLE[team.slug] || 'staff',
    teams: [team.slug],
    label: team.label,
    description: team.description || `Vue ${team.label}`,
    color: getTeamColor(team),
  }));

  // Detect which entry is currently active
  const isCurrentEntry = (entry) => {
    if (!user) return false;
    if (entry.role !== user.role) return false;
    if (entry.teams === null) return true;
    if (entry.teams.length === 0 && (!user.teams || user.teams.length === 0)) return true;
    if (entry.teams.length === 1 && user.teams?.length === 1) {
      return entry.teams[0] === user.teams[0];
    }
    return false;
  };

  const currentEntry =
    [...SYSTEM_ROLES, ...teamRoles, ...PORTAL_ROLES].find(isCurrentEntry) ||
    SYSTEM_ROLES[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleRoleChange = (entry) => {
    const teamSlugs = entry.teams === null
      ? allTeams.map(t => t.slug)
      : (entry.teams || []);

    const rights = entry.teams === null
      ? ['crm', 'projects', 'import_export', 'documents', 'reports']
      : [...new Set(
          allTeams
            .filter(t => teamSlugs.includes(t.slug))
            .flatMap(t => t.rights || [])
        )];

    setDevRole(entry.role, teamSlugs, rights);
    setIsOpen(false);
    window.location.href = ROLE_REDIRECT[entry.role] || '/app';
  };

  const handleReset = () => {
    clearDevRole();
    setIsOpen(false);
    window.location.href = '/app';
  };

  const renderSection = (title, entries) => (
    <div>
      {/* Section label — matches sidebar style */}
      <div className="px-3 pt-3 pb-1">
        <span
          className="text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: 'var(--text-muted)' }}
        >
          {title}
        </span>
      </div>

      {entries.map((entry) => {
        const isCurrent = isCurrentEntry(entry);
        return (
          <button
            key={entry.devId}
            onClick={() => handleRoleChange(entry)}
            disabled={isCurrent}
            className="w-full px-3 py-2 text-left transition-colors duration-75 flex items-center gap-2.5 group"
            style={{
              backgroundColor: isCurrent ? 'var(--bg-elevated)' : undefined,
              cursor: isCurrent ? 'default' : 'pointer',
            }}
            onMouseEnter={e => { if (!isCurrent) e.currentTarget.style.backgroundColor = 'var(--bg-surface)'; }}
            onMouseLeave={e => { if (!isCurrent) e.currentTarget.style.backgroundColor = ''; }}
          >
            <ColorDot color={entry.color} size={7} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="text-xs font-medium truncate"
                  style={{ color: isCurrent ? 'var(--accent-primary)' : 'var(--text-primary)' }}
                >
                  {entry.label}
                </span>
                {isCurrent && (
                  <span
                    className="text-[9px] font-semibold uppercase tracking-wide px-1 py-px rounded-sm flex-shrink-0"
                    style={{ color: 'var(--accent-primary)', backgroundColor: 'rgba(139,92,246,0.1)' }}
                  >
                    Actuel
                  </span>
                )}
              </div>
              <span
                className="text-[10px] truncate block leading-tight"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {entry.description}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="fixed top-3 right-3 z-[9999]" ref={dropdownRef}>
      {/* Trigger: DEV chip + role selector */}
      <div className="flex items-center gap-1.5">

        {/* DEV badge — small, unobtrusive warning */}
        <div
          className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-sm"
          style={{
            backgroundColor: 'rgba(245,158,11,0.12)',
            color: 'var(--accent-warning)',
            border: '1px solid rgba(245,158,11,0.25)',
          }}
        >
          <FlaskConical size={10} strokeWidth={2} />
          DEV
        </div>

        {/* Role picker button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-2.5 py-1 text-xs font-medium rounded-sm transition-colors"
          style={{
            backgroundColor: isOpen ? 'var(--bg-elevated)' : 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            color: 'var(--text-primary)',
            boxShadow: isOpen ? 'none' : '0 1px 2px rgba(0,0,0,0.04)',
          }}
        >
          <ColorDot color={currentEntry?.color || '#737373'} size={7} />
          <span className="max-w-[100px] truncate">{currentEntry?.label || user?.role}</span>
          <ChevronDown
            size={11}
            strokeWidth={2}
            style={{
              color: 'var(--text-tertiary)',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 120ms',
            }}
          />
        </button>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="absolute top-full right-0 mt-1 w-60 overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-base)',
            border: '1px solid var(--border-default)',
            borderRadius: '4px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)',
          }}
        >
          {/* Header */}
          <div
            className="px-3 py-2 flex items-center gap-2"
            style={{
              borderBottom: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <FlaskConical size={11} strokeWidth={2} style={{ color: 'var(--text-muted)' }} />
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Switch Role
            </span>
            <span
              className="text-[9px] ml-auto px-1 py-px rounded-sm"
              style={{
                color: 'var(--accent-warning)',
                backgroundColor: 'rgba(245,158,11,0.1)',
              }}
            >
              DEV ONLY
            </span>
          </div>

          {/* Sections */}
          <div
            className="overflow-y-auto"
            style={{ maxHeight: '440px' }}
          >
            {renderSection('Système', SYSTEM_ROLES)}

            {teamRoles.length > 0 && (
              <>
                <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '4px 0' }} />
                {renderSection('Équipes', teamRoles)}
              </>
            )}

            <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '4px 0' }} />
            {renderSection('Portails', PORTAL_ROLES)}
          </div>

          {/* Reset + footer */}
          <div
            style={{ borderTop: '1px solid var(--border-default)' }}
            className="px-3 py-2 flex items-center justify-between"
          >
            {isDevMode ? (
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 text-xs transition-colors"
                style={{ color: 'var(--accent-error)' }}
                onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                <RotateCcw size={10} strokeWidth={2} />
                Réinitialiser
              </button>
            ) : (
              <span />
            )}
            <span
              className="text-[9px] uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              dev mode
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
