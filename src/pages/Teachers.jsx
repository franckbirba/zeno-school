import React, { useState } from 'react';
import {
  Search, Filter, Plus, Download, Eye, Edit2, MoreVertical, X,
  Mail, Phone, Calendar, DollarSign, Star, Award, Clock,
  FileText, Trash2, Upload, CheckCircle, AlertCircle, Users,
  BookOpen, TrendingUp, MapPin, Briefcase, ChevronRight, ChevronDown
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

// Badge Components
function StatusBadge({ status }) {
  const styles = {
    active: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-700',
  };

  const labels = {
    active: 'Actif',
    inactive: 'Inactif',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function AvailabilityBadge({ availability }) {
  const styles = {
    available: 'bg-emerald-100 text-emerald-700',
    busy: 'bg-amber-100 text-amber-700',
    unavailable: 'bg-red-100 text-red-700',
  };

  const labels = {
    available: 'Disponible',
    busy: 'Occupé',
    unavailable: 'Indisponible',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[availability]}`}>
      {labels[availability]}
    </span>
  );
}

function ContractTypeBadge({ type }) {
  const styles = {
    vacation: 'bg-blue-100 text-blue-700',
    cdi: 'bg-purple-100 text-purple-700',
    cdd: 'bg-indigo-100 text-indigo-700',
    freelance: 'bg-violet-100 text-violet-700',
  };

  const labels = {
    vacation: 'Vacation',
    cdi: 'CDI',
    cdd: 'CDD',
    freelance: 'Freelance',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[type]}`}>
      {labels[type]}
    </span>
  );
}

// Teacher Card Component
function TeacherCard({ teacher, onClick }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  return (
    <div
      onClick={() => onClick(teacher)}
      className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:shadow-gray-100/50 hover:border-primary-200 transition-all cursor-pointer"
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-500/25">
          {teacher.firstName[0]}{teacher.lastName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-gray-900">{teacher.firstName} {teacher.lastName}</h3>
            <StatusBadge status={teacher.status} />
          </div>
          <p className="text-sm text-gray-500 mb-2">{teacher.email}</p>
          <div className="flex items-center gap-2">
            <ContractTypeBadge type={teacher.contractType} />
            <AvailabilityBadge availability={teacher.availability} />
          </div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex flex-wrap gap-1">
          {teacher.specialties.slice(0, 3).map((spec, index) => (
            <span key={index} className="px-2 py-1 bg-primary-50 text-primary-600 rounded-lg text-xs font-medium">
              {spec}
            </span>
          ))}
          {teacher.specialties.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
              +{teacher.specialties.length - 3}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Star size={14} className="text-amber-500" />
            <p className="text-lg font-bold text-amber-600">{teacher.averageRating.toFixed(1)}</p>
          </div>
          <p className="text-xs text-gray-500">Note</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-primary-600">{teacher.totalHoursCompleted}h</p>
          <p className="text-xs text-gray-500">Réalisées</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-gray-900">{formatCurrency(teacher.hourlyRate)}/h</p>
          <p className="text-xs text-gray-500">Taux</p>
        </div>
      </div>
    </div>
  );
}

// Teacher Detail Modal
function TeacherDetailModal({ teacher, onClose, onEdit }) {
  const [activeTab, setActiveTab] = useState('info');
  const { students } = useAppStore();

  if (!teacher) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  const tabs = [
    { id: 'info', label: 'Informations', icon: Users },
    { id: 'specialties', label: 'Spécialités', icon: BookOpen },
    { id: 'interventions', label: 'Interventions', icon: Calendar },
    { id: 'payments', label: 'Rémunération', icon: DollarSign },
    { id: 'evaluations', label: 'Évaluations', icon: Star },
    { id: 'documents', label: 'Documents', icon: FileText },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-violet-600 to-purple-600" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors"
          >
            <X size={20} />
          </button>
          <div className="absolute -bottom-12 left-6 flex items-end gap-4">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-xl">
              {teacher.firstName[0]}{teacher.lastName[0]}
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="p-6 pt-16">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{teacher.firstName} {teacher.lastName}</h2>
              <p className="text-gray-500">{teacher.email}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={teacher.status} />
              <AvailabilityBadge availability={teacher.availability} />
              <ContractTypeBadge type={teacher.contractType} />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-5 gap-4 mb-6">
            <div className="p-4 bg-amber-50 rounded-2xl text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star size={18} className="text-amber-500" />
                <p className="text-2xl font-bold text-amber-600">{teacher.averageRating.toFixed(2)}</p>
              </div>
              <p className="text-sm text-amber-700">Note moyenne</p>
            </div>
            <div className="p-4 bg-primary-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-primary-600">{teacher.totalHoursPlanned}h</p>
              <p className="text-sm text-primary-700">Heures planifiées</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-emerald-600">{teacher.totalHoursCompleted}h</p>
              <p className="text-sm text-emerald-700">Heures réalisées</p>
            </div>
            <div className="p-4 bg-violet-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-violet-600">{teacher.interventions?.length || 0}</p>
              <p className="text-sm text-violet-700">Interventions</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl text-center">
              <p className="text-2xl font-bold text-gray-900">{teacher.evaluations?.length || 0}</p>
              <p className="text-sm text-gray-700">Évaluations</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 mb-6">
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap border-b-2 ${
                    activeTab === tab.id
                      ? 'text-primary-600 border-primary-600'
                      : 'text-gray-500 border-transparent hover:text-gray-700'
                  }`}
                >
                  <tab.icon size={16} />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="p-5 bg-gray-50 rounded-2xl">
                  <h3 className="font-semibold text-gray-900 mb-4">Informations de contact</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail size={18} className="text-gray-400" />
                      <span className="text-gray-600">{teacher.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone size={18} className="text-gray-400" />
                      <span className="text-gray-600">{teacher.phone}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar size={18} className="text-gray-400" />
                      <span className="text-gray-600">
                        Embauché le {new Date(teacher.hireDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 bg-gray-50 rounded-2xl">
                  <h3 className="font-semibold text-gray-900 mb-4">Informations contractuelles</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Type de contrat</span>
                      <ContractTypeBadge type={teacher.contractType} />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Taux horaire</span>
                      <span className="font-medium text-gray-900">{formatCurrency(teacher.hourlyRate)}/h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Disponibilité</span>
                      <AvailabilityBadge availability={teacher.availability} />
                    </div>
                  </div>
                </div>
              </div>

              {teacher.bio && (
                <div className="p-5 bg-gradient-to-r from-primary-50 to-violet-50 rounded-2xl">
                  <h3 className="font-semibold text-gray-900 mb-2">Biographie</h3>
                  <p className="text-gray-600 leading-relaxed">{teacher.bio}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'specialties' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {teacher.specialties.map((spec, index) => (
                  <div
                    key={index}
                    className="px-4 py-2.5 bg-gradient-to-br from-primary-50 to-violet-50 border border-primary-200 rounded-xl text-primary-700 font-medium text-sm"
                  >
                    {spec}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'interventions' && (
            <div className="space-y-4">
              {teacher.interventions && teacher.interventions.length > 0 ? (
                teacher.interventions.map(intervention => (
                  <div
                    key={intervention.id}
                    className="p-4 bg-white border border-gray-200 rounded-xl hover:border-primary-200 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-gray-900">{intervention.moduleName}</h4>
                          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                            intervention.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {intervention.status === 'completed' ? 'Réalisée' : 'Planifiée'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar size={14} />
                            {new Date(intervention.date).toLocaleDateString('fr-FR')}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {intervention.hours}h
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Calendar size={48} className="mx-auto mb-3 text-gray-300" />
                  <p>Aucune intervention enregistrée</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-primary-50 rounded-2xl">
                  <p className="text-sm text-primary-700 mb-1">Heures réalisées (total)</p>
                  <p className="text-3xl font-bold text-primary-600">{teacher.totalHoursCompleted}h</p>
                </div>
                <div className="p-5 bg-emerald-50 rounded-2xl">
                  <p className="text-sm text-emerald-700 mb-1">Montant total estimé</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    {formatCurrency(teacher.totalHoursCompleted * teacher.hourlyRate)}
                  </p>
                </div>
              </div>

              <div className="p-5 bg-gray-50 rounded-2xl">
                <h3 className="font-semibold text-gray-900 mb-4">Détail des heures</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Taux horaire</span>
                    <span className="font-medium text-gray-900">{formatCurrency(teacher.hourlyRate)}/h</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Heures planifiées</span>
                    <span className="font-medium text-gray-900">{teacher.totalHoursPlanned}h</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Heures réalisées</span>
                    <span className="font-medium text-emerald-600">{teacher.totalHoursCompleted}h</span>
                  </div>
                  <div className="flex justify-between text-sm pt-3 border-t border-gray-200">
                    <span className="text-gray-500">Heures restantes</span>
                    <span className="font-medium text-gray-900">
                      {teacher.totalHoursPlanned - teacher.totalHoursCompleted}h
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'evaluations' && (
            <div className="space-y-4">
              {teacher.evaluations && teacher.evaluations.length > 0 ? (
                teacher.evaluations.map(evaluation => {
                  const student = students.find(s => s.id === evaluation.studentId);
                  return (
                    <div
                      key={evaluation.id}
                      className="p-5 bg-white border border-gray-200 rounded-xl"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
                            {student ? `${student.firstName[0]}${student.lastName[0]}` : '?'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {student ? `${student.firstName} ${student.lastName}` : 'Étudiant anonyme'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(evaluation.date).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star size={18} className="text-amber-500 fill-amber-500" />
                          <span className="text-lg font-bold text-amber-600">{evaluation.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-3 mb-3">
                        {Object.entries(evaluation.criteria).map(([key, value]) => (
                          <div key={key} className="text-center p-2 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-500 capitalize">{key}</p>
                            <p className="text-sm font-semibold text-gray-900">{value}/5</p>
                          </div>
                        ))}
                      </div>

                      {evaluation.comment && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600 italic">"{evaluation.comment}"</p>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Star size={48} className="mx-auto mb-3 text-gray-300" />
                  <p>Aucune évaluation disponible</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-3">
              {teacher.documents && teacher.documents.length > 0 ? (
                teacher.documents.map(doc => (
                  <div
                    key={doc.id}
                    className="p-4 bg-white border border-gray-200 rounded-xl hover:border-primary-200 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center">
                        <FileText size={20} className="text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{doc.name}</p>
                        <p className="text-sm text-gray-500">
                          Ajouté le {new Date(doc.uploadedAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Eye size={18} className="text-gray-500" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Download size={18} className="text-gray-500" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <FileText size={48} className="mx-auto mb-3 text-gray-300" />
                  <p>Aucun document disponible</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
          >
            Fermer
          </button>
          <div className="flex gap-2">
            <button
              onClick={onEdit}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Modifier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Add/Edit Teacher Modal
function AddEditTeacherModal({ teacher, onClose, onSave }) {
  const [formData, setFormData] = useState(teacher || {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialties: [],
    contractType: 'vacation',
    hourlyRate: 15000,
    availability: 'available',
    status: 'active',
    bio: '',
  });

  const [newSpecialty, setNewSpecialty] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSpecialty = () => {
    if (newSpecialty.trim()) {
      setFormData(prev => ({
        ...prev,
        specialties: [...(prev.specialties || []), newSpecialty.trim()]
      }));
      setNewSpecialty('');
    }
  };

  const removeSpecialty = (index) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {teacher ? 'Modifier l\'enseignant' : 'Nouvel enseignant'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Personal Information */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Informations personnelles</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prénom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Jean"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Kouassi"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="jean.kouassi@epitech.ci"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Téléphone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="+225 07 12 34 56 78"
                  />
                </div>
              </div>
            </div>

            {/* Contract Information */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Informations contractuelles</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type de contrat
                  </label>
                  <select
                    value={formData.contractType}
                    onChange={(e) => handleChange('contractType', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="vacation">Vacation</option>
                    <option value="cdi">CDI</option>
                    <option value="cdd">CDD</option>
                    <option value="freelance">Freelance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Taux horaire (FCFA)
                  </label>
                  <input
                    type="number"
                    value={formData.hourlyRate}
                    onChange={(e) => handleChange('hourlyRate', parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="15000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Disponibilité
                  </label>
                  <select
                    value={formData.availability}
                    onChange={(e) => handleChange('availability', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="available">Disponible</option>
                    <option value="busy">Occupé</option>
                    <option value="unavailable">Indisponible</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Statut
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Specialties */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Spécialités</h3>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty())}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Ex: JavaScript, React, Python..."
                />
                <button
                  type="button"
                  onClick={addSpecialty}
                  className="px-4 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(formData.specialties || []).map((spec, index) => (
                  <div
                    key={index}
                    className="px-3 py-2 bg-primary-50 text-primary-700 rounded-xl text-sm font-medium flex items-center gap-2"
                  >
                    {spec}
                    <button
                      type="button"
                      onClick={() => removeSpecialty(index)}
                      className="hover:text-red-600 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Biographie
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                placeholder="Décrivez le parcours et l'expertise de l'enseignant..."
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
          >
            {teacher ? 'Enregistrer' : 'Créer l\'enseignant'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Main Teachers Component
export default function Teachers() {
  const { teachers, addTeacher, updateTeacher } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterContract, setFilterContract] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  const handleSaveTeacher = (formData) => {
    if (editingTeacher) {
      updateTeacher(editingTeacher.id, formData);
    } else {
      addTeacher(formData);
    }
    setShowAddModal(false);
    setEditingTeacher(null);
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setShowAddModal(true);
    setSelectedTeacher(null);
  };

  // Get all unique specialties for filter
  const allSpecialties = [...new Set(teachers.flatMap(t => t.specialties))].sort();

  const filteredTeachers = teachers.filter(t => {
    const matchSearch = `${t.firstName} ${t.lastName} ${t.email} ${t.specialties.join(' ')}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchContract = filterContract === 'all' || t.contractType === filterContract;
    const matchAvailability = filterAvailability === 'all' || t.availability === filterAvailability;
    const matchSpecialty = filterSpecialty === 'all' || t.specialties.includes(filterSpecialty);
    return matchSearch && matchContract && matchAvailability && matchSpecialty;
  });

  // Calculate stats
  const stats = {
    total: teachers.length,
    active: teachers.filter(t => t.status === 'active').length,
    available: teachers.filter(t => t.availability === 'available').length,
    avgRating: (teachers.reduce((sum, t) => sum + t.averageRating, 0) / teachers.length).toFixed(2),
    totalHours: teachers.reduce((sum, t) => sum + t.totalHoursCompleted, 0),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Enseignants</h1>
          <p className="text-gray-500">{teachers.length} enseignants au total</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2 shadow-lg shadow-primary-500/25"
        >
          <Plus size={18} />
          Ajouter
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
              <Users size={20} className="text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
              <CheckCircle size={20} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
              <p className="text-sm text-gray-500">Actifs</p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Calendar size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.available}</p>
              <p className="text-sm text-gray-500">Disponibles</p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Star size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.avgRating}</p>
              <p className="text-sm text-gray-500">Note moyenne</p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
              <Clock size={20} className="text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalHours}h</p>
              <p className="text-sm text-gray-500">Heures totales</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[250px] relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, email, spécialité..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
          <select
            value={filterContract}
            onChange={(e) => setFilterContract(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Tous les contrats</option>
            <option value="vacation">Vacation</option>
            <option value="cdi">CDI</option>
            <option value="cdd">CDD</option>
            <option value="freelance">Freelance</option>
          </select>
          <select
            value={filterAvailability}
            onChange={(e) => setFilterAvailability(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Toutes disponibilités</option>
            <option value="available">Disponible</option>
            <option value="busy">Occupé</option>
            <option value="unavailable">Indisponible</option>
          </select>
          <select
            value={filterSpecialty}
            onChange={(e) => setFilterSpecialty(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Toutes les spécialités</option>
            {allSpecialties.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Grille
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Liste
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-500">
        {filteredTeachers.length} résultat(s) trouvé(s)
      </div>

      {/* Teachers Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map(teacher => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              onClick={setSelectedTeacher}
            />
          ))}
          {filteredTeachers.length === 0 && (
            <div className="col-span-full p-12 text-center text-gray-500">
              <Users size={48} className="mx-auto mb-3 text-gray-300" />
              <p>Aucun enseignant trouvé</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Enseignant</th>
                <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Spécialités</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Contrat</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Note</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Heures</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Taux/h</th>
                <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Disponibilité</th>
                <th className="px-4 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTeachers.map(teacher => (
                <tr
                  key={teacher.id}
                  onClick={() => setSelectedTeacher(teacher)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                        {teacher.firstName[0]}{teacher.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{teacher.firstName} {teacher.lastName}</p>
                        <p className="text-sm text-gray-500">{teacher.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {teacher.specialties.slice(0, 2).map((spec, i) => (
                        <span key={i} className="px-2 py-1 bg-primary-50 text-primary-600 rounded text-xs">
                          {spec}
                        </span>
                      ))}
                      {teacher.specialties.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          +{teacher.specialties.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <ContractTypeBadge type={teacher.contractType} />
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Star size={14} className="text-amber-500 fill-amber-500" />
                      <span className="font-semibold text-amber-600">{teacher.averageRating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-gray-900 font-medium">{teacher.totalHoursCompleted}h</span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="text-gray-900">{new Intl.NumberFormat('fr-FR').format(teacher.hourlyRate)}</span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <AvailabilityBadge availability={teacher.availability} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTeacher(teacher);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Eye size={16} className="text-gray-500" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(teacher);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} className="text-gray-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTeachers.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              <Users size={48} className="mx-auto mb-3 text-gray-300" />
              <p>Aucun enseignant trouvé</p>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddEditTeacherModal
          teacher={editingTeacher}
          onClose={() => {
            setShowAddModal(false);
            setEditingTeacher(null);
          }}
          onSave={handleSaveTeacher}
        />
      )}

      {selectedTeacher && (
        <TeacherDetailModal
          teacher={selectedTeacher}
          onClose={() => setSelectedTeacher(null)}
          onEdit={() => handleEdit(selectedTeacher)}
        />
      )}
    </div>
  );
}
