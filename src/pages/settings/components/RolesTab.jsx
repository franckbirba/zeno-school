import React, { useState } from 'react';
import {
  Stack,
  Flex,
  Grid,
  Card,
  CardContent,
  SectionHeader,
  Badge,
  Muted,
  Text,
  Button,
  Modal,
  FormField,
  Input,
  Textarea,
  EmptyState,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../components/ui';
import { Plus, Edit2, Trash2, Shield, Lock, Check, ArrowUpDown, FolderOpen, ClipboardList, Users, BarChart3, TrendingUp } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';

// Rights metadata — shared capabilities a team can grant
const RIGHTS_META = [
  { id: 'crm',           label: 'CRM & Contacts',       icon: Users,         description: "Accès au CRM, contacts, et envoi d'emails" },
  { id: 'projects',      label: 'Gestion de Projets',    icon: ClipboardList, description: 'Accès au module Gestion de Projets' },
  { id: 'import_export', label: 'Import / Export',       icon: ArrowUpDown,   description: 'Import/export de données depuis les datasets accessibles' },
  { id: 'documents',     label: 'Documents & Templates', icon: FolderOpen,    description: 'Template builder, validation documents, explorateur' },
  { id: 'marketing',     label: 'Marketing Intelligence', icon: TrendingUp,    description: 'Accès aux dashboards marketing, funnels, analytics GA4 et automation' },
  { id: 'reports',       label: 'Rapports & Analytics',  icon: BarChart3,     description: 'Rapports et tableaux de bord' },
];

/**
 * All navigable pages grouped by section.
 * Teams grant access to individual pages, not coarse modules.
 */
const ALL_NAV_GROUPS = [
  {
    id: 'pedagogy', group: 'Pédagogie',
    pages: [
      { id: 'students',               label: 'Étudiants' },
      { id: 'promotions',             label: 'Promotions' },
      { id: 'modules',                label: 'Modules & Cursus' },
      { id: 'projects',               label: 'Projets Étudiants' },
      { id: 'grades',                 label: 'Notation' },
      { id: 'epitech-grading',        label: 'Notation Epitech' },
      { id: 'attendance',             label: 'Assiduité' },
      { id: 'pedagogical-team',       label: 'Équipe Pédagogique' },
      { id: 'teachers',               label: 'Enseignants / RH' },
      { id: 'tig-management',         label: 'Gestion TIG' },
      { id: 'class-councils',         label: 'Conseils de Classe' },
      { id: 'disciplinary-councils',  label: 'Conseils de Discipline' },
      { id: 'pedagogical-analytics',  label: 'Analytics Pédago' },
    ],
  },
  {
    id: 'project-mgmt', group: 'Gestion de Projets',
    pages: [
      { id: 'planning',           label: 'Planning' },
      { id: 'retro-planning',     label: 'Rétro Planning' },
      { id: 'team-dashboard',     label: 'Dashboard Équipe' },
      { id: 'planning-templates', label: 'Modèles de Rétro-Planning' },
    ],
  },
  {
    id: 'admissions', group: 'Admissions',
    pages: [
      { id: 'admissions-pipeline', label: 'Pipeline Admissions' },
      { id: 'enrollments',         label: 'Inscriptions' },
      { id: 'interview-slots',     label: "Créneaux d'entretien" },
      { id: 'quiz-management',     label: 'QCM & Tests' },
    ],
  },
  {
    id: 'crm', group: 'CRM & Documents',
    pages: [
      { id: 'crm-contacts',         label: 'Contacts CRM' },
      { id: 'templates',            label: 'Templates Messages' },
      { id: 'documents',            label: 'Documents & Templates' },
      { id: 'file-explorer',        label: 'Explorateur Fichiers' },
      { id: 'template-builder',     label: 'PDF Template Builder' },
      { id: 'document-validation',  label: 'Validation Documents' },
    ],
  },
  {
    id: 'campus', group: 'Vie Campus',
    pages: [
      { id: 'events',    label: 'Événements' },
      { id: 'rooms',     label: 'Salles' },
      { id: 'buildings', label: 'Bâtiments' },
      { id: 'inventory', label: 'Inventaire' },
    ],
  },
  {
    id: 'career', group: 'Carrière',
    pages: [
      { id: 'career-center', label: 'Career Center' },
      { id: 'alumni',        label: 'Réseau Alumni' },
      { id: 'achievements',  label: 'Achievements & Badges' },
    ],
  },
  {
    id: 'finance', group: 'Finance',
    pages: [
      { id: 'finance-dashboard', label: 'Dashboard Finance' },
      { id: 'finance-payments',  label: 'Paiements' },
      { id: 'finance-schedule',  label: 'Échéancier' },
      { id: 'finance-import',    label: 'Import Données' },
    ],
  },
  {
    id: 'marketing', group: 'Marketing',
    pages: [
      { id: 'marketing-dashboard',    label: 'Dashboard Marketing' },
      { id: 'marketing-pipeline',     label: 'Pipeline' },
      { id: 'marketing-funnels',      label: 'Funnels' },
      { id: 'marketing-personas',     label: 'Personas' },
      { id: 'marketing-analytics',    label: 'Analytics GA4' },
      { id: 'marketing-social-seo',   label: 'Social & SEO' },
      { id: 'marketing-email',        label: 'Email Automation' },
      { id: 'marketing-utm',          label: 'UTM Builder' },
      { id: 'marketing-journey',      label: 'Parcours Unifié' },
      { id: 'marketing-architecture', label: 'Architecture' },
    ],
  },
  {
    id: 'tools', group: 'Outils',
    pages: [
      { id: 'reports-analytics', label: 'Rapports & Analytics' },
    ],
  },
];

const ALL_PAGE_IDS = new Set(ALL_NAV_GROUPS.flatMap(g => g.pages.map(p => p.id)));
const ALL_PAGES_FLAT = ALL_NAV_GROUPS.flatMap(g => g.pages);

// Maps old coarse group IDs → individual page IDs (backward compat when loading old teams)
const GROUP_TO_PAGES = {
  'pedagogy':     ['students', 'promotions', 'modules', 'projects', 'grades', 'epitech-grading', 'attendance', 'pedagogical-team', 'teachers', 'tig-management', 'class-councils', 'disciplinary-councils', 'pedagogical-analytics'],
  'project-mgmt': ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'admissions':   ['admissions-pipeline', 'enrollments', 'interview-slots', 'quiz-management'],
  'crm':          ['crm-contacts', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'campus':       ['events', 'rooms', 'buildings', 'inventory'],
  'career':       ['career-center', 'alumni', 'achievements'],
  'finance':      ['finance-dashboard', 'finance-payments', 'finance-schedule', 'finance-import'],
  'marketing':    ['marketing-dashboard', 'marketing-pipeline', 'marketing-funnels', 'marketing-personas', 'marketing-analytics', 'marketing-social-seo', 'marketing-email', 'marketing-utm', 'marketing-journey', 'marketing-architecture'],
  'reports':      ['reports-analytics'],
};

// Expand any old group IDs to page IDs, keep known page IDs as-is
const expandToPageIds = (modules) => {
  const expanded = (modules || []).flatMap(m =>
    GROUP_TO_PAGES[m] || (ALL_PAGE_IDS.has(m) ? [m] : [])
  );
  return [...new Set(expanded)];
};

// Color palette options for teams
const COLOR_OPTIONS = [
  { color: 'text-blue-600',   bg: 'bg-blue-50',   label: 'Bleu' },
  { color: 'text-purple-600', bg: 'bg-purple-50', label: 'Violet' },
  { color: 'text-green-600',  bg: 'bg-green-50',  label: 'Vert' },
  { color: 'text-orange-600', bg: 'bg-orange-50', label: 'Orange' },
  { color: 'text-red-600',    bg: 'bg-red-50',    label: 'Rouge' },
  { color: 'text-teal-600',   bg: 'bg-teal-50',   label: 'Sarcelle' },
  { color: 'text-pink-600',   bg: 'bg-pink-50',   label: 'Rose' },
  { color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Jaune' },
  { color: 'text-gray-600',   bg: 'bg-gray-50',   label: 'Gris' },
];

const EMPTY_FORM = {
  label: '',
  slug: '',
  description: '',
  color: 'text-blue-600',
  bg: 'bg-blue-50',
  modules: [],   // array of page IDs
  rights: [],    // array of right IDs (crm, projects, import_export, etc.)
};

export default function RolesTab() {
  const teams = useApiStore(s => s.teams);
  const createTeam = useApiStore(s => s.createTeam);
  const updateTeam = useApiStore(s => s.updateTeam);
  const deleteTeam = useApiStore(s => s.deleteTeam);

  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null); // null = create mode
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const openCreate = () => {
    setEditingTeam(null);
    setFormData(EMPTY_FORM);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (team) => {
    setEditingTeam(team);
    // Expand old group IDs (or legacy labels already normalized by apiStore) to page IDs
    setFormData({
      label: team.label,
      slug: team.slug,
      description: team.description || '',
      color: team.color || 'text-blue-600',
      bg: team.bg || 'bg-blue-50',
      modules: expandToPageIds(team.modules),
      rights: team.rights || [],
    });
    setErrors({});
    setShowModal(true);
  };

  const toggleModule = (moduleId) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.includes(moduleId)
        ? prev.modules.filter(m => m !== moduleId)
        : [...prev.modules, moduleId],
    }));
  };

  const toggleRight = (rightId) => {
    setFormData(prev => ({
      ...prev,
      rights: prev.rights.includes(rightId)
        ? prev.rights.filter(r => r !== rightId)
        : [...prev.rights, rightId],
    }));
  };

  const handleColorSelect = (option) => {
    setFormData(prev => ({ ...prev, color: option.color, bg: option.bg }));
  };

  const validate = () => {
    const errs = {};
    if (!formData.label.trim()) errs.label = 'Le nom est requis';
    if (!editingTeam && !formData.slug.trim()) errs.slug = "L'identifiant est requis";
    if (!editingTeam && !/^[a-z0-9_-]+$/.test(formData.slug)) {
      errs.slug = 'Uniquement des lettres minuscules, chiffres, _ ou -';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        label: formData.label.trim(),
        description: formData.description.trim(),
        color: formData.color,
        bg: formData.bg,
        modules: formData.modules, // page IDs stored directly
        rights: formData.rights,   // shared rights (import_export, crm, etc.)
      };

      if (editingTeam) {
        await updateTeam(editingTeam._id, payload);
        showToast('Équipe mise à jour', 'success');
      } else {
        await createTeam({ ...payload, slug: formData.slug.trim() });
        showToast('Équipe créée', 'success');
      }
      setShowModal(false);
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (team) => {
    if (team.isDefault) {
      showToast("Les équipes intégrées ne peuvent pas être supprimées", 'error');
      return;
    }
    showConfirm({
      title: "Supprimer l'équipe",
      message: `Êtes-vous sûr de vouloir supprimer l'équipe "${team.label}" ? Les utilisateurs assignés à cette équipe perdront cet accès.`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteTeam(team._id);
          showToast('Équipe supprimée', 'success');
        } catch (error) {
          showToast(`Erreur: ${error.message}`, 'error');
        }
      },
    });
  };

  return (
    <Stack gap={6}>
      {/* Header */}
      <Flex justify="between" align="center">
        <SectionHeader
          title="Équipes"
          subtitle="Gérez les équipes et leurs droits d'accès. Chaque utilisateur peut appartenir à une ou plusieurs équipes."
        />
        <Button variant="primary" icon={Plus} onClick={openCreate}>
          Nouvelle équipe
        </Button>
      </Flex>

      {/* Teams grid */}
      {teams.length === 0 ? (
        <EmptyState
          icon={Shield}
          title="Aucune équipe"
          description="Créez votre première équipe pour commencer à gérer les accès."
        />
      ) : (
        <Grid columns={2} gap={4}>
          {teams.map(team => (
            <Card key={team._id} bordered>
              <CardContent>
                <Stack gap={3}>
                  {/* Team header */}
                  <Flex justify="between" align="start">
                    <Flex gap={3} align="center">
                      <div className={`p-2 rounded-lg ${team.bg} flex-shrink-0`}>
                        <Shield size={16} className={team.color} />
                      </div>
                      <Stack gap={0}>
                        <Flex gap={2} align="center">
                          <Text className="font-semibold">{team.label}</Text>
                          {team.isDefault && (
                            <Badge variant="default" size="sm">
                              <Lock size={10} className="mr-1" />
                              Intégrée
                            </Badge>
                          )}
                        </Flex>
                        <Muted className="text-xs font-mono">{team.slug}</Muted>
                      </Stack>
                    </Flex>
                    <Flex gap={1}>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Edit2}
                        onClick={() => openEdit(team)}
                        title="Modifier"
                      />
                      {!team.isDefault && (
                        <Button
                          variant="danger-ghost"
                          size="sm"
                          icon={Trash2}
                          onClick={() => handleDelete(team)}
                          title="Supprimer"
                        />
                      )}
                    </Flex>
                  </Flex>

                  {/* Description */}
                  {team.description && (
                    <Muted className="text-xs">{team.description}</Muted>
                  )}

                  {/* Pages */}
                  {team.modules?.length > 0 ? (
                    <div>
                      <Muted className="text-xs uppercase tracking-wide mb-1">
                        Pages accessibles ({expandToPageIds(team.modules).length})
                      </Muted>
                      <Flex wrap gap={1}>
                        {expandToPageIds(team.modules).slice(0, 6).map(pageId => {
                          const page = ALL_PAGES_FLAT.find(p => p.id === pageId);
                          return (
                            <Badge key={pageId} variant="default" size="sm">
                              {page?.label || pageId}
                            </Badge>
                          );
                        })}
                        {expandToPageIds(team.modules).length > 6 && (
                          <Badge variant="default" size="sm">
                            +{expandToPageIds(team.modules).length - 6}
                          </Badge>
                        )}
                      </Flex>
                    </div>
                  ) : (
                    <Muted className="text-xs">Aucune page configurée</Muted>
                  )}

                  {/* Rights */}
                  {team.rights?.length > 0 && (
                    <div>
                      <Muted className="text-xs uppercase tracking-wide mb-1">
                        Droits partagés ({team.rights.length})
                      </Muted>
                      <Flex wrap gap={1}>
                        {team.rights.map(rightId => {
                          const right = RIGHTS_META.find(r => r.id === rightId);
                          return (
                            <Badge key={rightId} variant="info" size="sm">
                              {right?.label || rightId}
                            </Badge>
                          );
                        })}
                      </Flex>
                    </div>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Grid>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        size="lg"
        title={editingTeam ? `Modifier — ${editingTeam.label}` : 'Nouvelle équipe'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Enregistrement...' : editingTeam ? 'Mettre à jour' : 'Créer'}
            </Button>
          </>
        }
      >
        <Stack gap={4}>
          {/* Label */}
          <FormField label="Nom de l'équipe" required error={errors.label}>
            <Input
              value={formData.label}
              onChange={e => {
                const val = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  label: val,
                  // Auto-generate slug only in create mode
                  ...(editingTeam ? {} : {
                    slug: val.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_-]/g, ''),
                  }),
                }));
                if (errors.label) setErrors(prev => ({ ...prev, label: null }));
              }}
              placeholder="Ex: Pédagogie"
            />
          </FormField>

          {/* Slug — only editable on create */}
          {!editingTeam && (
            <FormField label="Identifiant (slug)" required error={errors.slug}>
              <Input
                value={formData.slug}
                onChange={e => {
                  setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') }));
                  if (errors.slug) setErrors(prev => ({ ...prev, slug: null }));
                }}
                placeholder="Ex: pedagogy"
              />
              <Muted className="mt-1 text-xs">Identifiant unique, non modifiable après création (lettres minuscules, chiffres, _ ou -)</Muted>
            </FormField>
          )}

          {/* Description */}
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Décrivez le périmètre de cette équipe..."
              rows={2}
            />
          </FormField>

          {/* Color */}
          <FormField label="Couleur">
            <Flex wrap gap={2}>
              {COLOR_OPTIONS.map(option => (
                <button
                  key={option.color}
                  type="button"
                  onClick={() => handleColorSelect(option)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                    formData.color === option.color
                      ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                  } ${option.bg}`}
                >
                  <span className={`font-medium ${option.color}`}>{option.label}</span>
                </button>
              ))}
            </Flex>
          </FormField>

          {/* Pages accessibles — grouped by section */}
          <FormField label={`Pages accessibles (${formData.modules.length} sélectionnées)`}>
            <Stack gap={2}>
              {ALL_NAV_GROUPS.map(group => {
                const groupPageIds = group.pages.map(p => p.id);
                const checkedCount = groupPageIds.filter(id => formData.modules.includes(id)).length;
                const allChecked = checkedCount === groupPageIds.length;
                const someChecked = checkedCount > 0 && !allChecked;

                const toggleGroup = () => {
                  if (allChecked) {
                    setFormData(prev => ({ ...prev, modules: prev.modules.filter(m => !groupPageIds.includes(m)) }));
                  } else {
                    setFormData(prev => ({ ...prev, modules: [...new Set([...prev.modules, ...groupPageIds])] }));
                  }
                };

                return (
                  <div key={group.id} className="border border-[var(--border-subtle)] rounded-lg overflow-hidden">
                    {/* Group header — click to toggle all */}
                    <button
                      type="button"
                      onClick={toggleGroup}
                      className="w-full px-3 py-2 bg-[var(--bg-elevated)] flex items-center justify-between hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <Flex gap={2} align="center">
                        <div className={`w-4 h-4 rounded-sm flex-shrink-0 flex items-center justify-center border transition-colors ${
                          allChecked ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]'
                          : someChecked ? 'bg-[var(--accent-primary)]/40 border-[var(--accent-primary)]'
                          : 'border-[var(--border-default)] bg-white'
                        }`}>
                          {(allChecked || someChecked) && <Check size={9} strokeWidth={3} className="text-white" />}
                        </div>
                        <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide">
                          {group.group}
                        </span>
                      </Flex>
                      <span className="text-xs text-[var(--text-tertiary)]">{checkedCount}/{groupPageIds.length}</span>
                    </button>
                    {/* Individual pages */}
                    <div className="p-2 grid grid-cols-2 gap-1">
                      {group.pages.map(page => {
                        const isChecked = formData.modules.includes(page.id);
                        return (
                          <button
                            key={page.id}
                            type="button"
                            onClick={() => toggleModule(page.id)}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded text-left text-xs transition-colors ${
                              isChecked
                                ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 rounded-sm flex-shrink-0 flex items-center justify-center border transition-colors ${
                              isChecked ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]' : 'border-[var(--border-default)]'
                            }`}>
                              {isChecked && <Check size={8} strokeWidth={3} className="text-white" />}
                            </div>
                            {page.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </Stack>
          </FormField>

          {/* Droits partagés */}
          <FormField label={`Droits partagés (${formData.rights.length} activés)`}>
            <Muted className="text-xs mb-2">
              Les droits ci-dessous s'appliquent aux utilisateurs de cette équipe. Ils contrôlent l'accès à des fonctionnalités transversales.
            </Muted>
            <Stack gap={1}>
              {RIGHTS_META.map(right => {
                const isChecked = formData.rights.includes(right.id);
                const Icon = right.icon;
                return (
                  <button
                    key={right.id}
                    type="button"
                    onClick={() => toggleRight(right.id)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg border text-left text-sm transition-all ${
                      isChecked
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5'
                        : 'border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-sm flex-shrink-0 flex items-center justify-center border transition-colors ${
                      isChecked ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]' : 'border-[var(--border-default)]'
                    }`}>
                      {isChecked && <Check size={9} strokeWidth={3} className="text-white" />}
                    </div>
                    <Icon size={18} className={isChecked ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'} />
                    <div className="flex-1 min-w-0">
                      <span className={`font-medium ${isChecked ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
                        {right.label}
                      </span>
                      <span className="ml-2 text-xs text-[var(--text-tertiary)]">
                        {right.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </Stack>
          </FormField>
        </Stack>
      </Modal>

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Stack>
  );
}
