import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Flex, Badge } from '../ui';
import * as Icons from 'lucide-react';
import ImportFieldInfo from './ImportFieldInfo';

/**
 * DatasetEmptyState - Rich onboarding empty state for Dataset pages
 *
 * Shown when a dataset has zero data (not loading, not filtered).
 * Guides the user to create their first entry via manual add or CSV import,
 * and documents the expected fields.
 */
export default function DatasetEmptyState({ config }) {
  const navigate = useNavigate();

  const Icon = config.icon ? Icons[config.icon] : Icons.Database;
  const label = config.label?.toLowerCase() || 'element';

  // Extract add and import actions from config
  const addAction = config.actions?.header?.find(a => a.id === 'add');
  const importAction = config.actions?.header?.find(a => a.id === 'import');

  // Get field documentation from importConfig or columns
  const fields = config.importConfig?.fields || [];
  const columns = config.columns || [];

  // Use import fields if available (richer info), otherwise fall back to columns
  const useImportFields = fields.length > 0;
  const docFields = useImportFields
    ? fields.map(f => ({
      name: f.csvKey,
      field: f,
      required: f.required,
      example: f.example,
    }))
    : columns.filter(c => c.key !== 'actions').map(c => ({
      name: c.label,
      field: { label: c.label },
      required: false,
      example: '',
    }));

  return (
    <div className="flex-1 flex flex-col py-8 px-4">
      {/* Centered header: icon, title, buttons */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[var(--bg-elevated)] mb-4">
          <Icon size={28} strokeWidth={1.5} className="text-[var(--text-muted)]" />
        </div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
          Aucun {label}
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          Commencez par ajouter votre premier {label}
          {importAction ? ' ou importez vos donnees depuis un fichier CSV.' : '.'}
        </p>

        {(addAction || importAction) && (
          <Flex justify="center" gap={3}>
            {addAction && (
              <Button
                icon={Icons.Plus}
                variant="primary"
                onClick={() => addAction.navigateTo && navigate(addAction.navigateTo)}
              >
                {addAction.label || `Ajouter un ${label}`}
              </Button>
            )}
            {importAction && (
              <Button
                icon={Icons.Upload}
                variant="secondary"
                onClick={() => importAction.navigateTo && navigate(importAction.navigateTo)}
              >
                {importAction.label || 'Importer CSV'}
              </Button>
            )}
          </Flex>
        )}
      </div>

      {/* Full-width field documentation */}
      {docFields.length > 0 && (
        <div className="border border-[var(--border-default)] rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-default)]">
            <h3 className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
              {fields.length > 0 ? 'Champs attendus pour l\'import' : 'Colonnes disponibles'}
            </h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-left">
                <th className="px-4 py-2 text-xs font-medium text-[var(--text-muted)]">
                  {useImportFields ? 'En-tete CSV' : 'Colonne'}
                </th>
                <th className="px-4 py-2 text-xs font-medium text-[var(--text-muted)]">Description</th>
                {useImportFields && (
                  <th className="px-4 py-2 text-xs font-medium text-[var(--text-muted)]">Exemple</th>
                )}
              </tr>
            </thead>
            <tbody>
              {docFields.map((df, i) => (
                <tr key={i} className="border-b border-[var(--border-default)] last:border-b-0">
                  <td className="px-4 py-2 align-top">
                    <span className="font-mono text-xs text-[var(--text-primary)]">{df.name}</span>
                    {df.required && (
                      <Badge variant="error" size="sm" className="ml-2">requis</Badge>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <ImportFieldInfo field={df.field} />
                  </td>
                  {useImportFields && (
                    <td className="px-4 py-2 text-xs text-[var(--text-secondary)] italic align-top">{df.example}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
