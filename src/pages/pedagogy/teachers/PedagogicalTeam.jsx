import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../../store/appStore';
import { useURLSearch, useURLFilter } from '../../../hooks/useURLState';
import {
  Page, PageHeader, StatsGrid, StatCard, EmptyState, Badge, Avatar,
  Button, IconButton,
  FilterBar, FilterSelect, Grid, Flex, Stack, Inline, Card, CardContent,
  InfoRow, Title, Muted,
  ConfirmDialog, useConfirmDialog
} from '../../../components/ui';
import {
  Users, Plus, Mail, Phone, BookOpen, Edit2, Trash2,
  GraduationCap, Award, UserCheck
} from 'lucide-react';

const ROLES = [
  { id: 'coordinator', label: 'Coordinateur', variant: 'purple' },
  { id: 'teacher', label: 'Enseignant', variant: 'info' },
  { id: 'tutor', label: 'Tuteur', variant: 'success' },
  { id: 'supervisor', label: 'Superviseur', variant: 'warning' },
  { id: 'counselor', label: 'Conseiller pedagogique', variant: 'error' },
];

const ROLE_OPTIONS = ROLES.map(r => ({ value: r.id, label: r.label }));

const STATUS_OPTIONS = [
  { value: 'active', label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
];

function PedagoCard({ pedago, modules, onEdit, onDelete }) {
  const role = ROLES.find(r => r.id === pedago.role);
  const pedagogoModules = modules.filter(m =>
    pedago.moduleIds && pedago.moduleIds.includes(m.id)
  );

  return (
    <Card className="py-4 border-b border-gray-100 last:border-b-0">
      <CardContent>
        <Flex justify="between" align="start" className="mb-3">
          <Inline gap={3}>
            <Avatar
              firstName={pedago.firstName}
              lastName={pedago.lastName}
              size="md"
              shape="square"
            />
            <Stack gap={1}>
              <Title>{pedago.firstName} {pedago.lastName}</Title>
              <Badge variant={role?.variant || 'default'} size="sm">
                {role?.label || pedago.role}
              </Badge>
            </Stack>
          </Inline>
          <Inline gap={1}>
            <IconButton
              icon={Edit2}
              variant="ghost"
              size="sm"
              onClick={() => onEdit(pedago)}
            />
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              size="sm"
              onClick={() => onDelete(pedago.id)}
            />
          </Inline>
        </Flex>

        <Stack gap={1} className="mb-3 pl-12">
          <InfoRow icon={Mail}>
            {pedago.email}
          </InfoRow>
          {pedago.phone && (
            <InfoRow icon={Phone}>
              {pedago.phone}
            </InfoRow>
          )}
          {pedago.specialization && (
            <InfoRow icon={Award}>
              {pedago.specialization}
            </InfoRow>
          )}
        </Stack>

        {pedagogoModules.length > 0 && (
          <Stack gap={1} className="pl-12">
            <Inline gap={2}>
              <BookOpen size={14} strokeWidth={1.5} className="text-gray-400" />
              <Muted>Modules ({pedagogoModules.length})</Muted>
            </Inline>
            <Inline gap={1} wrap>
              {pedagogoModules.slice(0, 3).map(module => (
                <Badge key={module.id} variant="info" size="sm">
                  {module.code}
                </Badge>
              ))}
              {pedagogoModules.length > 3 && (
                <Badge variant="default" size="sm">
                  +{pedagogoModules.length - 3}
                </Badge>
              )}
            </Inline>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

export default function PedagogicalTeam() {
  const pedagogicalTeam = useAppStore(s => s.pedagogicalTeam);
  const modules = useAppStore(s => s.modules);
  const deletePedago = useAppStore(s => s.deletePedago);
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const [searchQuery, setSearchQuery] = useURLSearch();
  const [filterRole, setFilterRole] = useURLFilter('role', 'all');
  const navigate = useNavigate();

  const filteredTeam = pedagogicalTeam.filter(p => {
    const matchSearch = searchQuery === '' ||
      `${p.firstName} ${p.lastName} ${p.email}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = filterRole === 'all' || p.role === filterRole;
    return matchSearch && matchRole && p.status === 'active';
  });

  const handleEdit = (pedago) => navigate(`/pedagogical-team/${pedago.id}/edit`);

  const handleDelete = (id) => {
    showConfirm({
      title: 'Supprimer',
      message: 'Etes-vous sur de vouloir supprimer ce membre de l\'equipe pedagogique ?',
      variant: 'danger',
      onConfirm: () => {
        deletePedago(id);
      }
    });
  };

  const stats = {
    total: pedagogicalTeam.filter(p => p.status === 'active').length,
    teachers: pedagogicalTeam.filter(p => p.role === 'teacher' && p.status === 'active').length,
    coordinators: pedagogicalTeam.filter(p => p.role === 'coordinator' && p.status === 'active').length,
    tutors: pedagogicalTeam.filter(p => p.role === 'tutor' && p.status === 'active').length,
  };

  return (
    <Page>
      <PageHeader
        title="Equipe Pedagogique"
        subtitle={`${stats.total} membre(s) actif(s)`}
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => navigate('/pedagogical-team/new')}
          >
            Ajouter un membre
          </Button>
        }
      />

      <StatsGrid columns={4}>
        <StatCard icon={Users} label="Total" value={stats.total} color="blue" />
        <StatCard icon={GraduationCap} label="Enseignants" value={stats.teachers} color="green" />
        <StatCard icon={Award} label="Coordinateurs" value={stats.coordinators} color="purple" />
        <StatCard icon={UserCheck} label="Tuteurs" value={stats.tutors} color="orange" />
      </StatsGrid>

      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher par nom, email..."
      >
        <FilterSelect
          value={filterRole}
          onChange={setFilterRole}
          options={[
            { value: 'all', label: 'Tous les roles' },
            ...ROLES.map(role => ({ value: role.id, label: role.label }))
          ]}
        />
      </FilterBar>

      {filteredTeam.length > 0 ? (
        <Grid columns={3} gap={6}>
          {filteredTeam.map(pedago => (
            <PedagoCard
              key={pedago.id}
              pedago={pedago}
              modules={modules}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </Grid>
      ) : (
        <EmptyState
          icon={Users}
          title="Aucun membre trouve"
          description="Commencez par ajouter des membres a votre equipe pedagogique."
          action={() => navigate('/pedagogical-team/new')}
          actionLabel="Ajouter un membre"
          actionIcon={Plus}
        />
      )}

      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
