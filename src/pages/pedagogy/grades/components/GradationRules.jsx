import React from 'react';
import LetterGradeBadge from './LetterGradeBadge';

function describeRequirements(req) {
  if (!req) return null;
  const parts = [];

  if (req.numberOfSkills?.min) {
    parts.push(`valider ${req.numberOfSkills.min} compétences`);
  }

  if (req.numberOfSkillsWithTags?.length) {
    const tagParts = req.numberOfSkillsWithTags
      .map(t => `${t.min}× ${t.tag}`)
      .join(', ');
    parts.push(`dont au moins ${tagParts}`);
  }

  if (req.atLeastOneOf?.length) {
    const subDescs = req.atLeastOneOf
      .map(sub => describeRequirements(sub))
      .filter(Boolean);
    if (subDescs.length) parts.push(`au moins une condition parmi : ${subDescs.join(' ; ')}`);
  }

  return parts.length ? parts.join(' ') : null;
}

export default function GradationRules({ gradation, flags }) {
  const grades = ['A', 'B', 'C', 'D'];

  return (
    <div className="space-y-3">
      {grades.map(letter => {
        const desc = describeRequirements(gradation?.[letter]);
        if (!desc) return null;
        return (
          <div key={letter} className="flex items-start gap-3">
            <LetterGradeBadge grade={letter} />
            <span className="text-sm text-gray-700">{desc}</span>
          </div>
        );
      })}

      {flags?.ghost?.skillsFailed?.length > 0 && (
        <div className="flex items-start gap-3 pt-2 border-t">
          <span className="text-sm font-medium text-red-600">Ghost</span>
          <span className="text-sm text-gray-600">
            si {flags.ghost.skillsFailed.map(s => `"${s}"`).join(' ou ')} non validé
          </span>
        </div>
      )}
    </div>
  );
}
