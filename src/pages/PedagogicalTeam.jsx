import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import {
  StatCard, Modal, PageHeader, EmptyState, Badge, Avatar,
  Button, IconButton, FormField, Input, SearchInput, Select, Checkbox
} from '../components/ui';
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
    <div className="py-4 border-b border-gray-100 last:border-b-0">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar
            firstName={pedago.firstName}
            lastName={pedago.lastName}
            size="md"
            shape="square"
          />
          <div>
            <h3 className="text-sm font-medium text-gray-900">{pedago.firstName} {pedago.lastName}</h3>
            <Badge variant={role?.variant || 'default'} size="sm">
              {role?.label || pedago.role}
            </Badge>
          </div>
        </div>
        <div className="flex gap-1">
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
        </div>
      </div>

      <div className="space-y-1.5 mb-3 pl-12">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Mail size={14} strokeWidth={1.5} />
          <span>{pedago.email}</span>
        </div>
        {pedago.phone && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Phone size={14} strokeWidth={1.5} />
            <span>{pedago.phone}</span>
          </div>
        )}
        {pedago.specialization && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Award size={14} strokeWidth={1.5} />
            <span>{pedago.specialization}</span>
          </div>
        )}
      </div>

      {pedagogoModules.length > 0 && (
        <div className="pl-12">
          <div className="flex items-center gap-2 mb-1.5">
            <BookOpen size={14} strokeWidth={1.5} className="text-gray-400" />
            <span className="text-xs text-gray-400">Modules ({pedagogoModules.length})</span>
          </div>
          <div className="flex flex-wrap gap-1">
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
          </div>
        </div>
      )}
    </div>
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
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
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
        </div>

        <div className="grid grid-cols-2 gap-4">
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
        </div>

        <div className="grid grid-cols-2 gap-4">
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
        </div>

        <FormField label="Modules assignes">
          <div className="bg-gray-50 rounded-lg p-3 max-h-48 overflow-y-auto">
            {modules.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-2">Aucun module disponible</p>
            ) : (
              <div className="space-y-1">
                {modules.map(module => (
                  <Checkbox
                    key={module.id}
                    label={`${module.code} - ${module.name}`}
                    checked={formData.moduleIds.includes(module.id)}
                    onChange={() => toggleModule(module.id)}
                  />
                ))}
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-1">{formData.moduleIds.length} module(s) selectionne(s)</p>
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
    <div className="space-y-6">
      {/* Header */}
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

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 py-4 border-b border-gray-100">
        <StatCard icon={Users} label="Total" value={stats.total} color="blue" />
        <StatCard icon={GraduationCap} label="Enseignants" value={stats.teachers} color="green" />
        <StatCard icon={Award} label="Coordinateurs" value={stats.coordinators} color="purple" />
        <StatCard icon={UserCheck} label="Tuteurs" value={stats.tutors} color="orange" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap py-4 border-b border-gray-100">
        <SearchInput
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher par nom, email..."
          className="flex-1 min-w-[250px]"
        />
        <Select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="w-auto"
        >
          <option value="all">Tous les roles</option>
          {ROLES.map(role => (
            <option key={role.id} value={role.id}>{role.label}</option>
          ))}
        </Select>
      </div>

      {/* Team Grid */}
      {filteredTeam.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6">
          {filteredTeam.map(pedago => (
            <PedagoCard
              key={pedago.id}
              pedago={pedago}
              modules={modules}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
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

      {/* Modal */}
      {showAddModal && (
        <AddEditPedagoModal
          pedago={editingPedago}
          modules={modules}
          onClose={() => { setShowAddModal(false); setEditingPedago(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
