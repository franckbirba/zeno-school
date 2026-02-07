import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { generatePlanningFromPhases } from '../utils/generatePlanningFromPhases';
import { StatCard, LoadingSpinner } from '../components/ui';
import {
  Users,
  Plus,
  Search,
  Calendar,
  GraduationCap,
  TrendingUp,
  Clock,
  CheckCircle,
  X,
  Edit,
  Trash2,
  ChevronRight,
  BookOpen,
  Award,
  UserCheck,
  AlertTriangle,
  BarChart3,
  Eye,
  Upload,
  Download,
  FileText,
  PlayCircle,
  RotateCcw
} from 'lucide-react';

function PromotionCard({ promotion, students, cursus, onView, onEdit, onGeneratePlanning, onResetPlanning, planningEventsCount }) {
  const promotionStudents = students.filter(s => String(s.promotionId) === String(promotion._id || promotion.id));
  const activeStudents = promotionStudents.filter(s => s.status === 'active');
  const averageCredits = promotionStudents.length > 0
    ? Math.round(promotionStudents.reduce((sum, s) => sum + s.credits, 0) / promotionStudents.length)
    : 0;

  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);

  const statusColors = {
    active: 'bg-emerald-500/10 text-emerald-600',
    upcoming: 'bg-primary-500/10 text-primary-600',
    completed: 'bg-gray-500/10 text-gray-600',
  };

  const statusLabels = {
    active: 'En cours',
    upcoming: 'A venir',
    completed: 'Terminee',
  };

  return (
    <div className="bg-gray-50 rounded-2xl p-6 hover:bg-gray-100/80 transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {promotion.name}
            </h3>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[promotion.status]}`}>
              {statusLabels[promotion.status]}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-500">Annee {promotion.year}</p>
            {promotionCursus && (
              <>
                <span className="text-gray-300">-</span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-lg bg-violet-500/10 text-violet-600">
                  {promotionCursus.name}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center text-white font-semibold">
          {promotion.name.slice(0, 2)}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 bg-white rounded-xl">
          <p className="text-xl font-semibold text-gray-900">{promotionStudents.length}</p>
          <p className="text-xs text-gray-500">Etudiants</p>
        </div>
        <div className="text-center p-3 bg-white rounded-xl">
          <p className="text-xl font-semibold text-emerald-600">{activeStudents.length}</p>
          <p className="text-xs text-gray-500">Actifs</p>
        </div>
        <div className="text-center p-3 bg-white rounded-xl">
          <p className="text-xl font-semibold text-primary-600">{averageCredits}</p>
          <p className="text-xs text-gray-500">Credits moy.</p>
        </div>
      </div>

      {/* Planning Actions */}
      <div className="mb-4 p-4 bg-white rounded-xl">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-gray-700">Planification</span>
          <span className="text-xs text-gray-500">{planningEventsCount} evenement(s)</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onGeneratePlanning(promotion)}
            className="btn-primary flex-1 px-3 py-2 text-xs font-medium flex items-center justify-center gap-1.5"
            title="Generer automatiquement les evenements a partir des phases des modules"
          >
            <PlayCircle size={14} strokeWidth={1.75} />
            Lancer
          </button>
          <button
            onClick={() => onResetPlanning(promotion)}
            className="flex-1 px-3 py-2 bg-red-500/10 text-red-600 hover:bg-red-500/20 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5"
            title="Supprimer tous les evenements de planning de cette promotion"
          >
            <RotateCcw size={14} strokeWidth={1.75} />
            Reinitialiser
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar size={16} strokeWidth={1.75} />
          <span>{promotion.startDate} - {promotion.endDate}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(promotion)}
            className="p-2 hover:bg-white rounded-xl transition-colors"
            title="Voir details"
          >
            <Eye size={18} strokeWidth={1.75} className="text-gray-500" />
          </button>
          <button
            onClick={() => onEdit(promotion)}
            className="p-2 hover:bg-white rounded-xl transition-colors"
            title="Modifier"
          >
            <Edit size={18} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

function CSVImportModal({ promotion, onClose, onImport }) {
  const [csvContent, setCsvContent] = useState('');
  const [preview, setPreview] = useState([]);
  const [error, setError] = useState('');

  const parseCSV = (content) => {
    const lines = content.trim().split('\n').filter(line => {
      const trimmed = line.trim();
      return trimmed && !trimmed.startsWith('#');
    });

    const parsed = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const parts = line.split(/\s+/);

      if (parts.length < 2) continue;

      const firstName = parts[0];
      const lastName = parts[1];
      const group = parts[2] || 'students';
      const tel = parts[3] && parts[3] !== '-' ? parts[3] : '';
      const email = parts[4] && parts[4] !== '-' ? parts[4] : `${firstName.toLowerCase()}.${lastName.toLowerCase()}@epitech.ci`;
      const language = parts[5] || 'fr';

      parsed.push({
        firstName,
        lastName,
        group,
        phone: tel,
        email,
        language,
        lineNumber: i + 1
      });
    }

    return parsed;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setCsvContent(content);
      try {
        const parsed = parseCSV(content);
        setPreview(parsed);
        setError('');
      } catch (err) {
        setError('Erreur lors de la lecture du fichier CSV');
      }
    };
    reader.readAsText(file);
  };

  const handleTextChange = (e) => {
    const content = e.target.value;
    setCsvContent(content);
    try {
      const parsed = parseCSV(content);
      setPreview(parsed);
      setError('');
    } catch (err) {
      setError('Format CSV invalide');
    }
  };

  const handleImport = () => {
    if (preview.length === 0) {
      setError('Aucune donnee a importer');
      return;
    }
    onImport(preview);
    onClose();
  };

  const downloadTemplate = () => {
    const template = `# ============================================
# FORMAT: firstname lastname group tel external_email default_language
# Champs optionnels: utiliser "-" ou laisser vide pour ignorer
# ============================================
# firstname lastname group tel external_email default_language
John Doe students +33123456789 john.doe@example.com FR
Jane Smith students - jane.smith@example.com EN
Bob Johnson students +33987654321 - FR`;

    const blob = new Blob([template], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_import_students.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 flex items-center justify-between">
          <div>
            <h2 className="heading-2 text-gray-900">Importer des etudiants</h2>
            <p className="text-sm text-gray-500 mt-1">Promotion: {promotion.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Template Download */}
          <div className="bg-primary-500/10 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <FileText className="text-primary-600 flex-shrink-0 mt-0.5" size={20} strokeWidth={1.75} />
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">Besoin d'un modele ?</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Telechargez le modele CSV pour voir le format attendu
                </p>
                <button
                  onClick={downloadTemplate}
                  className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
                >
                  <Download size={16} strokeWidth={1.75} />
                  Telecharger le modele
                </button>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Charger un fichier CSV/TXT
            </label>
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-medium file:bg-primary-500/10 file:text-primary-600 hover:file:bg-primary-500/20"
            />
          </div>

          {/* Text Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ou collez le contenu directement
            </label>
            <textarea
              value={csvContent}
              onChange={handleTextChange}
              placeholder="firstname lastname group tel external_email default_language
John Doe students +33123456789 john.doe@example.com FR"
              className="input w-full h-32 font-mono text-sm"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} strokeWidth={1.75} />
              <div>
                <h3 className="font-semibold text-red-700 mb-1">Erreur</h3>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
          )}

          {/* Preview */}
          {preview.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">
                Apercu ({preview.length} etudiant{preview.length > 1 ? 's' : ''})
              </h3>
              <div className="bg-gray-50 rounded-2xl overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 sticky top-0">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">#</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Prenom</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Nom</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Telephone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {preview.map((student, idx) => (
                        <tr key={idx} className="hover:bg-gray-100">
                          <td className="px-4 py-2.5 text-gray-500">{idx + 1}</td>
                          <td className="px-4 py-2.5 text-gray-900">{student.firstName}</td>
                          <td className="px-4 py-2.5 text-gray-900">{student.lastName}</td>
                          <td className="px-4 py-2.5 text-gray-600">{student.email}</td>
                          <td className="px-4 py-2.5 text-gray-600">{student.phone || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 flex items-center justify-between">
          <button
            onClick={onClose}
            className="btn-secondary px-6 py-2.5"
          >
            Annuler
          </button>
          <button
            onClick={handleImport}
            disabled={preview.length === 0}
            className="btn-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={18} strokeWidth={1.75} />
            Importer {preview.length > 0 && `${preview.length} etudiant${preview.length > 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function PromotionDetailModal({ promotion, students, cursus, onClose, onEdit, onDelete, onImportStudents }) {
  const promotionStudents = students.filter(s => String(s.promotionId) === String(promotion._id || promotion.id));
  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);
  const [activeTab, setActiveTab] = useState('overview');
  const [showImportModal, setShowImportModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 20;

  const filteredStudents = promotionStudents.filter(student => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      student.firstName.toLowerCase().includes(search) ||
      student.lastName.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search) ||
      student.matricule?.toLowerCase().includes(search)
    );
  });

  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
  const startIndex = (currentPage - 1) * studentsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + studentsPerPage);

  const stats = {
    total: promotionStudents.length,
    active: promotionStudents.filter(s => s.status === 'active').length,
    warning: promotionStudents.filter(s => s.status === 'warning').length,
    suspended: promotionStudents.filter(s => s.status === 'suspended').length,
    averageCredits: promotionStudents.length > 0
      ? Math.round(promotionStudents.reduce((sum, s) => sum + s.credits, 0) / promotionStudents.length)
      : 0,
    totalCredits: promotion.totalCredits || 60,
  };

  const progressPercent = Math.round((stats.averageCredits / stats.totalCredits) * 100);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center text-white text-xl font-semibold">
                {promotion.name.slice(0, 2)}
              </div>
              <div>
                <h2 className="heading-2 text-gray-900">{promotion.name}</h2>
                <div className="flex items-center gap-2 text-gray-500 mt-1">
                  <span>Annee {promotion.year}</span>
                  {promotionCursus && (
                    <>
                      <span>-</span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-lg bg-violet-500/10 text-violet-600">
                        {promotionCursus.name}
                      </span>
                    </>
                  )}
                  <span>-</span>
                  <span>{promotion.startDate} - {promotion.endDate}</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={18} strokeWidth={1.75} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="px-6">
          <div className="flex gap-1">
            {[
              { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
              { id: 'students', label: 'Etudiants', icon: Users },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-xl transition-colors ${
                  activeTab === tab.id
                    ? 'bg-gray-50 text-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon size={16} strokeWidth={1.75} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 bg-gray-50 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 text-center">
                  <Users className="mx-auto text-primary-600 mb-2" size={20} strokeWidth={1.75} />
                  <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
                  <p className="text-sm text-gray-500">Total etudiants</p>
                </div>
                <div className="bg-white rounded-2xl p-4 text-center">
                  <UserCheck className="mx-auto text-emerald-600 mb-2" size={20} strokeWidth={1.75} />
                  <p className="text-2xl font-semibold text-emerald-600">{stats.active}</p>
                  <p className="text-sm text-gray-500">Actifs</p>
                </div>
                <div className="bg-white rounded-2xl p-4 text-center">
                  <AlertTriangle className="mx-auto text-amber-600 mb-2" size={20} strokeWidth={1.75} />
                  <p className="text-2xl font-semibold text-amber-600">{stats.warning}</p>
                  <p className="text-sm text-gray-500">En alerte</p>
                </div>
                <div className="bg-white rounded-2xl p-4 text-center">
                  <Award className="mx-auto text-violet-600 mb-2" size={20} strokeWidth={1.75} />
                  <p className="text-2xl font-semibold text-violet-600">{stats.averageCredits}</p>
                  <p className="text-sm text-gray-500">Credits moyens</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Progression de la promotion</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full transition-all"
                        style={{ width: `${progressPercent}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-lg font-semibold text-gray-900">{progressPercent}%</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {stats.averageCredits} / {stats.totalCredits} credits en moyenne
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Repartition des statuts</h4>
                <div className="flex gap-1 h-8 rounded-xl overflow-hidden">
                  <div
                    className="bg-emerald-500 flex items-center justify-center text-white text-xs font-medium"
                    style={{ width: `${(stats.active / stats.total) * 100}%` }}
                  >
                    {stats.active > 0 && `${stats.active}`}
                  </div>
                  <div
                    className="bg-amber-500 flex items-center justify-center text-white text-xs font-medium"
                    style={{ width: `${(stats.warning / stats.total) * 100}%` }}
                  >
                    {stats.warning > 0 && `${stats.warning}`}
                  </div>
                  <div
                    className="bg-red-500 flex items-center justify-center text-white text-xs font-medium"
                    style={{ width: `${(stats.suspended / stats.total) * 100}%` }}
                  >
                    {stats.suspended > 0 && `${stats.suspended}`}
                  </div>
                </div>
                <div className="flex items-center gap-6 mt-3 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                    <span className="text-gray-600">Actifs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                    <span className="text-gray-600">En alerte</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-gray-600">Suspendus</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-4">
              {/* Search and Actions Bar */}
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un etudiant..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="input w-full pl-10"
                  />
                </div>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="btn-primary flex items-center gap-2 px-4 py-2"
                >
                  <Upload size={18} strokeWidth={1.75} />
                  Importer CSV
                </button>
              </div>

              {/* Results count */}
              <div className="text-sm text-gray-500">
                {filteredStudents.length} etudiant{filteredStudents.length > 1 ? 's' : ''}
                {searchQuery && ` (${promotionStudents.length} au total)`}
              </div>

              {/* Students Table */}
              <div className="bg-white rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">#</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Etudiant</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Matricule</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Email</th>
                      <th className="text-center py-3 px-4 text-xs font-medium text-gray-500">Credits</th>
                      <th className="text-center py-3 px-4 text-xs font-medium text-gray-500">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedStudents.map((student, idx) => (
                      <tr key={student._id || student.id} className="hover:bg-gray-50">
                        <td className="py-2.5 px-4 text-sm text-gray-500">
                          {startIndex + idx + 1}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs font-medium">
                              {student.firstName[0]}{student.lastName[0]}
                            </div>
                            <span className="font-medium text-gray-900 text-sm">
                              {student.firstName} {student.lastName}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-sm text-gray-600">
                          {student.matricule || '-'}
                        </td>
                        <td className="py-2.5 px-4 text-sm text-gray-600">{student.email}</td>
                        <td className="py-2.5 px-4 text-center text-sm">
                          <span className="font-medium text-gray-900">{student.credits || 0}</span>
                          <span className="text-gray-400">/{stats.totalCredits}</span>
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            student.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' :
                            student.status === 'warning' ? 'bg-amber-500/10 text-amber-600' :
                            'bg-red-500/10 text-red-600'
                          }`}>
                            {student.status === 'active' ? 'Actif' :
                             student.status === 'warning' ? 'En alerte' : 'Suspendu'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <div className="text-sm text-gray-500">
                    Page {currentPage} sur {totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Precedent
                    </button>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="btn-secondary px-3 py-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              )}

              {filteredStudents.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Users className="mx-auto mb-2 opacity-50" size={32} strokeWidth={1.75} />
                  <p>{searchQuery ? 'Aucun resultat' : 'Aucun etudiant dans cette promotion'}</p>
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setCurrentPage(1);
                      }}
                      className="mt-3 text-sm text-primary-600 hover:text-primary-700"
                    >
                      Effacer la recherche
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer with actions */}
        <div className="p-6 bg-white flex items-center justify-between">
          <button
            onClick={() => onDelete(promotion.id)}
            className="px-4 py-2 text-red-600 hover:bg-red-500/10 rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <Trash2 size={18} strokeWidth={1.75} />
            Supprimer
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="btn-secondary px-4 py-2"
            >
              Fermer
            </button>
            <button
              onClick={() => onEdit(promotion)}
              className="btn-primary px-4 py-2 flex items-center gap-2"
            >
              <Edit size={18} strokeWidth={1.75} />
              Modifier
            </button>
          </div>
        </div>

        {/* CSV Import Modal */}
        {showImportModal && (
          <CSVImportModal
            promotion={promotion}
            onClose={() => setShowImportModal(false)}
            onImport={(studentsData) => {
              onImportStudents(studentsData);
              setShowImportModal(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

function AddEditPromotionModal({ promotion, onClose, onSave, cursus }) {
  const [formData, setFormData] = useState({
    name: promotion?.name || '',
    year: promotion?.year || new Date().getFullYear(),
    startDate: promotion?.startDate || '',
    endDate: promotion?.endDate || '',
    totalCredits: promotion?.totalCredits || 60,
    status: promotion?.status || 'upcoming',
    cursusId: promotion?.cursusId || '',
    airtableTableId: promotion?.airtableTableId || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="heading-2 text-gray-900">
              {promotion ? 'Modifier la promotion' : 'Nouvelle promotion'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={18} strokeWidth={1.75} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom de la promotion *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Tek1 2024"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Cursus *</label>
            <select
              required
              value={formData.cursusId}
              onChange={(e) => setFormData({...formData, cursusId: e.target.value})}
              className="input w-full"
            >
              <option value="">Selectionner un cursus</option>
              {cursus.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Annee *</label>
              <input
                type="number"
                required
                value={formData.year}
                onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Credits totaux *</label>
              <input
                type="number"
                required
                value={formData.totalCredits}
                onChange={(e) => setFormData({...formData, totalCredits: parseInt(e.target.value)})}
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date de debut *</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date de fin *</label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="input w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Statut</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              className="input w-full"
            >
              <option value="upcoming">A venir</option>
              <option value="active">En cours</option>
              <option value="completed">Terminee</option>
            </select>
          </div>

          <div className="pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Airtable Table ID (pour l'import de candidats)
            </label>
            <input
              type="text"
              value={formData.airtableTableId}
              onChange={(e) => setFormData({...formData, airtableTableId: e.target.value})}
              placeholder="Ex: tbl0nMwHqrgWB1y0u"
              className="input w-full font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1.5">
              L'ID de la table Airtable contenant les candidats pour cette promotion (optionnel)
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="btn-primary flex-1 py-2.5"
            >
              {promotion ? 'Enregistrer' : 'Creer la promotion'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-6 py-2.5"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Promotions() {
  const {
    promotions,
    loading,
    errors,
    fetchPromotions,
    addPromotion: apiAddPromotion,
    updatePromotion: apiUpdatePromotion,
    deletePromotion: apiDeletePromotion
  } = useApiStore();

  const {
    students,
    fetchStudents,
    addStudent
  } = useApiStore();

  const {
    cursus,
    modules,
    pedagogicalTeam,
    rooms,
    planningEvents,
    addPlanningEvent,
    deletePlanningEvent
  } = useAppStore();

  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchPromotions();
    fetchStudents();
  }, []);

  const handleSavePromotion = async (formData) => {
    try {
      if (editingPromotion) {
        await apiUpdatePromotion(editingPromotion._id || editingPromotion.id, formData);
      } else {
        await apiAddPromotion(formData);
      }
      setShowAddModal(false);
      setEditingPromotion(null);
    } catch (error) {
      console.error('Error saving promotion:', error);
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleEditPromotion = (promotion) => {
    setEditingPromotion(promotion);
    setShowAddModal(true);
    setSelectedPromotion(null);
  };

  const handleDeletePromotion = async (id) => {
    if (confirm('Etes-vous sur de vouloir supprimer cette promotion ? Cette action est irreversible.')) {
      try {
        await apiDeletePromotion(id);
        setSelectedPromotion(null);
      } catch (error) {
        console.error('Error deleting promotion:', error);
        alert(`Erreur: ${error.message}`);
      }
    }
  };

  const handleImportStudents = (promotion, studentsData) => {
    studentsData.forEach(data => {
      const newStudent = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        promotionId: promotion.id,
        promoName: promotion.name,
        status: 'active',
        gpa: 0,
        credits: 0,
        totalCredits: promotion.totalCredits || 60,
        attendanceRate: 100,
        tuitionTotal: 3000000,
        tuitionPaid: 0,
        tuitionStatus: 'late',
        address: '-',
        birthDate: '2000-01-01',
        emergencyContact: '-',
      };
      addStudent(newStudent);
    });
  };

  const handleGeneratePlanning = (promotion) => {
    if (!confirm(`Generer la planification pour ${promotion.name}?\n\nCela va creer tous les evenements a partir des phases configurees dans les modules.`)) {
      return;
    }

    try {
      const generatedEvents = generatePlanningFromPhases(promotion, modules, pedagogicalTeam, rooms);

      if (generatedEvents.length === 0) {
        console.log('Aucun evenement a generer. Verifiez que les modules ont des phases configurees.');
        return;
      }

      generatedEvents.forEach(event => {
        addPlanningEvent(event);
      });

      console.log(`${generatedEvents.length} evenements generes avec succes pour ${promotion.name}!`);
    } catch (error) {
      console.error('Erreur lors de la generation du planning:', error);
      console.log('Erreur lors de la generation du planning. Verifiez la console pour plus de details.');
    }
  };

  const handleResetPlanning = (promotion) => {
    const promotionEvents = planningEvents.filter(e => String(e.promotionId) === String(promotion._id || promotion.id));

    if (promotionEvents.length === 0) {
      console.log('Aucun evenement de planning pour cette promotion.');
      return;
    }

    if (!confirm(`Supprimer tous les ${promotionEvents.length} evenements de planning pour ${promotion.name}?\n\nCette action est irreversible.`)) {
      return;
    }

    promotionEvents.forEach(event => {
      deletePlanningEvent(event.id);
    });

    console.log(`${promotionEvents.length} evenements supprimes avec succes!`);
  };

  const filteredPromotions = promotions.filter(p => {
    const matchesSearch = searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: promotions.length,
    active: promotions.filter(p => p.status === 'active').length,
    totalStudents: students.length,
    averageSize: promotions.length > 0
      ? Math.round(students.length / promotions.length)
      : 0
  };

  if (loading.promotions && promotions.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Chargement des promotions...</p>
        </div>
      </div>
    );
  }

  if (errors.promotions) {
    return (
      <div className="p-8">
        <div className="max-w-2xl mx-auto p-6 bg-red-500/10 rounded-2xl">
          <h2 className="heading-2 text-red-700 mb-2">Erreur de chargement</h2>
          <p className="text-red-600 mb-4">{errors.promotions}</p>
          <button
            onClick={() => fetchPromotions()}
            className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            Reessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={GraduationCap}
          label="Total promotions"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Promotions actives"
          value={stats.active}
          color="green"
        />
        <StatCard
          icon={Users}
          label="Total etudiants"
          value={stats.totalStudents}
          color="purple"
        />
        <StatCard
          icon={TrendingUp}
          label="Taille moyenne"
          value={stats.averageSize}
          subValue="etudiants/promo"
          color="orange"
        />
      </div>

      {/* Toolbar */}
      <div className="bg-gray-50 rounded-2xl p-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} strokeWidth={1.75} />
              <input
                type="text"
                placeholder="Rechercher une promotion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input w-full pl-10"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">En cours</option>
              <option value="upcoming">A venir</option>
              <option value="completed">Terminees</option>
            </select>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2 px-4 py-2 w-full md:w-auto justify-center"
          >
            <Plus size={18} strokeWidth={1.75} />
            Nouvelle promotion
          </button>
        </div>
      </div>

      {/* Promotions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPromotions.map(promotion => {
          const promotionEventsCount = planningEvents.filter(e => String(e.promotionId) === String(promotion._id || promotion.id)).length;

          return (
            <PromotionCard
              key={promotion._id || promotion.id}
              promotion={promotion}
              students={students}
              cursus={cursus}
              onView={setSelectedPromotion}
              onEdit={handleEditPromotion}
              onGeneratePlanning={handleGeneratePlanning}
              onResetPlanning={handleResetPlanning}
              planningEventsCount={promotionEventsCount}
            />
          );
        })}
      </div>

      {filteredPromotions.length === 0 && (
        <div className="bg-gray-50 rounded-2xl p-12 text-center">
          <GraduationCap className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.75} />
          <h3 className="heading-3 text-gray-900 mb-2">Aucune promotion trouvee</h3>
          <p className="text-gray-500 mb-4">Creez votre premiere promotion pour commencer.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2"
          >
            <Plus size={18} strokeWidth={1.75} />
            Nouvelle promotion
          </button>
        </div>
      )}

      {/* Modals */}
      {selectedPromotion && (
        <PromotionDetailModal
          promotion={selectedPromotion}
          students={students}
          cursus={cursus}
          onClose={() => setSelectedPromotion(null)}
          onEdit={handleEditPromotion}
          onDelete={handleDeletePromotion}
          onImportStudents={(studentsData) => handleImportStudents(selectedPromotion, studentsData)}
        />
      )}

      {showAddModal && (
        <AddEditPromotionModal
          promotion={editingPromotion}
          cursus={cursus}
          onClose={() => {
            setShowAddModal(false);
            setEditingPromotion(null);
          }}
          onSave={handleSavePromotion}
        />
      )}
    </div>
  );
}
