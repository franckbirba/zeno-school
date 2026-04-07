import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Flex, Badge, Stack, Title, Muted } from '../ui';
import * as Icons from 'lucide-react';
import { parseFieldMeta } from '../../utils/importFieldMeta';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

/**
 * DatasetEmptyState - Onboarding empty state for Dataset pages
 *
 * Shows a clean empty state with action buttons, plus a visual CSV preview
 * styled as a macOS Excel/Numbers window — so users instantly understand
 * what their import file should look like.
 *
 * Includes a guided tour (driver.js) to walk new users through the import process.
 */
export default function DatasetEmptyState({ config }) {
  const navigate = useNavigate();

  const Icon = config.icon ? Icons[config.icon] : Icons.Database;
  const label = config.label?.toLowerCase() || 'element';
  const entityName = config.label || 'Element';

  const addAction = config.actions?.header?.find(a => a.id === 'add');
  const importAction = config.actions?.header?.find(a => a.id === 'import');

  const fields = config.importConfig?.fields || [];
  const requiredCount = fields.filter(f => f.required).length;

  // Build CSV filename from entity name
  const csvFilename = `${(config.label || 'data').toLowerCase().replace(/\s+/g, '_')}.csv`;

  // Start guided tour
  const startTour = useCallback(() => {
    const steps = [
      {
        element: '#empty-state-header',
        popover: {
          title: `Bienvenue dans ${entityName}`,
          description: 'Cette page est vide pour l\'instant. Vous pouvez ajouter des donnees manuellement ou importer un fichier CSV pour remplir la base rapidement.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '#csv-window',
        popover: {
          title: 'Votre fichier CSV',
          description: `Voici a quoi doit ressembler votre fichier. Ouvrez Excel ou Google Sheets, creez un tableau avec ces colonnes, puis exportez en CSV.`,
          side: 'top',
          align: 'center',
        },
      },
      {
        element: '#csv-header-row',
        popover: {
          title: 'Les colonnes de votre fichier',
          description: `La ligne 1 de votre CSV doit contenir exactement ces noms de colonnes. Le point vert indique les ${requiredCount} colonnes obligatoires — les autres sont facultatives.`,
          side: 'bottom',
          align: 'start',
        },
      },
      ...(fields.some(f => { const m = parseFieldMeta(f); return m.type === 'enum' && m.options.length > 0; }) ? [{
        element: '.csv-enum-values',
        popover: {
          title: 'Valeurs autorisees',
          description: 'Quand vous voyez des badges violets sous une colonne, ce sont les seules valeurs acceptees. Votre CSV doit utiliser exactement ces mots (ex: "teacher", "active"). Toute autre valeur sera refusee a l\'import.',
          side: 'bottom',
          align: 'start',
        },
      }] : []),
      ...(importAction ? [{
        element: '#import-btn',
        popover: {
          title: 'Importez votre fichier',
          description: 'Une fois votre CSV pret, cliquez ici pour l\'importer. Vous pourrez verifier les donnees avant de valider.',
          side: 'bottom',
          align: 'center',
        },
      }] : []),
    ];

    const driverObj = driver({
      showProgress: true,
      steps,
      nextBtnText: 'Suivant',
      prevBtnText: 'Retour',
      doneBtnText: 'C\'est compris !',
      progressText: '{{current}} / {{total}}',
      popoverClass: 'zeno-driver-popover',
    });

    driverObj.drive();
  }, [entityName, requiredCount, importAction]);

  return (
    <div className="flex-1 flex flex-col py-12 px-4">
      {/* Empty state header */}
      <div id="empty-state-header" className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[var(--bg-elevated)] mb-5">
          <Icon size={36} strokeWidth={1.5} className="text-[var(--text-muted)]" />
        </div>
        <h2 className="text-2xl font-bold font-display text-[var(--text-primary)] mb-2">
          Aucun {label}
        </h2>
        <p className="text-base text-[var(--text-secondary)] mb-8 max-w-md mx-auto">
          Commencez par ajouter votre premier {label}
          {importAction ? ' ou importez vos donnees depuis un fichier CSV.' : '.'}
        </p>

        {(addAction || importAction) && (
          <Flex justify="center" gap={3}>
            {addAction && (
              <Button
                icon={Icons.Plus}
                variant="ghost"
                size="lg"
                onClick={() => addAction.navigateTo && navigate(addAction.navigateTo)}
              >
                {addAction.label || `Nouveau ${label}`}
              </Button>
            )}
            {importAction && (
              <Button
                id="import-btn"
                icon={Icons.Upload}
                variant="primary"
                size="lg"
                onClick={() => importAction.navigateTo && navigate(importAction.navigateTo)}
              >
                {importAction.label || 'Importer'}
              </Button>
            )}
          </Flex>
        )}
      </div>

      {/* Visual CSV Preview — macOS Excel window style */}
      {fields.length > 0 && (
        <Stack gap={4}>
          <Flex justify="between" align="center">
            <Flex gap={2} align="center">
              <button
                onClick={startTour}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] transition-colors cursor-pointer"
              >
                <Icons.HelpCircle size={16} />
                Comment importer mes donnees ?
              </button>
            </Flex>
            {requiredCount > 0 && (
              <Muted>{requiredCount} colonne{requiredCount > 1 ? 's' : ''} obligatoire{requiredCount > 1 ? 's' : ''}</Muted>
            )}
          </Flex>

          {/* macOS Window Chrome */}
          <div id="csv-window" className="rounded-xl overflow-hidden shadow-lg border border-gray-200/80">
            {/* Title bar — macOS style */}
            <div className="bg-gradient-to-b from-gray-100 to-gray-50 border-b border-gray-200 px-4 py-2.5 flex items-center">
              {/* Traffic lights */}
              <div className="flex items-center gap-2 mr-4">
                <span className="w-3 h-3 rounded-full bg-[#FF5F57] border border-[#E0443E]" />
                <span className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-[#DEA123]" />
                <span className="w-3 h-3 rounded-full bg-[#28C840] border border-[#1AAB29]" />
              </div>

              {/* Window title — file icon + filename */}
              <div className="flex-1 flex items-center justify-center gap-2">
                <Icons.FileSpreadsheet size={14} className="text-green-600" />
                <span className="text-sm font-medium text-gray-600">
                  {csvFilename}
                </span>
                <span className="text-xs text-gray-400">— CSV</span>
              </div>

              {/* Spacer for symmetry */}
              <div className="w-14" />
            </div>

            {/* Toolbar — Excel-style formula bar */}
            <div className="bg-gray-50/80 border-b border-gray-200 px-4 py-1.5 flex items-center gap-3">
              <div className="flex items-center gap-1 text-gray-400">
                <Icons.Type size={13} />
                <Icons.Bold size={13} />
                <Icons.Italic size={13} />
              </div>
              <div className="h-4 w-px bg-gray-200" />
              <div className="flex-1 bg-white border border-gray-200 rounded px-3 py-1 flex items-center gap-2">
                <span className="text-xs font-mono text-gray-400">fx</span>
                <span className="text-xs font-mono text-gray-500">
                  {fields.filter(f => f.required).map(f => f.csvKey).join(', ')}
                </span>
              </div>
            </div>

            {/* Sheet tabs — bottom of real Excel, but we put it here for visibility */}
            <div className="bg-gray-50/50 border-b border-gray-200 px-4 py-1 flex items-center gap-1">
              <div className="px-3 py-1 bg-white border border-gray-200 border-b-white rounded-t text-xs font-medium text-gray-700 -mb-px">
                {entityName}
              </div>
              <div className="px-3 py-1 text-xs text-gray-400">
                +
              </div>
            </div>

            {/* Spreadsheet content */}
            <div className="overflow-x-auto bg-white">
              <table className="w-full border-collapse">
                {/* Column headers — spreadsheet header row */}
                <thead>
                  <tr id="csv-header-row" className="bg-gray-50/80">
                    <th className="px-3 py-2.5 text-center text-xs font-mono text-gray-400 border-r border-b border-gray-200 w-10 bg-gray-50">

                    </th>
                    {fields.map((field, i) => {
                      const colLetter = String.fromCharCode(65 + i);
                      return (
                        <th key={`letter-${i}`} className="px-3 py-1 text-center text-[10px] font-mono text-gray-400 border-r border-b border-gray-200 last:border-r-0 bg-gray-50">
                          {colLetter}
                        </th>
                      );
                    })}
                  </tr>
                  <tr className="bg-emerald-50/40">
                    <th className="px-3 py-3 text-center text-xs text-gray-400 border-r border-b border-gray-200 w-10 bg-gray-50">
                      1
                    </th>
                    {fields.map((field) => {
                      const meta = parseFieldMeta(field);
                      const isEnum = meta.type === 'enum' && meta.options.length > 0;
                      return (
                        <th
                          key={field.csvKey}
                          className="px-4 py-3 text-left border-r border-b border-gray-200 last:border-r-0 align-top"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-gray-800">
                              {field.csvKey}
                            </span>
                            {field.required && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            )}
                          </div>
                          {isEnum && (
                            <div className="csv-enum-values flex flex-wrap items-center gap-1 mt-2">
                              <span className="text-[10px] font-semibold text-violet-500 uppercase tracking-wider mr-0.5">Valeurs :</span>
                              {meta.options.map(opt => (
                                <span key={opt} className="text-[10px] px-1.5 py-0.5 rounded bg-violet-100/80 text-violet-600 border border-violet-200/60">
                                  {opt}
                                </span>
                              ))}
                            </div>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                {/* Data rows */}
                <tbody>
                  {/* Example row with real data */}
                  <tr className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-3 py-3 text-center text-xs text-gray-400 border-r border-b border-gray-200 bg-gray-50">
                      2
                    </td>
                    {fields.map(field => (
                      <td
                        key={field.csvKey}
                        className="px-4 py-3 border-r border-b border-gray-200 last:border-r-0"
                      >
                        {field.example ? (
                          <span className="text-sm text-gray-600">
                            {field.example}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-300">—</span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Skeleton rows */}
                  <tr className="opacity-30">
                    <td className="px-3 py-3 text-center text-xs text-gray-400 border-r border-b border-gray-200 bg-gray-50">
                      3
                    </td>
                    {fields.map(field => (
                      <td key={field.csvKey} className="px-4 py-3 border-r border-b border-gray-200 last:border-r-0">
                        <div className="h-3.5 bg-gray-100 rounded w-2/3" />
                      </td>
                    ))}
                  </tr>
                  <tr className="opacity-15">
                    <td className="px-3 py-3 text-center text-xs text-gray-400 border-r border-gray-200 bg-gray-50">
                      4
                    </td>
                    {fields.map(field => (
                      <td key={field.csvKey} className="px-4 py-3 border-r border-gray-200 last:border-r-0">
                        <div className="h-3.5 bg-gray-100 rounded w-1/2" />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Status bar — bottom of window */}
            <div className="bg-gray-50 border-t border-gray-200 px-4 py-1.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Flex gap={1.5} align="center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[11px] text-gray-500">Obligatoire</span>
                </Flex>
                <span className="text-[11px] text-gray-300">|</span>
                <span className="text-[11px] text-gray-400">{fields.length} colonnes</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-gray-400">
                <span>UTF-8</span>
                <span className="text-gray-300">|</span>
                <span>CSV</span>
              </div>
            </div>
          </div>
        </Stack>
      )}

      {/* Custom driver.js popover styles */}
      <style>{`
        .zeno-driver-popover {
          --driver-popover-bg: #fff;
          --driver-popover-title-color: var(--text-primary, #1a1a1a);
          --driver-popover-description-color: var(--text-secondary, #666);
          --driver-popover-border-radius: 16px;
          --driver-popover-z-index: 10000;
        }
        .zeno-driver-popover .driver-popover-title {
          font-family: var(--font-display, inherit);
          font-size: 1.1rem;
          font-weight: 700;
        }
        .zeno-driver-popover .driver-popover-description {
          font-size: 0.92rem;
          line-height: 1.6;
        }
        .zeno-driver-popover .driver-popover-navigation-btns button {
          border-radius: 10px;
          font-weight: 600;
          padding: 8px 18px;
          font-size: 0.85rem;
        }
        .zeno-driver-popover .driver-popover-next-btn {
          background: var(--accent-primary, #22c55e) !important;
          color: white !important;
          border: none !important;
        }
        .zeno-driver-popover .driver-popover-prev-btn {
          color: var(--text-secondary, #666) !important;
        }
        .zeno-driver-popover .driver-popover-progress-text {
          font-size: 0.75rem;
          color: var(--text-muted, #999);
        }
      `}</style>
    </div>
  );
}
