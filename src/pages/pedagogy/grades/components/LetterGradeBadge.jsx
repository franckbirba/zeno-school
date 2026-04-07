import React from 'react';

const GRADE_COLORS = {
  A: 'bg-emerald-100 text-emerald-800',
  B: 'bg-blue-100 text-blue-800',
  C: 'bg-amber-100 text-amber-800',
  D: 'bg-orange-100 text-orange-800',
  Echec: 'bg-red-100 text-red-800',
};

export default function LetterGradeBadge({ grade, ghost, size = 'md' }) {
  const colorClass = GRADE_COLORS[grade] || 'bg-gray-100 text-gray-600';
  const sizeClass = size === 'sm' ? 'text-xs px-1.5 py-0.5' : 'text-sm px-2 py-1';

  return (
    <span className={`inline-flex items-center gap-1 font-semibold rounded-md ${colorClass} ${sizeClass}`}>
      {ghost && <span title="Ghost">👻</span>}
      {grade || '—'}
    </span>
  );
}
