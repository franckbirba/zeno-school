import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';
import { StatCard } from '../components/ui';
import {
  Users, Plus, Search, Mail, Phone, BookOpen, Edit2, Trash2, X,
  GraduationCap, Award, UserCheck
} from 'lucide-react';

const ROLES = [
  { id: 'coordinator', label: 'Coordinateur', color: 'bg-purple-500/10 text-purple-600' },
  { id: 'teacher', label: 'Enseignant', color: 'bg-blue-500/10 text-blue-600' },
  { id: 'tutor', label: 'Tuteur', color: 'bg-green-500/10 text-green-600' },
  { id: 'supervisor', label: 'Superviseur', color: 'bg-orange-500/10 text-orange-600' },
  { id: 'counselor', label: 'Conseiller pedagogique', color: 'bg-pink-500/10 text-pink-600' },
];

function PedagoCard({ pedago, modules, onEdit, onDelete }) {
  const role = ROLES.find(r => r.id === pedago.role);
  const pedagogoModules = modules.filter(m =>
    pedago.moduleIds && pedago.moduleIds.includes(m.id)
  );

  return (
    <div className="bg-gray-50 rounded-2xl p-6 hover:bg-gray-100 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
            {pedago.firstName?.[0]}{pedago.lastName?.[0]}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{pedago.firstName} {pedago.lastName}</h3>
            <span className={`inline-block px-2.5 py-1 rounded-xl text-xs font-medium ${role?.color || 'bg-gray-500/10 text-gray-600'} mt-1`}>
              {role?.label || pedago.role}
            </span>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(pedago)}
            className="p-2 hover:bg-white rounded-xl transition-colors"
          >
            <Edit2 size={16} strokeWidth={1.75} className="text-gray-500" />
          </button>
          <button
            onClick={() => onDelete(pedago.id)}
            className="p-2 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <Trash2 size={16} strokeWidth={1.75} className="text-red-500" />
          </button>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Mail size={16} strokeWidth={1.75} />
          <span>{pedago.email}</span>
        </div>
        {pedago.phone && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Phone size={16} strokeWidth={1.75} />
            <span>{pedago.phone}</span>
          </div>
        )}
        {pedago.specialization && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Award size={16} strokeWidth={1.75} />
            <span>{pedago.specialization}</span>
          </div>
        )}
      </div>

      {pedagogoModules.length > 0 && (
        <div className="pt-4">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen size={16} strokeWidth={1.75} className="text-gray-500" />
            <span className="text-xs font-medium text-gray-500">Modules assignes ({pedagogoModules.length})</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {pedagogoModules.slice(0, 3).map(module => (
              <span key={module.id} className="px-2.5 py-1 bg-primary-500/10 text-primary-600 rounded-xl text-xs font-medium">
                {module.code}
              </span>
            ))}
            {pedagogoModules.length > 3 && (
              <span className="px-2.5 py-1 bg-gray-500/10 text-gray-600 rounded-xl text-xs font-medium">
                +{pedagogoModules.length - 3}
              </span>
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {pedago ? 'Modifier le membre' : 'Nouveau membre'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prenom *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
              <select
                required
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="input w-full"
              >
                {ROLES.map(role => (
                  <option key={role.id} value={role.id}>{role.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialisation</label>
              <input
                type="text"
                value={formData.specialization}
                onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                placeholder="Ex: Mathematiques, Informatique..."
                className="input w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Modules assignes</label>
            <div className="bg-gray-100 rounded-xl p-3 max-h-48 overflow-y-auto">
              {modules.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-2">Aucun module disponible</p>
              ) : (
                <div className="space-y-2">
                  {modules.map(module => (
                    <label key={module.id} className="flex items-center gap-2 p-2 hover:bg-white rounded-xl cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.moduleIds.includes(module.id)}
                        onChange={() => toggleModule(module.id)}
                        className="rounded-lg bg-gray-100 border-0 text-primary-500 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{module.code} - {module.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">{formData.moduleIds.length} module(s) selectionne(s)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              className="input w-full"
            >
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="btn-primary flex-1"
            >
              {pedago ? 'Enregistrer' : 'Ajouter'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-6"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipe Pedagogique</h1>
          <p className="text-gray-500">{stats.total} membre(s) actif(s)</p>
        </div>
        <button
          onClick={() => { setEditingPedago(null); setShowAddModal(true); }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={18} strokeWidth={1.75} />
          Ajouter un membre
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total" value={stats.total} color="blue" />
        <StatCard icon={GraduationCap} label="Enseignants" value={stats.teachers} color="green" />
        <StatCard icon={Award} label="Coordinateurs" value={stats.coordinators} color="purple" />
        <StatCard icon={UserCheck} label="Tuteurs" value={stats.tutors} color="orange" />
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-2xl p-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[250px] relative">
            <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full pl-10"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="input"
          >
            <option value="all">Tous les roles</option>
            {ROLES.map(role => (
              <option key={role.id} value={role.id}>{role.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

      {filteredTeam.length === 0 && (
        <div className="bg-gray-50 rounded-2xl p-12 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.75} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun membre trouve</h3>
          <p className="text-gray-500 mb-4">Commencez par ajouter des membres a votre equipe pedagogique.</p>
          <button
            onClick={() => { setEditingPedago(null); setShowAddModal(true); }}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus size={18} strokeWidth={1.75} />
            Ajouter un membre
          </button>
        </div>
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
