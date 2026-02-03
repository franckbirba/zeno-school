import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar, AlertTriangle,
  GraduationCap, TrendingUp, Award, Target, BookOpen, Eye,
  CheckCircle, DollarSign, Edit2, FileText, Users, Clock,
  ExternalLink
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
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
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[status]}`}>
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
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

const TABS = [
  { id: 'overview', label: 'Vue d\'ensemble', icon: Eye },
  { id: 'pedagogical', label: 'Carnet Pédagogique', icon: BookOpen },
  { id: 'projects', label: 'Projets', icon: Target },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'documents', label: 'Documents', icon: FileText },
];

export default function StudentProfile({ studentId, onBack }) {
  const { students, promotions, fetchStudents, fetchPromotions } = useApiStore();
  const { getProjectsByStudent } = useAppStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ensure data is loaded
    if (students.length === 0) {
      fetchStudents();
    }
    if (promotions.length === 0) {
      fetchPromotions();
    }
  }, [fetchStudents, fetchPromotions, students.length, promotions.length]);

  useEffect(() => {
    // Find the student
    if (students.length > 0 && studentId) {
      const found = students.find(s =>
        (s._id === studentId) || (s.id === studentId) || (String(s._id) === String(studentId))
      );
      setStudent(found);
      setLoading(false);
    }
  }, [students, studentId]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  if (loading || !student) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement du profil étudiant...</p>
        </div>
      </div>
    );
  }

  const studentProjects = getProjectsByStudent(student.id || student._id);

  return (
    <div className="space-y-6">
      {/* Back button and Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Profil Étudiant</h1>
          <p className="text-gray-500">Gestion complète de l'étudiant</p>
        </div>
      </div>

      {/* Student Header Card */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-primary-600 to-violet-600 relative">
          <div className="absolute -bottom-12 left-6 flex items-end gap-4">
            <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-xl">
              {student.firstName[0]}{student.lastName[0]}
            </div>
          </div>
        </div>

        {/* Student Info */}
        <div className="pt-16 pb-6 px-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {student.firstName} {student.lastName}
              </h2>
              <p className="text-gray-500 flex items-center gap-2">
                <span className="font-mono">{student.matricule}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <GraduationCap size={16} />
                  {student.promoName}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={student.status} />
              <TuitionBadge status={student.tuitionStatus} />
              <button className="btn-secondary flex items-center gap-2">
                <Edit2 size={16} />
                Modifier
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="p-4 bg-primary-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-primary-600">{student.gpa?.toFixed(2) || '0.00'}</p>
              <p className="text-sm text-primary-700">GPA</p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-lg text-center">
              <p className={`text-3xl font-bold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                {student.attendanceRate}%
              </p>
              <p className="text-sm text-emerald-700">Présence</p>
            </div>
            <div className="p-4 bg-violet-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-violet-600">{student.credits || 0}</p>
              <p className="text-sm text-violet-700">Crédits ECTS</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-lg text-center">
              <p className="text-3xl font-bold text-amber-600">
                {student.totalCredits > 0 ? Math.round((student.credits / student.totalCredits) * 100) : 0}%
              </p>
              <p className="text-sm text-amber-700">Progression</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 border-t border-gray-200">
          <div className="flex gap-1 -mb-px">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const count = tab.id === 'projects' ? studentProjects.length : undefined;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium transition-colors flex items-center gap-2 border-b-2 ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                  {count !== undefined && (
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id ? 'bg-primary-100' : 'bg-gray-100'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Personal Info & Financial in columns */}
            <div className="grid grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className="p-5 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Users size={18} />
                  Informations personnelles
                </h3>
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
              <div className="p-5 bg-gray-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign size={18} />
                  Situation financière
                </h3>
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
                      <span className="text-gray-500">Progression paiement</span>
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
            <div className="p-5 bg-gradient-to-r from-primary-50 to-violet-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp size={18} />
                Progression académique
              </h3>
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
            <div className="p-5 bg-red-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <AlertTriangle size={18} className="text-red-500" />
                Contact d'urgence
              </h3>
              <p className="text-gray-600">{student.emergencyContact}</p>
            </div>

            {/* CRM Link */}
            {student.candidateId && (
              <div className="p-5 bg-violet-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <ExternalLink size={18} className="text-violet-500" />
                  Lien CRM
                </h3>
                <p className="text-gray-600 mb-3">Cet étudiant a une fiche candidat associée dans le CRM.</p>
                <button className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors flex items-center gap-2">
                  <ExternalLink size={16} />
                  Voir la fiche CRM
                </button>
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

        {activeTab === 'projects' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target size={18} />
              Projets de {student.firstName} ({studentProjects.length})
            </h3>
            {studentProjects.length > 0 ? (
              studentProjects.map(project => (
                <div key={project.id} className="p-5 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all">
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
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium flex items-center gap-1">
                          <Clock size={14} />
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
                <p className="text-lg font-medium">Aucun projet assigné</p>
                <p className="text-sm">Cet étudiant n'a pas encore de projets enregistrés.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'finance' && (
          <div className="space-y-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign size={18} />
              Détails financiers
            </h3>

            {/* Payment Summary */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-5 bg-gray-50 rounded-lg text-center">
                <p className="text-sm text-gray-500 mb-1">Scolarité totale</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(student.tuitionTotal)}</p>
              </div>
              <div className="p-5 bg-emerald-50 rounded-lg text-center">
                <p className="text-sm text-emerald-700 mb-1">Montant payé</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(student.tuitionPaid)}</p>
              </div>
              <div className={`p-5 rounded-lg text-center ${student.tuitionTotal - student.tuitionPaid > 0 ? 'bg-red-50' : 'bg-emerald-50'}`}>
                <p className={`text-sm mb-1 ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                  Reste à payer
                </p>
                <p className={`text-2xl font-bold ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                </p>
              </div>
            </div>

            {/* Payment Progress */}
            <div className="p-5 bg-gray-50 rounded-lg">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Progression du paiement</span>
                <span className="font-semibold">{Math.round((student.tuitionPaid / student.tuitionTotal) * 100)}%</span>
              </div>
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    student.tuitionPaid >= student.tuitionTotal
                      ? 'bg-emerald-500'
                      : student.tuitionPaid >= student.tuitionTotal * 0.5
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                  }`}
                  style={{ width: `${(student.tuitionPaid / student.tuitionTotal) * 100}%` }}
                />
              </div>
            </div>

            {/* Payment Status */}
            <div className={`p-5 rounded-lg ${
              student.tuitionStatus === 'paid' ? 'bg-emerald-50 border border-emerald-200' :
              student.tuitionStatus === 'partial' ? 'bg-amber-50 border border-amber-200' :
              'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  student.tuitionStatus === 'paid' ? 'bg-emerald-100' :
                  student.tuitionStatus === 'partial' ? 'bg-amber-100' :
                  'bg-red-100'
                }`}>
                  {student.tuitionStatus === 'paid' ? (
                    <CheckCircle size={24} className="text-emerald-600" />
                  ) : student.tuitionStatus === 'partial' ? (
                    <Clock size={24} className="text-amber-600" />
                  ) : (
                    <AlertTriangle size={24} className="text-red-600" />
                  )}
                </div>
                <div>
                  <p className={`font-semibold ${
                    student.tuitionStatus === 'paid' ? 'text-emerald-900' :
                    student.tuitionStatus === 'partial' ? 'text-amber-900' :
                    'text-red-900'
                  }`}>
                    {student.tuitionStatus === 'paid' ? 'Scolarité soldée' :
                     student.tuitionStatus === 'partial' ? 'Paiement partiel' :
                     'Paiement en retard'}
                  </p>
                  <p className={`text-sm ${
                    student.tuitionStatus === 'paid' ? 'text-emerald-700' :
                    student.tuitionStatus === 'partial' ? 'text-amber-700' :
                    'text-red-700'
                  }`}>
                    {student.tuitionStatus === 'paid'
                      ? 'L\'étudiant est à jour de ses paiements.'
                      : student.tuitionStatus === 'partial'
                        ? 'L\'étudiant a effectué des paiements mais n\'est pas encore à jour.'
                        : 'L\'étudiant a des paiements en retard à régulariser.'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="space-y-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText size={18} />
              Documents de l'étudiant
            </h3>
            <div className="text-center py-12 text-gray-500">
              <FileText size={48} className="mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">Fonctionnalité à venir</p>
              <p className="text-sm">La gestion des documents sera bientôt disponible.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
