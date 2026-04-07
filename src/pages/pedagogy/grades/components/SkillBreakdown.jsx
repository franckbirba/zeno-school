import React from 'react';
import { Check, X } from 'lucide-react';

export default function SkillBreakdown({ skills }) {
  if (!skills || typeof skills !== 'object') return null;

  const entries = skills instanceof Map
    ? Array.from(skills.entries())
    : Object.entries(skills);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-gray-50 rounded-lg">
      {entries.map(([name, data]) => (
        <div key={name} className="flex items-center gap-2 text-sm">
          {data.validated ? (
            <Check size={14} className="text-emerald-500 shrink-0" />
          ) : (
            <X size={14} className="text-red-400 shrink-0" />
          )}
          <span className={data.validated ? 'text-gray-900' : 'text-gray-400'}>
            {name}
          </span>
          {data.points !== undefined && (
            <span className="text-gray-400 text-xs ml-auto">{data.points}pts</span>
          )}
        </div>
      ))}
    </div>
  );
}
