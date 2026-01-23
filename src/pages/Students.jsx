import React, { useState, useEffect } from 'react';
import {
  Search, Filter, Plus, Download, Eye, Edit2, MoreVertical,
  GraduationCap, Mail, Phone, MapPin, Calendar, DollarSign,
  TrendingUp, Award, AlertTriangle, CheckCircle, X, ChevronRight, Target,
  BookOpen, ExternalLink
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { exportStudentsToExcel } from '../utils/exportUtils';
import PedagogicalRecord from './PedagogicalRecord';

function StatusBadge({ status }) {
  const styles = {
    active: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-700',
    suspended: 'bg-red-100 text-red-700',
  };

  const labels = {
    active: 'Actif',
    inactive: 'Inactif',
    suspended: 'Suspendu',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function TuitionBadge({ status }) {
  const styles = {
    paid: 'bg-emerald-100 text-emerald-700',
    partial: 'bg-amber-100 text-amber-700',
    late: 'bg-red-100 text-red-700',
  };

  const labels = {
    paid: 'Soldé',
    partial: 'Partiel',
    late: 'En retard',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function StudentCard({ student, onClick }) {
  return (
    <div
      onClick={() => onClick(student)}
      className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:shadow-gray-100/50 hover:border-primary-200 transition-all cursor-pointer"
    >
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/25">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-semibold text-gray-900">{student.firstName} {student.lastName}</h3>
            <StatusBadge status={student.status} />
          </div>
          <p className="text-sm text-gray-500 mb-2">{student.matricule}</p>
          <div className="flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1 text-gray-600">
              <GraduationCap size={14} />
              {student.promoName}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
        <div className="text-center">
          <p className="text-lg font-bold text-primary-600">{student.gpa.toFixed(2)}</p>
          <p className="text-xs text-gray-500">GPA</p>
        </div>
        <div className="text-center">
          <p className={`text-lg font-bold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
            {student.attendanceRate}%
          </p>
          <p className="text-xs text-gray-500">Présence</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-gray-900">{student.credits}</p>
          <p className="text-xs text-gray-500">Crédits</p>
        </div>
      </div>
    </div>
  );
}

function StudentRow({ student, onClick }) {
  return (
    <tr
      onClick={() => onClick(student)}
      className="hover:bg-gray-50 cursor-pointer transition-colors"
    >
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div>
            <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
            <p className="text-sm text-gray-500">{student.matricule}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="text-sm text-gray-600">{student.promoName}</span>
      </td>
      <td className="px-4 py-4 text-center">
        <span className="font-semibold text-primary-600">{student.gpa.toFixed(2)}</span>
      </td>
      <td className="px-4 py-4 text-center">
        <span className={`font-semibold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
          {student.attendanceRate}%
        </span>
      </td>
      <td className="px-4 py-4 text-center">
        <span className="text-gray-900">{student.credits}/{student.totalCredits}</span>
      </td>
      <td className="px-4 py-4 text-center">
        <TuitionBadge status={student.tuitionStatus} />
      </td>
      <td className="px-4 py-4 text-center">
        <StatusBadge status={student.status} />
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center justify-end gap-1">
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Eye size={16} className="text-gray-500" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Edit2 size={16} className="text-gray-500" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical size={16} className="text-gray-500" />
          </button>
        </div>
      </td>
    </tr>
  );
}

function AddEditStudentModal({ student, onClose, onSave }) {
  const { promotions } = useApiStore();
  const [formData, setFormData] = useState(student || {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    birthDate: '',
    promotionId: '',
    status: 'active',
    tuitionTotal: 3000000,
    tuitionPaid: 0,
    tuitionStatus: 'late',
    emergencyContact: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {student ? 'Modifier l\'étudiant' : 'Nouvel étudiant'}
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de naissance <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.birthDate}
                    onChange={(e) => handleChange('birthDate', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Promotion <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.promotionId}
                    onChange={(e) => handleChange('promotionId', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner une promotion</option>
                    {promotions.map(p => (
                      <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Adresse <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Cocody, Abidjan"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact d'urgence <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.emergencyContact}
                    onChange={(e) => handleChange('emergencyContact', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Nom: Parent - Tél: +225..."
                  />
                </div>
              </div>
            </div>

            {/* Academic & Financial */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Informations académiques et financières</h3>
              <div className="grid grid-cols-2 gap-4">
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
                    <option value="suspended">Suspendu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Scolarité totale (FCFA)
                  </label>
                  <input
                    type="number"
                    value={formData.tuitionTotal}
                    onChange={(e) => handleChange('tuitionTotal', parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="3000000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Montant déjà payé (FCFA)
                  </label>
                  <input
                    type="number"
                    value={formData.tuitionPaid}
                    onChange={(e) => handleChange('tuitionPaid', parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Statut paiement
                  </label>
                  <select
                    value={formData.tuitionStatus}
                    onChange={(e) => handleChange('tuitionStatus', e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="paid">Soldé</option>
                    <option value="partial">Partiel</option>
                    <option value="late">En retard</option>
                  </select>
                </div>
              </div>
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
            {student ? 'Enregistrer' : 'Créer l\'étudiant'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StudentDetailModal({ student, onClose, onEdit }) {
  const { getProjectsByStudent } = useAppStore();
  const [activeTab, setActiveTab] = React.useState('overview');

  if (!student) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  const studentProjects = getProjectsByStudent(student.id);

  const tabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: Eye },
    { id: 'projects', label: 'Projets', icon: Target, count: studentProjects.length },
    { id: 'pedagogical', label: 'Carnet Pédagogique', icon: BookOpen },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-primary-600 to-violet-600" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-xl text-white transition-colors"
          >
            <X size={20} />
          </button>
          <div className="absolute -bottom-12 left-6 flex items-end gap-4">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-xl">
              {student.firstName[0]}{student.lastName[0]}
            </div>
          </div>
        </div>

        {/* Title and Tabs */}
        <div className="px-6 py-4 pt-16 border-b border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student.firstName} {student.lastName}</h2>
              <p className="text-gray-500">{student.matricule} • {student.promoName}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={student.status} />
              <TuitionBadge status={student.tuitionStatus} />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id ? 'bg-primary-200' : 'bg-gray-200'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-primary-50 rounded-2xl text-center">
              <p className="text-3xl font-bold text-primary-600">{student.gpa.toFixed(2)}</p>
              <p className="text-sm text-primary-700">GPA</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl text-center">
              <p className="text-3xl font-bold text-emerald-600">{student.attendanceRate}%</p>
              <p className="text-sm text-emerald-700">Présence</p>
            </div>
            <div className="p-4 bg-violet-50 rounded-2xl text-center">
              <p className="text-3xl font-bold text-violet-600">{student.credits}</p>
              <p className="text-sm text-violet-700">Crédits ECTS</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl text-center">
              <p className="text-3xl font-bold text-amber-600">{Math.round((student.credits / student.totalCredits) * 100)}%</p>
              <p className="text-sm text-amber-700">Progression</p>
            </div>
          </div>

          {/* Info Sections */}
          <div className="grid grid-cols-2 gap-6">
            {/* Personal Info */}
            <div className="p-5 bg-gray-50 rounded-2xl">
              <h3 className="font-semibold text-gray-900 mb-4">Informations personnelles</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-gray-400" />
                  <span className="text-gray-600">{student.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={18} className="text-gray-400" />
                  <span className="text-gray-600">{student.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={18} className="text-gray-400" />
                  <span className="text-gray-600">{student.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar size={18} className="text-gray-400" />
                  <span className="text-gray-600">
                    Né(e) le {new Date(student.birthDate).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
            </div>

            {/* Financial Info */}
            <div className="p-5 bg-gray-50 rounded-2xl">
              <h3 className="font-semibold text-gray-900 mb-4">Situation financière</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500">Scolarité totale</span>
                  <span className="font-medium text-gray-900">{formatCurrency(student.tuitionTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Montant payé</span>
                  <span className="font-medium text-emerald-600">{formatCurrency(student.tuitionPaid)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Reste à payer</span>
                  <span className={`font-medium ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                  </span>
                </div>
                <div className="pt-3 mt-3 border-t border-gray-200">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Progression</span>
                    <span className="font-medium">{Math.round((student.tuitionPaid / student.tuitionTotal) * 100)}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${(student.tuitionPaid / student.tuitionTotal) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Credits Progress */}
          <div className="mt-6 p-5 bg-gradient-to-r from-primary-50 to-violet-50 rounded-2xl">
            <h3 className="font-semibold text-gray-900 mb-4">Progression académique</h3>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Crédits ECTS validés</span>
                  <span className="font-medium">{student.credits} / {student.totalCredits}</span>
                </div>
                <div className="h-4 bg-white rounded-full overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full transition-all"
                    style={{ width: `${(student.credits / student.totalCredits) * 100}%` }}
                  />
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary-600">{student.totalCredits - student.credits}</p>
                <p className="text-sm text-gray-500">crédits restants</p>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="mt-6 p-5 bg-red-50 rounded-2xl">
            <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <AlertTriangle size={18} className="text-red-500" />
              Contact d'urgence
            </h3>
            <p className="text-gray-600">{student.emergencyContact}</p>
          </div>
            </>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 mb-4">
                Projets de {student.firstName} ({studentProjects.length})
              </h3>
              {studentProjects.length > 0 ? (
                studentProjects.map(project => (
                  <div key={project.id} className="p-5 bg-white border border-gray-200 rounded-2xl hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">{project.name}</h4>
                        <p className="text-sm text-gray-600">{project.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {project.status === 'completed' && (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium flex items-center gap-1">
                            <CheckCircle size={14} />
                            Terminé
                          </span>
                        )}
                        {project.status === 'in_progress' && (
                          <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                            En cours
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {new Date(project.startDate).toLocaleDateString('fr-FR')} - {new Date(project.endDate).toLocaleDateString('fr-FR')}
                      </span>
                      {project.team && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                          {project.team}
                        </span>
                      )}
                    </div>
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap mb-3">
                        {project.technologies.slice(0, 5).map(tech => (
                          <span key={tech} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs">
                            {tech}
                          </span>
                        ))}
                        {project.technologies.length > 5 && (
                          <span className="text-xs text-gray-500">+{project.technologies.length - 5}</span>
                        )}
                      </div>
                    )}
                    {project.milestones && project.milestones.length > 0 && (
                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progression</span>
                          <span>{Math.round((project.milestones.filter(m => m.completed).length / project.milestones.length) * 100)}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-500 rounded-full transition-all"
                            style={{ width: `${(project.milestones.filter(m => m.completed).length / project.milestones.length) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {project.evaluations && project.evaluations.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <Award size={16} className="text-amber-500" />
                          <span className="text-sm font-semibold text-gray-700">
                            Moyenne: {(project.evaluations.reduce((acc, e) => acc + parseFloat(e.score), 0) / project.evaluations.length).toFixed(2)}/20
                          </span>
                          <span className="text-xs text-gray-500">
                            ({project.evaluations.length} évaluation{project.evaluations.length > 1 ? 's' : ''})
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Target size={48} className="mx-auto mb-4 text-gray-300" />
                  <p>Aucun projet assigné</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pedagogical' && (
            <div>
              <PedagogicalRecord
                studentId={student._id || student.id}
                studentName={`${student.firstName} ${student.lastName}`}
              />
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
            {student.candidateId && (
              <button
                onClick={() => {
                  // TODO: Navigate to CRM page with candidate pre-selected
                  console.log('View CRM record:', student.candidateId);
                }}
                className="px-4 py-2 bg-violet-100 text-violet-700 rounded-xl font-medium hover:bg-violet-200 transition-colors flex items-center gap-2"
                title="Voir la fiche CRM de ce candidat"
              >
                <ExternalLink size={16} />
                Voir CRM
              </button>
            )}
            <button
              onClick={onEdit}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              Modifier
            </button>
            <button className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors">
              Voir le profil complet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Students() {
  // API Store
  const {
    students,
    promotions,
    loading,
    errors,
    fetchStudents,
    fetchPromotions,
    addStudent,
    updateStudent,
    deleteStudent
  } = useApiStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterPromo, setFilterPromo] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Load students and promotions from API on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
  }, [fetchStudents, fetchPromotions]);

  const handleSaveStudent = async (formData) => {
    try {
      if (editingStudent) {
        await updateStudent(editingStudent._id || editingStudent.id, formData);
      } else {
        const promoName = promotions.find(p => p.id === formData.promotionId)?.name || '';
        const newStudent = {
          ...formData,
          matricule: `EPT${Date.now().toString().slice(-6)}`,
          promoName,
          gpa: 0,
          credits: 0,
          totalCredits: 180,
          attendanceRate: 100,
        };
        await addStudent(newStudent);
      }
      setShowAddModal(false);
      setEditingStudent(null);
    } catch (error) {
      console.error('Error saving student:', error);
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setShowAddModal(true);
    setSelectedStudent(null);
  };

  const filteredStudents = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule} ${s.email}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchPromo = filterPromo === 'all' || s.promotionId === filterPromo;
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    return matchSearch && matchPromo && matchStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterPromo, filterStatus]);

  // Loading state
  if (loading.students && students.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des étudiants...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.students) {
    return (
      <div className="p-8">
        <div className="max-w-2xl mx-auto p-6 bg-red-50 border border-red-200 rounded-2xl">
          <h2 className="text-xl font-bold text-red-700 mb-2">Erreur de chargement</h2>
          <p className="text-red-600 mb-4">{errors.students}</p>
          <button
            onClick={() => fetchStudents()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Étudiants</h1>
          <p className="text-gray-500">{students.length} étudiants inscrits</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportStudentsToExcel(filteredStudents)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <Download size={18} />
            Exporter
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2 shadow-lg shadow-primary-500/25"
          >
            <Plus size={18} />
            Ajouter
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[250px] relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, matricule, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
          <select
            value={filterPromo}
            onChange={(e) => setFilterPromo(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Toutes les promotions</option>
            {promotions.map(p => (
              <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Tous les statuts</option>
            <option value="active">Actif</option>
            <option value="inactive">Inactif</option>
            <option value="suspended">Suspendu</option>
          </select>
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'table' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Liste
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
              }`}
            >
              Grille
            </button>
          </div>
        </div>
      </div>

      {/* Results count and items per page */}
      <div className="flex items-center justify-between text-sm">
        <div className="text-gray-500">
          {filteredStudents.length} résultat(s) trouvé(s)
          {filteredStudents.length > 0 && (
            <span className="ml-2">
              (affichage {startIndex + 1}-{Math.min(endIndex, filteredStudents.length)})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-gray-600">Par page:</label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {/* Students List */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Étudiant</th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Promotion</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">GPA</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Présence</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Crédits</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Paiement</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
                  <th className="px-4 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedStudents.map(student => (
                  <StudentRow
                    key={student._id || student.id}
                    student={student}
                    onClick={setSelectedStudent}
                  />
                ))}
              </tbody>
            </table>
          </div>
          {filteredStudents.length === 0 && (
            <div className="p-12 text-center text-gray-500">
              Aucun étudiant trouvé
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedStudents.map(student => (
            <StudentCard
              key={student._id || student.id}
              student={student}
              onClick={setSelectedStudent}
            />
          ))}
          {filteredStudents.length === 0 && (
            <div className="col-span-full p-12 text-center text-gray-500">
              Aucun étudiant trouvé
            </div>
          )}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Premier
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Précédent
          </button>

          <div className="flex items-center gap-1">
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              // Show first page, last page, current page, and pages around current
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 1 && page <= currentPage + 1)
              ) {
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-2 rounded-lg transition-colors ${
                      currentPage === page
                        ? 'bg-primary-600 text-white'
                        : 'border border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                );
              } else if (page === currentPage - 2 || page === currentPage + 2) {
                return <span key={page} className="px-2">...</span>;
              }
              return null;
            })}
          </div>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Suivant
          </button>
          <button
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Dernier
          </button>
        </div>
      )}

      {/* Add/Edit Student Modal */}
      {showAddModal && (
        <AddEditStudentModal
          student={editingStudent}
          onClose={() => {
            setShowAddModal(false);
            setEditingStudent(null);
          }}
          onSave={handleSaveStudent}
        />
      )}

      {/* Student Detail Modal */}
      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onEdit={() => handleEdit(selectedStudent)}
        />
      )}
    </div>
  );
}
