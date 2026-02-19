import React from 'react';
import { Badge } from '../ui';
import { parseFieldMeta } from '../../utils/importFieldMeta';

/**
 * ImportFieldInfo — renders a field description with visual type indicators.
 *
 * - Enum fields: description + list of allowed values as badges
 * - Array fields: description + "Plusieurs valeurs" indicator
 * - Chips fields: description + free-text warning about duplicates
 * - Boolean fields: description + oui/non pills
 * - Text/date: description only
 */
export default function ImportFieldInfo({ field }) {
  const meta = parseFieldMeta(field);

  return (
    <div>
      <span className="text-sm text-[var(--text-primary)]">{meta.description}</span>

      {meta.type === 'enum' && meta.options.length > 0 && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wide mr-0.5">
            1 valeur parmi
          </span>
          {meta.options.map(opt => (
            <span
              key={opt}
              className="inline-flex items-center text-[11px] font-mono px-1.5 py-0.5 rounded bg-violet-50 text-violet-700"
            >
              {opt}
            </span>
          ))}
        </div>
      )}

      {meta.type === 'array' && (
        <div className="mt-1.5">
          <Badge variant="info" size="sm">
            Plusieurs valeurs separees par {meta.separator === '|' ? 'pipe (|)' : 'virgule'}
          </Badge>
        </div>
      )}

      {meta.type === 'chips' && (
        <div className="mt-1.5">
          <Badge variant="warning" size="sm">
            Texte libre — attention aux doublons
          </Badge>
        </div>
      )}

      {meta.type === 'boolean' && (
        <div className="mt-1.5 flex items-center gap-1">
          <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wide mr-0.5">
            Valeur
          </span>
          <span className="inline-flex items-center text-[11px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
            oui
          </span>
          <span className="text-xs text-[var(--text-muted)]">ou</span>
          <span className="inline-flex items-center text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-tertiary)]">
            non
          </span>
        </div>
      )}

      {meta.format && (
        <div className="mt-1">
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Format : {meta.format}
          </span>
        </div>
      )}
    </div>
  );
}
