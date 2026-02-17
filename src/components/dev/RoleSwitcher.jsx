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
import { Users, ChevronDown, RotateCcw } from 'lucide-react';

const DEV_ROLES = [
  { id: 'admin', label: 'Admin / Staff', icon: '👨‍💼', color: 'bg-blue-500', description: 'Accès complet staff' },
  { id: 'director', label: 'Directeur', icon: '🎓', color: 'bg-amber-500', description: 'Vue directeur' },
  { id: 'daf', label: 'Finance (DAF)', icon: '💰', color: 'bg-emerald-500', description: 'Vue finance' },
  { id: 'pedagogical_manager', label: 'Manager Pédago', icon: '📚', color: 'bg-indigo-500', description: 'Vue pédagogie' },
  { id: 'staff', label: 'Staff Général', icon: '👔', color: 'bg-gray-500', description: 'Staff de base' },
  { id: 'student', label: 'Étudiant', icon: '👨‍🎓', color: 'bg-purple-500', description: 'Student Portal' },
  { id: 'parent', label: 'Parent', icon: '👪', color: 'bg-green-500', description: 'Parent Portal' },
  { id: 'candidate', label: 'Candidat', icon: '🎯', color: 'bg-violet-500', description: 'Candidate Portal' },
];

export default function RoleSwitcher() {
  const { user, setDevRole, clearDevRole } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentRole = user?.role || 'admin';
  const currentRoleInfo = DEV_ROLES.find(r => r.id === currentRole);
  const isDevMode = user?.__devMode || false;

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

  const handleRoleChange = (roleId) => {
    setDevRole(roleId);
    setIsOpen(false);
    // Force page reload to ensure proper navigation
    window.location.href = '/';
  };

  const handleReset = () => {
    clearDevRole();
    setIsOpen(false);
    window.location.href = '/';
  };

  return (
    <div className="fixed top-4 right-4 z-[9999]" ref={dropdownRef}>
      {/* Dev Mode Badge + Trigger */}
      <div className="flex items-center gap-2">
        {/* DEV MODE indicator */}
        <div className="px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded shadow-lg flex items-center gap-1">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
          DEV MODE
        </div>

        {/* Role Switcher Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg
            text-white text-sm font-medium
            transition-all hover:scale-105 active:scale-95
            ${currentRoleInfo?.color || 'bg-gray-500'}
            ${isOpen ? 'ring-2 ring-white' : ''}
          `}
        >
          <span className="text-base">{currentRoleInfo?.icon || '👤'}</span>
          <span>{currentRoleInfo?.label || currentRole}</span>
          <ChevronDown
            size={14}
            className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white">
            <div className="flex items-center gap-2 mb-1">
              <Users size={16} />
              <span className="font-semibold text-sm">Switch Role (Dev Only)</span>
            </div>
            <p className="text-xs opacity-90">Test tous les portails rapidement</p>
          </div>

          {/* Roles List */}
          <div className="max-h-96 overflow-y-auto">
            {DEV_ROLES.map((role) => {
              const isCurrent = role.id === currentRole;
              return (
                <button
                  key={role.id}
                  onClick={() => handleRoleChange(role.id)}
                  disabled={isCurrent}
                  className={`
                    w-full px-4 py-3 text-left transition-colors
                    border-b border-gray-100 last:border-b-0
                    ${isCurrent
                      ? 'bg-gray-50 cursor-default'
                      : 'hover:bg-blue-50 cursor-pointer active:bg-blue-100'
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">{role.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-medium text-sm ${isCurrent ? 'text-blue-600' : 'text-gray-900'}`}>
                          {role.label}
                        </span>
                        {isCurrent && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                            Actuel
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{role.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Reset Button */}
          {isDevMode && (
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
              <button
                onClick={handleReset}
                className="
                  w-full px-3 py-2 bg-white border border-gray-300 rounded
                  text-sm font-medium text-gray-700
                  hover:bg-gray-50 hover:border-gray-400
                  transition-colors
                  flex items-center justify-center gap-2
                "
              >
                <RotateCcw size={14} />
                Réinitialiser (rôle d'origine)
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="px-4 py-2 bg-orange-50 border-t border-orange-100">
            <p className="text-xs text-orange-700 text-center">
              ⚠️ Visible uniquement en DEV
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
