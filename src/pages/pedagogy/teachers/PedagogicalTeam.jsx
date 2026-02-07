import React, { useState } from 'react';
import { useAppStore } from '../../../store/appStore';
import {
  Page, PageHeader, StatsGrid, StatCard, Modal, EmptyState, Badge, Avatar,
  Button, IconButton, FormField, Input, Select, Checkbox,
  FilterBar, FilterSelect, Grid, Flex, Stack, Inline, Card, CardContent,
  InfoRow, Title, Muted, ContentGrid, Divider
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

function AddEditPedagoModal({ pedago, modules, onClose, onSave }) {
  const [formData, setFormData] = useState({
    firstName: pedago?.firstName || '',
    lastName: pedago?.lastName || '',
    email: pedago?.email || '',
    phone: pedago?.phone || '',
    role: pedago?.role || 'teacher',
    specialization: pedago?.specialization || '',
    moduleIds: pedago?.moduleIds || [],
    status: pedago?.status || 'active',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const toggleModule = (moduleId) => {
    setFormData(prev => ({
      ...prev,
      moduleIds: prev.moduleIds.includes(moduleId)
        ? prev.moduleIds.filter(id => id !== moduleId)
        : [...prev.moduleIds, moduleId]
    }));
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose}>
        Annuler
      </Button>
      <Button variant="primary-solid" onClick={handleSubmit}>
        {pedago ? 'Enregistrer' : 'Ajouter'}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={pedago ? 'Modifier le membre' : 'Nouveau membre'}
      size="lg"
      footer={footer}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <ContentGrid columns={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Email" required>
              <Input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Role" required>
              <Select
                required
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                {ROLES.map(role => (
                  <option key={role.id} value={role.id}>{role.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Specialisation">
              <Input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                placeholder="Ex: Mathematiques, Informatique..."
              />
            </FormField>
          </ContentGrid>

          <FormField label="Modules assignes">
            <Card bordered className="max-h-48 overflow-y-auto">
              {modules.length === 0 ? (
                <Muted className="block text-center py-2">Aucun module disponible</Muted>
              ) : (
                <Stack gap={1}>
                  {modules.map(module => (
                    <Checkbox
                      key={module.id}
                      label={`${module.code} - ${module.name}`}
                      checked={formData.moduleIds.includes(module.id)}
                      onChange={() => toggleModule(module.id)}
                    />
                  ))}
                </Stack>
              )}
            </Card>
            <Muted className="mt-1">{formData.moduleIds.length} module(s) selectionne(s)</Muted>
          </FormField>

          <FormField label="Statut">
            <Select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </Select>
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

export default function PedagogicalTeam() {
  const { pedagogicalTeam, modules, addPedago, updatePedago, deletePedago } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPedago, setEditingPedago] = useState(null);

  const filteredTeam = pedagogicalTeam.filter(p => {
    const matchSearch = searchQuery === '' ||
      `${p.firstName} ${p.lastName} ${p.email}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchRole = filterRole === 'all' || p.role === filterRole;
    return matchSearch && matchRole && p.status === 'active';
  });

  const handleSave = (formData) => {
    if (editingPedago) {
      updatePedago(editingPedago.id, formData);
    } else {
      addPedago(formData);
    }
    setShowAddModal(false);
    setEditingPedago(null);
  };

  const handleEdit = (pedago) => {
    setEditingPedago(pedago);
    setShowAddModal(true);
  };

  const handleDelete = (id) => {
    if (confirm('Etes-vous sur de vouloir supprimer ce membre de l\'equipe pedagogique ?')) {
      deletePedago(id);
    }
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
            onClick={() => { setEditingPedago(null); setShowAddModal(true); }}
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
          action={() => { setEditingPedago(null); setShowAddModal(true); }}
          actionLabel="Ajouter un membre"
          actionIcon={Plus}
        />
      )}

      {showAddModal && (
        <AddEditPedagoModal
          pedago={editingPedago}
          modules={modules}
          onClose={() => { setShowAddModal(false); setEditingPedago(null); }}
          onSave={handleSave}
        />
      )}
    </Page>
  );
}
