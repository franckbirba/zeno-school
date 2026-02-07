import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar, AlertTriangle,
  GraduationCap, TrendingUp, Award, Target, BookOpen, Eye,
  CheckCircle, DollarSign, Edit2, FileText, Users, Clock,
  ExternalLink
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { LoadingSpinner } from '../components/ui';
import PedagogicalRecord from './PedagogicalRecord';

function StatusBadge({ status }) {
  const styles = {
    active: 'bg-emerald-500/10 text-emerald-600',
    inactive: 'bg-gray-500/10 text-gray-600',
    suspended: 'bg-red-500/10 text-red-600',
  };

  const labels = {
    active: 'Actif',
    inactive: 'Inactif',
    suspended: 'Suspendu',
  };

  return (
    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function TuitionBadge({ status }) {
  const styles = {
    paid: 'bg-emerald-500/10 text-emerald-600',
    partial: 'bg-amber-500/10 text-amber-600',
    late: 'bg-red-500/10 text-red-600',
  };

  const labels = {
    paid: 'Solde',
    partial: 'Partiel',
    late: 'En retard',
  };

  return (
    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

const TABS = [
  { id: 'overview', label: 'Vue d\'ensemble', icon: Eye },
  { id: 'pedagogical', label: 'Carnet Pedagogique', icon: BookOpen },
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
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Chargement du profil etudiant...</p>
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
          <ArrowLeft size={14} strokeWidth={1.5} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Profil Etudiant</h1>
          <p className="text-gray-500">Gestion complete de l'etudiant</p>
        </div>
      </div>

      {/* Student Header Card */}
      <div className="border border-gray-100 rounded-lg overflow-hidden">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-r from-primary-500 to-violet-500 relative">
          <div className="absolute -bottom-12 left-6 flex items-end gap-4">
            <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white text-3xl font-bold shadow-xl border border-gray-100">
              {student.firstName[0]}{student.lastName[0]}
            </div>
          </div>
        </div>

        {/* Student Info */}
        <div className="pt-16 pb-6 px-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {student.firstName} {student.lastName}
              </h2>
              <p className="text-gray-500 flex items-center gap-2">
                <span className="font-mono">{student.matricule}</span>
                <span>-</span>
                <span className="flex items-center gap-1">
                  <GraduationCap size={14} strokeWidth={1.5} />
                  {student.promoName}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={student.status} />
              <TuitionBadge status={student.tuitionStatus} />
              <button className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg flex items-center gap-2">
                <Edit2 size={14} strokeWidth={1.5} />
                Modifier
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="py-4 border-b border-gray-100 text-center">
              <p className="text-3xl font-bold text-primary-500">{student.gpa?.toFixed(2) || '0.00'}</p>
              <p className="text-xs text-gray-400 uppercase tracking-wide">GPA</p>
            </div>
            <div className="py-4 border-b border-gray-100 text-center">
              <p className={`text-3xl font-bold ${student.attendanceRate >= 90 ? 'text-emerald-600' : student.attendanceRate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                {student.attendanceRate}%
              </p>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Presence</p>
            </div>
            <div className="py-4 border-b border-gray-100 text-center">
              <p className="text-3xl font-bold text-violet-600">{student.credits || 0}</p>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Credits ECTS</p>
            </div>
            <div className="py-4 border-b border-gray-100 text-center">
              <p className="text-3xl font-bold text-amber-600">
                {student.totalCredits > 0 ? Math.round((student.credits / student.totalCredits) * 100) : 0}%
              </p>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Progression</p>
            </div>
          </div>
        </div>

        {/* Tabs - Underline style */}
        <div className="px-5 border-b border-gray-100">
          <div className="flex gap-6">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const count = tab.id === 'projects' ? studentProjects.length : undefined;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-sm font-medium transition-colors flex items-center gap-2 border-b-2 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  {tab.label}
                  {count !== undefined && (
                    <span className={`px-2 py-0.5 rounded-lg text-xs ${
                      activeTab === tab.id ? 'bg-primary-500/10 text-primary-600' : 'bg-gray-500/10 text-gray-600'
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
      <div className="border border-gray-100 rounded-lg">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">
            {TABS.find(t => t.id === activeTab)?.label}
          </h3>
        </div>
        <div className="p-5">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Personal Info & Financial in columns */}
              <div className="grid grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="py-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Users size={14} strokeWidth={1.5} />
                    Informations personnelles
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail size={14} strokeWidth={1.5} className="text-gray-400" />
                      <span className="text-gray-600">{student.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone size={14} strokeWidth={1.5} className="text-gray-400" />
                      <span className="text-gray-600">{student.phone}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
                      <span className="text-gray-600">{student.address}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
                      <span className="text-gray-600">
                        Ne(e) le {new Date(student.birthDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Financial Info */}
                <div className="py-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <DollarSign size={14} strokeWidth={1.5} />
                    Situation financiere
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Scolarite totale</span>
                      <span className="font-medium text-gray-900">{formatCurrency(student.tuitionTotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Montant paye</span>
                      <span className="font-medium text-emerald-600">{formatCurrency(student.tuitionPaid)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Reste a payer</span>
                      <span className={`font-medium ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                      </span>
                    </div>
                    <div className="pt-3 mt-3">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-500">Progression paiement</span>
                        <span className="font-medium">{Math.round((student.tuitionPaid / student.tuitionTotal) * 100)}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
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
              <div className="py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <TrendingUp size={14} strokeWidth={1.5} />
                  Progression academique
                </h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Credits ECTS valides</span>
                      <span className="font-medium">{student.credits} / {student.totalCredits}</span>
                    </div>
                    <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-violet-500 rounded-full transition-all"
                        style={{ width: `${(student.credits / student.totalCredits) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary-500">{student.totalCredits - student.credits}</p>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">credits restants</p>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500" />
                  Contact d'urgence
                </h3>
                <p className="text-gray-600">{student.emergencyContact}</p>
              </div>

              {/* CRM Link */}
              {student.candidateId && (
                <div className="py-4 border-b border-gray-100">
                  <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <ExternalLink size={14} strokeWidth={1.5} className="text-violet-500" />
                    Lien CRM
                  </h3>
                  <p className="text-gray-600 mb-3">Cet etudiant a une fiche candidat associee dans le CRM.</p>
                  <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2">
                    <ExternalLink size={14} strokeWidth={1.5} />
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
                <Target size={14} strokeWidth={1.5} />
                Projets de {student.firstName} ({studentProjects.length})
              </h3>
              {studentProjects.length > 0 ? (
                studentProjects.map(project => (
                  <div key={project.id} className="py-4 border-b border-gray-100 hover:bg-gray-50 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 mb-1">{project.name}</h4>
                        <p className="text-sm text-gray-600">{project.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {project.status === 'completed' && (
                          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-xs font-medium flex items-center gap-1">
                            <CheckCircle size={14} strokeWidth={1.5} />
                            Termine
                          </span>
                        )}
                        {project.status === 'in_progress' && (
                          <span className="px-3 py-1 bg-amber-500/10 text-amber-600 rounded-lg text-xs font-medium flex items-center gap-1">
                            <Clock size={14} strokeWidth={1.5} />
                            En cours
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} strokeWidth={1.5} />
                        {new Date(project.startDate).toLocaleDateString('fr-FR')} - {new Date(project.endDate).toLocaleDateString('fr-FR')}
                      </span>
                      {project.team && (
                        <span className="px-2 py-1 bg-blue-500/10 text-blue-600 rounded-lg text-xs font-medium">
                          {project.team}
                        </span>
                      )}
                    </div>
                    {project.technologies && project.technologies.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap mb-3">
                        {project.technologies.slice(0, 5).map(tech => (
                          <span key={tech} className="px-2 py-1 bg-gray-500/10 text-gray-600 rounded-lg text-xs">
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
                      <div className="mt-3 pt-3">
                        <div className="flex items-center gap-2">
                          <Award size={14} strokeWidth={1.5} className="text-amber-500" />
                          <span className="text-sm font-semibold text-gray-700">
                            Moyenne: {(project.evaluations.reduce((acc, e) => acc + parseFloat(e.score), 0) / project.evaluations.length).toFixed(2)}/20
                          </span>
                          <span className="text-xs text-gray-500">
                            ({project.evaluations.length} evaluation{project.evaluations.length > 1 ? 's' : ''})
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Target size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">Aucun projet assigne</p>
                  <p className="text-sm">Cet etudiant n'a pas encore de projets enregistres.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'finance' && (
            <div className="space-y-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <DollarSign size={14} strokeWidth={1.5} />
                Details financiers
              </h3>

              {/* Payment Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="py-4 border-b border-gray-100 text-center">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Scolarite totale</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(student.tuitionTotal)}</p>
                </div>
                <div className="py-4 border-b border-gray-100 text-center">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Montant paye</p>
                  <p className="text-2xl font-bold text-emerald-600">{formatCurrency(student.tuitionPaid)}</p>
                </div>
                <div className="py-4 border-b border-gray-100 text-center">
                  <p className={`text-xs uppercase tracking-wide mb-1 ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    Reste a payer
                  </p>
                  <p className={`text-2xl font-bold ${student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                  </p>
                </div>
              </div>

              {/* Payment Progress */}
              <div className="py-4 border-b border-gray-100">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Progression du paiement</span>
                  <span className="font-semibold">{Math.round((student.tuitionPaid / student.tuitionTotal) * 100)}%</span>
                </div>
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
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
              <div className="py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    student.tuitionStatus === 'paid' ? 'bg-emerald-500/10' :
                    student.tuitionStatus === 'partial' ? 'bg-amber-500/10' :
                    'bg-red-500/10'
                  }`}>
                    {student.tuitionStatus === 'paid' ? (
                      <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                    ) : student.tuitionStatus === 'partial' ? (
                      <Clock size={14} strokeWidth={1.5} className="text-amber-600" />
                    ) : (
                      <AlertTriangle size={14} strokeWidth={1.5} className="text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className={`font-semibold ${
                      student.tuitionStatus === 'paid' ? 'text-emerald-600' :
                      student.tuitionStatus === 'partial' ? 'text-amber-600' :
                      'text-red-600'
                    }`}>
                      {student.tuitionStatus === 'paid' ? 'Scolarite soldee' :
                       student.tuitionStatus === 'partial' ? 'Paiement partiel' :
                       'Paiement en retard'}
                    </p>
                    <p className={`text-sm ${
                      student.tuitionStatus === 'paid' ? 'text-emerald-600' :
                      student.tuitionStatus === 'partial' ? 'text-amber-600' :
                      'text-red-600'
                    }`}>
                      {student.tuitionStatus === 'paid'
                        ? 'L\'etudiant est a jour de ses paiements.'
                        : student.tuitionStatus === 'partial'
                          ? 'L\'etudiant a effectue des paiements mais n\'est pas encore a jour.'
                          : 'L\'etudiant a des paiements en retard a regulariser.'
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
                <FileText size={14} strokeWidth={1.5} />
                Documents de l'etudiant
              </h3>
              <div className="text-center py-12 text-gray-500">
                <FileText size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">Fonctionnalite a venir</p>
                <p className="text-sm">La gestion des documents sera bientot disponible.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
