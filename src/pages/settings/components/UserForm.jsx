import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCog, Info, Shield, Users2, Check } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  SearchableSelect,
  Checkbox,
  Muted,
  Text,
  Badge,
  Flex,
  Stack,
  Card,
  CardContent,
  Page,
  Center,
  LoadingSpinner,
  Toast,
  useToast,
} from '../../../components/ui';

// Rights metadata — fixed system capabilities
const RIGHTS_META = [
  { id: 'crm',           label: 'CRM & Contacts',       description: "Accès au CRM, contacts, et envoi d'emails" },
  { id: 'projects',      label: 'Gestion de Projets',    description: 'Accès au module Gestion de Projets (planning, rétro-planning, kanban)' },
  { id: 'import_export', label: 'Import / Export',       description: 'Import/export de données et migrations' },
  { id: 'documents',     label: 'Documents & Templates', description: 'Template builder, validation documents, explorateur' },
  { id: 'marketing',     label: 'Marketing Intelligence', description: 'Pipeline marketing, funnels, UTM, social & SEO, campagnes email' },
  { id: 'reports',       label: 'Rapports & Analytics',  description: 'Rapports, analytics pédagogiques, tableaux de bord' },
];

/**
 * UserForm - Create/Edit user with team-based access model
 * Includes teams, rights, and pedagogyAssignments fields.
 */
export default function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const roles = useApiStore(s => s.roles);
  const teams = useApiStore(s => s.teams);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    active: true,
    teams: [],
    rights: [],
    pedagogyAssignments: {
      promotions: [],
      cursuses: [],
      students: [],
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { toastProps, showToast } = useToast();

  const isPedagogy = formData.teams.includes('pedagogy');
  const isSystemRole = formData.role === 'admin' || formData.role === 'director';

  // Derive unique rights from a list of team slugs
  const deriveRightsFromTeams = (teamSlugs) => {
    const allTeams = useApiStore.getState().teams;
    return allTeams
      .filter(t => teamSlugs.includes(t.slug))
      .flatMap(t => t.rights || [])
      .filter((v, i, a) => a.indexOf(v) === i);
  };

  // Load existing user
  useEffect(() => {
    if (!isEdit) return;
    const loadUser = async () => {
      setLoading(true);
      try {
        const user = await apiService.getUser(id);
        const userTeams = user.teams || [];
        const storedRights = user.rights || [];
        // If no rights stored, derive from teams as a starting point
        const rights = storedRights.length > 0
          ? storedRights
          : deriveRightsFromTeams(userTeams);
        setFormData({
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          email: user.email || '',
          role: user.role || '',
          active: user.active !== false,
          teams: userTeams,
          rights,
          pedagogyAssignments: user.pedagogyAssignments || { promotions: [], cursuses: [], students: [] },
        });
      } catch (error) {
        console.error('Error loading user:', error);
        showToast('Erreur lors du chargement de l\'utilisateur', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [id, isEdit]);

  // When role changes, auto-fill default teams/rights based on team slugs that match the role
  const handleRoleChange = (val) => {
    // Build defaults: for system roles give all teams + all rights;
    // for known roles, use the team's slug-based matching
    const isSystem = val === 'admin' || val === 'director';
    const defaultTeams = isSystem
      ? teams.map(t => t.slug)
      : teams
          .filter(t => {
            // Match by slug: e.g. role 'pedagogy' → team slug 'pedagogy'
            // role 'admissions' → team slug 'admission'
            // role 'daf' → team slug 'finance'
            const slugMap = { admissions: 'admission', daf: 'finance' };
            const mappedSlug = slugMap[val] || val;
            return t.slug === mappedSlug;
          })
          .map(t => t.slug);

    const defaultRights = isSystem
      ? RIGHTS_META.map(r => r.id)
      : teams
          .filter(t => defaultTeams.includes(t.slug))
          .flatMap(t => t.rights || [])
          .filter((v, i, a) => a.indexOf(v) === i); // unique

    setFormData(prev => ({
      ...prev,
      role: val,
      teams: defaultTeams,
      rights: defaultRights,
    }));
    if (errors.role) setErrors(prev => ({ ...prev, role: null }));
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const toggleTeam = (teamId) => {
    setFormData(prev => {
      const isRemoving = prev.teams.includes(teamId);
      const newTeams = isRemoving
        ? prev.teams.filter(t => t !== teamId)
        : [...prev.teams, teamId];

      let rights;
      if (isRemoving) {
        // Keep rights that still apply from remaining teams; remove rights exclusive to the removed team
        const remainingTeamRights = deriveRightsFromTeams(newTeams);
        const removedTeamRights = deriveRightsFromTeams([teamId]);
        rights = prev.rights.filter(r =>
          remainingTeamRights.includes(r) || !removedTeamRights.includes(r)
        );
      } else {
        // Add rights from the newly added team
        rights = [...new Set([...prev.rights, ...deriveRightsFromTeams([teamId])])];
      }

      return { ...prev, teams: newTeams, rights };
    });
  };

  const toggleRight = (rightId) => {
    setFormData(prev => ({
      ...prev,
      rights: prev.rights.includes(rightId)
        ? prev.rights.filter(r => r !== rightId)
        : [...prev.rights, rightId],
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'Le prenom est requis';
    if (!formData.lastName.trim()) newErrors.lastName = 'Le nom est requis';
    if (!formData.email.trim()) newErrors.email = 'L\'email est requis';
    if (!formData.role) newErrors.role = 'Le role est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const userData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        role: formData.role,
        active: formData.active,
        teams: isSystemRole ? teams.map(t => t.slug) : formData.teams,
        rights: isSystemRole ? RIGHTS_META.map(r => r.id) : formData.rights,
        pedagogyAssignments: formData.pedagogyAssignments,
      };
      if (isEdit) {
        await apiService.updateUser(id, userData);
      } else {
        await apiService.createUser(userData);
      }
      navigate('/settings');
    } catch (error) {
      console.error('Error saving user:', error);
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <Center className="h-96">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  const sections = [
    {
      title: 'Informations personnelles',
      icon: Info,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Prenom" required error={errors.firstName}>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Prenom"
              />
            </FormField>
            <FormField label="Nom" required error={errors.lastName}>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Nom"
              />
            </FormField>
          </FormRow>
          <FormField label="Email Microsoft" required error={errors.email}>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="email@epitech.eu"
            />
            <Muted className="mt-1">Doit correspondre a l'email Microsoft de l'utilisateur</Muted>
          </FormField>
        </>
      ),
    },
    {
      title: 'Rôle et statut',
      icon: Shield,
      content: (
        <>
          <FormField label="Rôle de base" required error={errors.role}>
            <SearchableSelect
              fullWidth
              value={formData.role}
              onChange={handleRoleChange}
              options={roles.map(r => ({
                value: r._id || r.id,
                label: r.label || r.name,
              }))}
              placeholder="Selectionner un role"
              searchPlaceholder="Rechercher un role..."
            />
            <Muted className="mt-1">Le rôle détermine les équipes assignées par défaut</Muted>
          </FormField>
          <Checkbox
            label="Compte actif"
            checked={formData.active}
            onChange={(checked) => handleChange('active', checked)}
          />
        </>
      ),
    },
    {
      title: 'Équipes',
      icon: Users2,
      content: isSystemRole ? (
        <div className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <Flex gap={2} align="center">
            <Shield size={18} className="text-[var(--text-tertiary)]" />
            <Muted className="text-sm">Les rôles Director et Admin ont accès à toutes les équipes automatiquement.</Muted>
          </Flex>
        </div>
      ) : (
        <Stack gap={2}>
          <Muted className="text-xs mb-1">Sélectionnez les équipes auxquelles appartient cet utilisateur. Chaque équipe donne accès à un ensemble de modules.</Muted>
          {teams.map(team => {
            const isChecked = formData.teams.includes(team.slug);
            return (
              <Card
                key={team._id}
                bordered
                hover
                className={`cursor-pointer transition-all ${isChecked ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
                onClick={() => toggleTeam(team.slug)}
              >
                <CardContent>
                  <Flex gap={3} align="start">
                    <div className={`mt-0.5 w-4 h-4 rounded-sm flex-shrink-0 flex items-center justify-center transition-colors ${isChecked ? 'bg-[var(--accent-primary)]' : 'border border-[var(--border-default)] bg-[var(--bg-elevated)]'}`}>
                      {isChecked && <Check size={10} strokeWidth={3} className="text-white" />}
                    </div>
                    <div className={`p-1.5 rounded-lg ${team.bg || 'bg-gray-50'} flex-shrink-0`}>
                      <Shield size={18} className={team.color || 'text-gray-600'} />
                    </div>
                    <Stack gap={0}>
                      <Text className="font-medium text-sm">{team.label}</Text>
                      <Muted className="text-xs">{team.description}</Muted>
                    </Stack>
                  </Flex>
                </CardContent>
              </Card>
            );
          })}

          {/* Pedagogy assignment note */}
          {isPedagogy && (
            <div className="mt-2 p-3 rounded-lg bg-blue-50 border border-blue-100">
              <Muted className="text-xs text-blue-700">
                <strong>Équipe Pédagogie :</strong> Par défaut, ce pédago ne verra que les conversations qui lui sont assignées manuellement.
                Les assignations aux promotions/cursus se configurent depuis le profil pédago.
              </Muted>
            </div>
          )}
        </Stack>
      ),
    },
    {
      title: 'Droits partagés',
      icon: Shield,
      content: isSystemRole ? (
        <div className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <Flex gap={2} align="center">
            <Shield size={18} className="text-[var(--text-tertiary)]" />
            <Muted className="text-sm">Les rôles Director et Admin ont tous les droits partagés.</Muted>
          </Flex>
        </div>
      ) : (
        <Stack gap={2}>
          <Muted className="text-xs mb-1">Les droits partagés donnent accès aux outils transversaux. Les droits marqués <Badge variant="default" size="sm" className="inline">via équipe</Badge> sont automatiquement accordés par les équipes sélectionnées.</Muted>
          {RIGHTS_META.map(right => {
            const isChecked = formData.rights.includes(right.id);
            const fromTeam = deriveRightsFromTeams(formData.teams).includes(right.id);
            return (
              <Card
                key={right.id}
                bordered
                hover
                className={`cursor-pointer transition-all ${isChecked ? 'ring-2 ring-[var(--accent-primary)]' : ''}`}
                onClick={() => toggleRight(right.id)}
              >
                <CardContent>
                  <Flex gap={3} align="center">
                    <div className={`w-4 h-4 rounded-sm flex-shrink-0 flex items-center justify-center transition-colors ${isChecked ? 'bg-[var(--accent-primary)]' : 'border border-[var(--border-default)] bg-[var(--bg-elevated)]'}`}>
                      {isChecked && <Check size={10} strokeWidth={3} className="text-white" />}
                    </div>
                    <Stack gap={0} className="flex-1">
                      <Flex gap={2} align="center">
                        <Text className="font-medium text-sm">{right.label}</Text>
                        {fromTeam && (
                          <Badge variant="default" size="sm">via équipe</Badge>
                        )}
                      </Flex>
                      <Muted className="text-xs">{right.description}</Muted>
                    </Stack>
                  </Flex>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        subtitle={isEdit ? formData.email : 'L\'utilisateur se connectera via Microsoft OAuth'}
        icon={UserCog}
        backPath="/settings"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Mettre a jour' : 'Creer l\'utilisateur'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
