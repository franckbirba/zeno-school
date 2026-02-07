import React, { useState, useEffect } from 'react';
import {
  Search, Plus, Download, Eye, Edit2, MoreVertical,
  GraduationCap, Mail, Phone, MapPin, Calendar,
  AlertTriangle, CheckCircle, X, Target,
  BookOpen, ExternalLink, Users
} from 'lucide-react';
import {
  LoadingSpinner,
  Modal,
  Button,
  IconButton,
  SearchInput,
  Select,
  Input,
  FormField,
  Badge,
  EmptyState,
  SimplePagination
} from '../components/ui';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { exportStudentsToExcel } from '../utils/exportUtils';
import PedagogicalRecord from './PedagogicalRecord';

function StatusBadge({ status }) {
  const config = {
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
    suspended: { label: 'Suspendu', variant: 'error' },
  };
  const { label, variant } = config[status] || config.inactive;
  return <Badge variant={variant}>{label}</Badge>;
}

function TuitionBadge({ status }) {
  const config = {
    paid: { label: 'Solde', variant: 'success' },
    partial: { label: 'Partiel', variant: 'warning' },
    late: { label: 'En retard', variant: 'error' },
  };
  const { label, variant } = config[status] || config.late;
  return <Badge variant={variant}>{label}</Badge>;
}

function StudentCard({ student, onClick }) {
  return (
    <div
      onClick={() => onClick(student)}
      className="py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors px-4 -mx-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-gray-900 flex items-center justify-center text-white text-xs font-medium">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-0.5">
            <h3 className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</h3>
            <StatusBadge status={student.status} />
          </div>
          <p className="text-xs text-gray-400 mb-1">{student.matricule}</p>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <GraduationCap size={12} strokeWidth={1.5} />
            {student.promoName}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-4 pt-3 border-t border-gray-100">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">GPA</p>
          <p className="text-base font-semibold text-gray-900">{student.gpa.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Presence</p>
          <p className={`text-base font-semibold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
            {student.attendanceRate}%
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Credits</p>
          <p className="text-base font-semibold text-gray-900">{student.credits}</p>
        </div>
      </div>
    </div>
  );
}

function StudentRow({ student, onClick }) {
  return (
    <tr onClick={() => onClick(student)} className="hover:bg-gray-50 cursor-pointer transition-colors">
      <td className="px-3 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center text-white text-xs font-medium">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
            <p className="text-xs text-gray-400">{student.matricule}</p>
          </div>
        </div>
      </td>
      <td className="px-3 py-3 text-sm text-gray-600">{student.promoName}</td>
      <td className="px-3 py-3 text-center text-sm font-medium text-gray-900">{student.gpa.toFixed(2)}</td>
      <td className="px-3 py-3 text-center">
        <span className={`text-sm font-medium ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
          {student.attendanceRate}%
        </span>
      </td>
      <td className="px-3 py-3 text-center text-sm text-gray-600">{student.credits}/{student.totalCredits}</td>
      <td className="px-3 py-3 text-center"><TuitionBadge status={student.tuitionStatus} /></td>
      <td className="px-3 py-3 text-center"><StatusBadge status={student.status} /></td>
      <td className="px-3 py-3">
        <div className="flex items-center justify-end gap-0.5">
          <IconButton icon={Eye} size="sm" />
          <IconButton icon={Edit2} size="sm" />
          <IconButton icon={MoreVertical} size="sm" />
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
    <Modal
      isOpen={true}
      onClose={onClose}
      title={student ? 'Modifier l\'etudiant' : 'Nouvel etudiant'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {student ? 'Enregistrer' : 'Creer'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-4">Informations personnelles</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Prenom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Jean"
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Kouassi"
              />
            </FormField>
            <FormField label="Email" required>
              <Input
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="jean@epitech.ci"
              />
            </FormField>
            <FormField label="Telephone" required>
              <Input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+225 07 00 00 00"
              />
            </FormField>
            <FormField label="Date de naissance" required>
              <Input
                type="date"
                required
                value={formData.birthDate}
                onChange={(e) => handleChange('birthDate', e.target.value)}
              />
            </FormField>
            <FormField label="Promotion" required>
              <Select
                required
                value={formData.promotionId}
                onChange={(e) => handleChange('promotionId', e.target.value)}
              >
                <option value="">Selectionner</option>
                {promotions.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
              </Select>
            </FormField>
            <FormField label="Adresse" required className="col-span-2">
              <Input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Cocody, Abidjan"
              />
            </FormField>
            <FormField label="Contact d'urgence" required className="col-span-2">
              <Input
                type="text"
                required
                value={formData.emergencyContact}
                onChange={(e) => handleChange('emergencyContact', e.target.value)}
                placeholder="Nom et telephone"
              />
            </FormField>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-4">Academique et financier</h3>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Statut">
              <Select value={formData.status} onChange={(e) => handleChange('status', e.target.value)}>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="suspended">Suspendu</option>
              </Select>
            </FormField>
            <FormField label="Scolarite totale (FCFA)">
              <Input
                type="number"
                value={formData.tuitionTotal}
                onChange={(e) => handleChange('tuitionTotal', parseInt(e.target.value))}
              />
            </FormField>
            <FormField label="Montant paye (FCFA)">
              <Input
                type="number"
                value={formData.tuitionPaid}
                onChange={(e) => handleChange('tuitionPaid', parseInt(e.target.value))}
              />
            </FormField>
            <FormField label="Statut paiement">
              <Select value={formData.tuitionStatus} onChange={(e) => handleChange('tuitionStatus', e.target.value)}>
                <option value="paid">Solde</option>
                <option value="partial">Partiel</option>
                <option value="late">En retard</option>
              </Select>
            </FormField>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function StudentDetailModal({ student, onClose, onEdit, onViewProfile }) {
  const { getProjectsByStudent } = useAppStore();
  const [activeTab, setActiveTab] = React.useState('overview');
  if (!student) return null;

  const formatCurrency = (amount) => new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  const studentProjects = getProjectsByStudent(student.id);

  const tabs = [
    { id: 'overview', label: 'Apercu', icon: Eye },
    { id: 'projects', label: 'Projets', icon: Target, count: studentProjects.length },
    { id: 'pedagogical', label: 'Pedagogique', icon: BookOpen },
  ];

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gray-900 flex items-center justify-center text-white text-lg font-medium">
              {student.firstName[0]}{student.lastName[0]}
            </div>
            <div>
              <h2 className="text-base font-medium text-gray-900">{student.firstName} {student.lastName}</h2>
              <p className="text-sm text-gray-500">{student.matricule} - {student.promoName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={student.status} />
            <TuitionBadge status={student.tuitionStatus} />
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-2 border-b border-gray-100">
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-sm font-medium transition-colors flex items-center gap-1.5 border-b-2 -mb-px ${
                  activeTab === tab.id ? 'border-gray-900 text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}>
                <tab.icon size={14} strokeWidth={1.5} />
                {tab.label}
                {tab.count !== undefined && (
                  <span className="text-xs text-gray-400">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-4 gap-6">
                <div className="py-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">GPA</p>
                  <p className="text-xl font-semibold text-gray-900 mt-0.5">{student.gpa.toFixed(2)}</p>
                </div>
                <div className="py-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Presence</p>
                  <p className={`text-xl font-semibold mt-0.5 ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
                    {student.attendanceRate}%
                  </p>
                </div>
                <div className="py-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Credits</p>
                  <p className="text-xl font-semibold text-gray-900 mt-0.5">{student.credits}</p>
                </div>
                <div className="py-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Progression</p>
                  <p className="text-xl font-semibold text-gray-900 mt-0.5">{Math.round((student.credits / student.totalCredits) * 100)}%</p>
                </div>
              </div>

              {/* Info Sections */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs text-gray-400 uppercase tracking-wide mb-3">Contact</h3>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center gap-2.5 text-gray-600">
                      <Mail size={14} strokeWidth={1.5} className="text-gray-400" /> {student.email}
                    </div>
                    <div className="flex items-center gap-2.5 text-gray-600">
                      <Phone size={14} strokeWidth={1.5} className="text-gray-400" /> {student.phone}
                    </div>
                    <div className="flex items-center gap-2.5 text-gray-600">
                      <MapPin size={14} strokeWidth={1.5} className="text-gray-400" /> {student.address}
                    </div>
                    <div className="flex items-center gap-2.5 text-gray-600">
                      <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
                      Ne(e) le {new Date(student.birthDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs text-gray-400 uppercase tracking-wide mb-3">Finance</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Scolarite</span>
                      <span className="font-medium text-gray-900">{formatCurrency(student.tuitionTotal)}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Paye</span>
                      <span className="font-medium text-emerald-600">{formatCurrency(student.tuitionPaid)}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-500">Reste</span>
                      <span className={`font-medium ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                        {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                      </span>
                    </div>
                    <div className="pt-2 mt-2 border-t border-gray-100">
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gray-900 rounded-full"
                          style={{ width: `${(student.tuitionPaid / student.tuitionTotal) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="py-3 border-t border-gray-100">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={14} strokeWidth={1.5} className="text-amber-500 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Contact d'urgence</p>
                    <p className="text-sm text-gray-600 mt-0.5">{student.emergencyContact}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-1">
              {studentProjects.length > 0 ? (
                studentProjects.map(project => (
                  <div key={project.id} className="py-4 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="text-sm font-medium text-gray-900">{project.name}</h4>
                      {project.status === 'completed' && (
                        <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                          <CheckCircle size={12} strokeWidth={1.5} /> Termine
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{project.description}</p>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <Target size={32} strokeWidth={1.5} className="mx-auto text-gray-300 mb-2" />
                  <p className="text-sm text-gray-500">Aucun projet</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pedagogical' && (
            <PedagogicalRecord studentId={student._id || student.id} studentName={`${student.firstName} ${student.lastName}`} />
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
          <Button variant="secondary" onClick={onClose}>Fermer</Button>
          <div className="flex items-center gap-2">
            {student.candidateId && (
              <Button variant="secondary" icon={ExternalLink}>CRM</Button>
            )}
            <Button variant="secondary" onClick={onEdit}>Modifier</Button>
            <Button variant="primary-solid" onClick={() => { onViewProfile?.(student._id || student.id); onClose(); }}>
              Profil complet
            </Button>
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
          <p className="text-sm text-gray-500">Chargement...</p>
        </div>
      </div>
    );
  }

  if (errors.students) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-red-600 mb-4">{errors.students}</p>
        <Button variant="primary-solid" onClick={() => fetchStudents()}>Reessayer</Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium text-gray-900">Etudiants</h1>
          <p className="text-sm text-gray-500 mt-0.5">{students.length} inscrits</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Download} onClick={() => exportStudentsToExcel(filteredStudents)}>
            Exporter
          </Button>
          <Button variant="primary-solid" icon={Plus} onClick={() => setShowAddModal(true)}>
            Ajouter
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher..."
          className="w-72"
        />
        <Select
          value={filterPromo}
          onChange={(e) => setFilterPromo(e.target.value)}
          className="w-auto"
        >
          <option value="all">Toutes les promotions</option>
          {promotions.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
        </Select>
        <Select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-auto"
        >
          <option value="all">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="inactive">Inactif</option>
          <option value="suspended">Suspendu</option>
        </Select>
        <div className="flex bg-gray-50 rounded-lg p-0.5">
          <button onClick={() => setViewMode('table')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'table' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
            Liste
          </button>
          <button onClick={() => setViewMode('grid')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}>
            Grille
          </button>
        </div>
      </div>

      {/* Results info */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>{filteredStudents.length} resultat(s)</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Par page:</span>
          <Select
            value={itemsPerPage}
            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
            className="w-auto py-1.5"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </Select>
        </div>
      </div>

      {/* Table / Grid */}
      {viewMode === 'table' ? (
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Etudiant</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Promotion</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">GPA</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Presence</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Credits</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Paiement</th>
                <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Statut</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {paginatedStudents.map(student => (
                <StudentRow key={student._id || student.id} student={student} onClick={setSelectedStudent} />
              ))}
            </tbody>
          </table>
          {filteredStudents.length === 0 && (
            <div className="py-12 text-center bg-white">
              <Users size={32} strokeWidth={1.5} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">Aucun etudiant</p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedStudents.map(student => (
            <div key={student._id || student.id} className="border border-gray-100 rounded-lg bg-white p-4">
              <StudentCard student={student} onClick={setSelectedStudent} />
            </div>
          ))}
          {filteredStudents.length === 0 && (
            <div className="col-span-full py-12 text-center">
              <Users size={32} strokeWidth={1.5} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">Aucun etudiant</p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center">
          <SimplePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {showAddModal && <AddEditStudentModal student={editingStudent} onClose={() => { setShowAddModal(false); setEditingStudent(null); }} onSave={handleSaveStudent} />}
      {selectedStudent && <StudentDetailModal student={selectedStudent} onClose={() => setSelectedStudent(null)} onEdit={() => handleEdit(selectedStudent)} onViewProfile={onViewProfile} />}
    </div>
  );
}
