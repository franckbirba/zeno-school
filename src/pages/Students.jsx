import React, { useState, useEffect } from 'react';
import {
  Search, Plus, Download, Eye, Edit2, MoreVertical,
  GraduationCap, Mail, Phone, MapPin, Calendar,
  AlertTriangle, CheckCircle, X, Target,
  BookOpen, ExternalLink
} from 'lucide-react';
import { LoadingSpinner } from '../components/ui';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { exportStudentsToExcel } from '../utils/exportUtils';
import PedagogicalRecord from './PedagogicalRecord';

function StatusBadge({ status }) {
  const config = {
    active: { label: 'Actif', class: 'bg-emerald-500/10 text-emerald-600' },
    inactive: { label: 'Inactif', class: 'bg-gray-100 text-gray-600' },
    suspended: { label: 'Suspendu', class: 'bg-red-500/10 text-red-600' },
  };
  const { label, class: className } = config[status] || config.inactive;
  return <span className={`px-2 py-1 text-xs font-medium rounded-lg ${className}`}>{label}</span>;
}

function TuitionBadge({ status }) {
  const config = {
    paid: { label: 'Soldé', class: 'bg-emerald-500/10 text-emerald-600' },
    partial: { label: 'Partiel', class: 'bg-amber-500/10 text-amber-600' },
    late: { label: 'En retard', class: 'bg-red-500/10 text-red-600' },
  };
  const { label, class: className } = config[status] || config.late;
  return <span className={`px-2 py-1 text-xs font-medium rounded-lg ${className}`}>{label}</span>;
}

function StudentCard({ student, onClick }) {
  return (
    <div
      onClick={() => onClick(student)}
      className="p-5 rounded-2xl bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center text-white font-semibold">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-gray-900">{student.firstName} {student.lastName}</h3>
            <StatusBadge status={student.status} />
          </div>
          <p className="text-sm text-gray-500 mb-2">{student.matricule}</p>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <GraduationCap size={14} />
            {student.promoName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-200/50">
        <div className="text-center">
          <p className="text-xl font-semibold text-primary-500">{student.gpa.toFixed(2)}</p>
          <p className="text-xs text-gray-400">GPA</p>
        </div>
        <div className="text-center">
          <p className={`text-xl font-semibold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
            {student.attendanceRate}%
          </p>
          <p className="text-xs text-gray-400">Présence</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-semibold text-gray-900">{student.credits}</p>
          <p className="text-xs text-gray-400">Crédits</p>
        </div>
      </div>
    </div>
  );
}

function StudentRow({ student, onClick }) {
  return (
    <tr onClick={() => onClick(student)} className="hover:bg-gray-50 cursor-pointer transition-colors">
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center text-white text-sm font-medium">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div>
            <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
            <p className="text-sm text-gray-400">{student.matricule}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-gray-600">{student.promoName}</td>
      <td className="px-4 py-4 text-center font-semibold text-primary-500">{student.gpa.toFixed(2)}</td>
      <td className="px-4 py-4 text-center">
        <span className={`font-semibold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
          {student.attendanceRate}%
        </span>
      </td>
      <td className="px-4 py-4 text-center text-gray-600">{student.credits}/{student.totalCredits}</td>
      <td className="px-4 py-4 text-center"><TuitionBadge status={student.tuitionStatus} /></td>
      <td className="px-4 py-4 text-center"><StatusBadge status={student.status} /></td>
      <td className="px-4 py-4">
        <div className="flex items-center justify-end gap-1">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Eye size={16} className="text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Edit2 size={16} className="text-gray-400" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical size={16} className="text-gray-400" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function AddEditStudentModal({ student, onClose, onSave }) {
  const { promotions } = useApiStore();
  const [formData, setFormData] = useState(student || {
    firstName: '', lastName: '', email: '', phone: '', address: '', birthDate: '',
    promotionId: '', status: 'active', tuitionTotal: 3000000, tuitionPaid: 0,
    tuitionStatus: 'late', emergencyContact: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {student ? 'Modifier l\'étudiant' : 'Nouvel étudiant'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Informations personnelles</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Prénom</label>
                  <input type="text" required value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)} className="input" placeholder="Jean" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Nom</label>
                  <input type="text" required value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)} className="input" placeholder="Kouassi" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Email</label>
                  <input type="email" required value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)} className="input" placeholder="jean@epitech.ci" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Téléphone</label>
                  <input type="tel" required value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)} className="input" placeholder="+225 07 00 00 00" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Date de naissance</label>
                  <input type="date" required value={formData.birthDate}
                    onChange={(e) => handleChange('birthDate', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Promotion</label>
                  <select required value={formData.promotionId}
                    onChange={(e) => handleChange('promotionId', e.target.value)} className="select">
                    <option value="">Sélectionner</option>
                    {promotions.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-gray-600 mb-1.5">Adresse</label>
                  <input type="text" required value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)} className="input" placeholder="Cocody, Abidjan" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-gray-600 mb-1.5">Contact d'urgence</label>
                  <input type="text" required value={formData.emergencyContact}
                    onChange={(e) => handleChange('emergencyContact', e.target.value)} className="input" placeholder="Nom et téléphone" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-4">Académique et financier</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Statut</label>
                  <select value={formData.status} onChange={(e) => handleChange('status', e.target.value)} className="select">
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                    <option value="suspended">Suspendu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Scolarité totale (FCFA)</label>
                  <input type="number" value={formData.tuitionTotal}
                    onChange={(e) => handleChange('tuitionTotal', parseInt(e.target.value))} className="input" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Montant payé (FCFA)</label>
                  <input type="number" value={formData.tuitionPaid}
                    onChange={(e) => handleChange('tuitionPaid', parseInt(e.target.value))} className="input" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1.5">Statut paiement</label>
                  <select value={formData.tuitionStatus} onChange={(e) => handleChange('tuitionStatus', e.target.value)} className="select">
                    <option value="paid">Soldé</option>
                    <option value="partial">Partiel</option>
                    <option value="late">En retard</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </form>

        <div className="p-6 flex items-center justify-end gap-3 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button onClick={handleSubmit} className="btn-primary">
            {student ? 'Enregistrer' : 'Créer'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StudentDetailModal({ student, onClose, onEdit, onViewProfile }) {
  const { getProjectsByStudent } = useAppStore();
  const [activeTab, setActiveTab] = React.useState('overview');
  if (!student) return null;

  const formatCurrency = (amount) => new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  const studentProjects = getProjectsByStudent(student.id);

  const tabs = [
    { id: 'overview', label: 'Aperçu', icon: Eye },
    { id: 'projects', label: 'Projets', icon: Target, count: studentProjects.length },
    { id: 'pedagogical', label: 'Pédagogique', icon: BookOpen },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header with gradient */}
        <div className="relative h-28 bg-gradient-to-r from-primary-500 to-primary-600">
          <button onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors">
            <X size={20} />
          </button>
          <div className="absolute -bottom-10 left-6">
            <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-lg">
              {student.firstName[0]}{student.lastName[0]}
            </div>
          </div>
        </div>

        {/* Info + Tabs */}
        <div className="px-6 pt-14 pb-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{student.firstName} {student.lastName}</h2>
              <p className="text-gray-500">{student.matricule} · {student.promoName}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={student.status} />
              <TuitionBadge status={student.tuitionStatus} />
            </div>
          </div>

          <div className="flex gap-1">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeTab === tab.id ? 'bg-primary-500/10 text-primary-600' : 'text-gray-500 hover:bg-gray-100'
                }`}>
                <tab.icon size={16} />
                {tab.label}
                {tab.count !== undefined && (
                  <span className={`px-1.5 py-0.5 rounded-md text-xs ${activeTab === tab.id ? 'bg-primary-500/20' : 'bg-gray-200'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 bg-primary-50 rounded-2xl text-center">
                  <p className="text-2xl font-bold text-primary-600">{student.gpa.toFixed(2)}</p>
                  <p className="text-sm text-primary-600/70">GPA</p>
                </div>
                <div className="p-4 bg-emerald-50 rounded-2xl text-center">
                  <p className="text-2xl font-bold text-emerald-600">{student.attendanceRate}%</p>
                  <p className="text-sm text-emerald-600/70">Présence</p>
                </div>
                <div className="p-4 bg-violet-50 rounded-2xl text-center">
                  <p className="text-2xl font-bold text-violet-600">{student.credits}</p>
                  <p className="text-sm text-violet-600/70">Crédits</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-2xl text-center">
                  <p className="text-2xl font-bold text-amber-600">{Math.round((student.credits / student.totalCredits) * 100)}%</p>
                  <p className="text-sm text-amber-600/70">Progression</p>
                </div>
              </div>

              {/* Info Sections */}
              <div className="grid grid-cols-2 gap-6">
                <div className="p-5 bg-gray-50 rounded-2xl">
                  <h3 className="font-medium text-gray-900 mb-4">Contact</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3 text-gray-600">
                      <Mail size={16} className="text-gray-400" /> {student.email}
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <Phone size={16} className="text-gray-400" /> {student.phone}
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <MapPin size={16} className="text-gray-400" /> {student.address}
                    </div>
                    <div className="flex items-center gap-3 text-gray-600">
                      <Calendar size={16} className="text-gray-400" />
                      Né(e) le {new Date(student.birthDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>

                <div className="p-5 bg-gray-50 rounded-2xl">
                  <h3 className="font-medium text-gray-900 mb-4">Finance</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Scolarité</span>
                      <span className="font-medium">{formatCurrency(student.tuitionTotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Payé</span>
                      <span className="font-medium text-emerald-600">{formatCurrency(student.tuitionPaid)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Reste</span>
                      <span className={`font-medium ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                        {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                      </span>
                    </div>
                    <div className="pt-3 mt-3 border-t border-gray-200">
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${(student.tuitionPaid / student.tuitionTotal) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="p-5 bg-red-50 rounded-2xl">
                <h3 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <AlertTriangle size={16} className="text-red-500" />
                  Contact d'urgence
                </h3>
                <p className="text-sm text-gray-600">{student.emergencyContact}</p>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-4">
              {studentProjects.length > 0 ? (
                studentProjects.map(project => (
                  <div key={project.id} className="p-5 bg-gray-50 rounded-2xl">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{project.name}</h4>
                      {project.status === 'completed' && (
                        <span className="px-2 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-xs font-medium flex items-center gap-1">
                          <CheckCircle size={12} /> Terminé
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{project.description}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <Target size={40} className="mx-auto mb-3" />
                  <p>Aucun projet</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pedagogical' && (
            <PedagogicalRecord studentId={student._id || student.id} studentName={`${student.firstName} ${student.lastName}`} />
          )}
        </div>

        {/* Footer */}
        <div className="p-6 flex items-center justify-between border-t border-gray-100">
          <button onClick={onClose} className="btn-secondary">Fermer</button>
          <div className="flex gap-2">
            {student.candidateId && (
              <button className="btn-secondary flex items-center gap-2">
                <ExternalLink size={16} /> CRM
              </button>
            )}
            <button onClick={onEdit} className="btn-secondary">Modifier</button>
            <button onClick={() => { onViewProfile?.(student._id || student.id); onClose(); }} className="btn-primary">
              Profil complet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Students({ onViewProfile }) {
  const { students, promotions, loading, errors, fetchStudents, fetchPromotions, addStudent, updateStudent } = useApiStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPromo, setFilterPromo] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('table');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  useEffect(() => { fetchStudents(); fetchPromotions(); }, [fetchStudents, fetchPromotions]);

  const handleSaveStudent = async (formData) => {
    try {
      if (editingStudent) {
        await updateStudent(editingStudent._id || editingStudent.id, formData);
      } else {
        const promoName = promotions.find(p => p.id === formData.promotionId)?.name || '';
        await addStudent({ ...formData, matricule: `EPT${Date.now().toString().slice(-6)}`, promoName, gpa: 0, credits: 0, totalCredits: 180, attendanceRate: 100 });
      }
      setShowAddModal(false);
      setEditingStudent(null);
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleEdit = (student) => { setEditingStudent(student); setShowAddModal(true); setSelectedStudent(null); };

  const filteredStudents = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule} ${s.email}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPromo = filterPromo === 'all' || String(s.promotionId) === String(filterPromo);
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    return matchSearch && matchPromo && matchStatus;
  });

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => { setCurrentPage(1); }, [searchTerm, filterPromo, filterStatus]);

  if (loading.students && students.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Chargement...</p>
        </div>
      </div>
    );
  }

  if (errors.students) {
    return (
      <div className="max-w-md mx-auto p-6 bg-red-50 rounded-2xl text-center">
        <p className="text-red-600 mb-4">{errors.students}</p>
        <button onClick={() => fetchStudents()} className="btn-primary">Réessayer</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-1">Étudiants</h1>
          <p className="text-gray-500 mt-1">{students.length} inscrits</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportStudentsToExcel(filteredStudents)} className="btn-secondary flex items-center gap-2">
            <Download size={18} /> Exporter
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Ajouter
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[280px] relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Rechercher..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} className="input pl-11" />
        </div>
        <select value={filterPromo} onChange={(e) => setFilterPromo(e.target.value)} className="select w-auto">
          <option value="all">Toutes les promotions</option>
          {promotions.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select w-auto">
          <option value="all">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
          <option value="suspended">Suspendu</option>
        </select>
        <div className="flex bg-gray-100 rounded-xl p-1">
          <button onClick={() => setViewMode('table')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'table' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
            Liste
          </button>
          <button onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
            Grille
          </button>
        </div>
      </div>

      {/* Results info */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{filteredStudents.length} résultat(s)</span>
        <div className="flex items-center gap-2">
          <span>Par page:</span>
          <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="select w-auto py-1.5">
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* Table / Grid */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Promotion</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">GPA</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Présence</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Crédits</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Paiement</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedStudents.map(student => (
                <StudentRow key={student._id || student.id} student={student} onClick={setSelectedStudent} />
              ))}
            </tbody>
          </table>
          {filteredStudents.length === 0 && <div className="p-12 text-center text-gray-400">Aucun étudiant</div>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedStudents.map(student => (
            <StudentCard key={student._id || student.id} student={student} onClick={setSelectedStudent} />
          ))}
          {filteredStudents.length === 0 && <div className="col-span-full p-12 text-center text-gray-400">Aucun étudiant</div>}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-sm">Premier</button>
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-sm">Préc.</button>
          <span className="px-4 py-2 text-sm text-gray-600">{currentPage} / {totalPages}</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-sm">Suiv.</button>
          <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}
            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-sm">Dernier</button>
        </div>
      )}

      {showAddModal && <AddEditStudentModal student={editingStudent} onClose={() => { setShowAddModal(false); setEditingStudent(null); }} onSave={handleSaveStudent} />}
      {selectedStudent && <StudentDetailModal student={selectedStudent} onClose={() => setSelectedStudent(null)} onEdit={() => handleEdit(selectedStudent)} onViewProfile={onViewProfile} />}
    </div>
  );
}
