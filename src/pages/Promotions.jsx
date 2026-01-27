import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { generatePlanningFromPhases } from '../utils/generatePlanningFromPhases';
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

function StatCard({ icon: Icon, label, value, subValue, color }) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
        </div>
        <div className={`w-12 h-12 ${colorClasses[color]} rounded-xl flex items-center justify-center`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function PromotionCard({ promotion, students, cursus, onView, onEdit, onGeneratePlanning, onResetPlanning, planningEventsCount }) {
  // Match students by promotion._id (after migration)
  const promotionStudents = students.filter(s => String(s.promotionId) === String(promotion._id || promotion.id));
  const activeStudents = promotionStudents.filter(s => s.status === 'active');
  const averageCredits = promotionStudents.length > 0
    ? Math.round(promotionStudents.reduce((sum, s) => sum + s.credits, 0) / promotionStudents.length)
    : 0;

  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    upcoming: 'bg-blue-100 text-blue-700',
    completed: 'bg-gray-100 text-gray-700',
  };

  const statusLabels = {
    active: 'En cours',
    upcoming: 'À venir',
    completed: 'Terminée',
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
      <div className={`h-2 ${promotion.status === 'active' ? 'bg-gradient-to-r from-primary-500 to-primary-600' : 'bg-gray-200'}`}></div>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                {promotion.name}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[promotion.status]}`}>
                {statusLabels[promotion.status]}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-500">Année {promotion.year}</p>
              {promotionCursus && (
                <>
                  <span className="text-gray-300">•</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${promotionCursus.color} bg-opacity-20`}>
                    {promotionCursus.name}
                  </span>
                </>
              )}
            </div>
          </div>
          <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-white font-bold">
            {promotion.name.slice(0, 2)}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-gray-900">{promotionStudents.length}</p>
            <p className="text-xs text-gray-500">Étudiants</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-green-600">{activeStudents.length}</p>
            <p className="text-xs text-gray-500">Actifs</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-2xl font-bold text-primary-600">{averageCredits}</p>
            <p className="text-xs text-gray-500">Crédits moy.</p>
          </div>
        </div>

        {/* Planning Actions */}
        <div className="mb-4 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-700">Planification</span>
            <span className="text-xs text-gray-500">{planningEventsCount} événement(s)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onGeneratePlanning(promotion)}
              className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5"
              title="Générer automatiquement les événements à partir des phases des modules"
            >
              <PlayCircle size={14} />
              Lancer
            </button>
            <button
              onClick={() => onResetPlanning(promotion)}
              className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5"
              title="Supprimer tous les événements de planning de cette promotion"
            >
              <RotateCcw size={14} />
              Réinitialiser
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar size={16} />
            <span>{promotion.startDate} - {promotion.endDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onView(promotion)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Voir détails"
            >
              <Eye size={18} className="text-gray-500" />
            </button>
            <button
              onClick={() => onEdit(promotion)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Modifier"
            >
              <Edit size={18} className="text-gray-500" />
            </button>
          </div>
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
      setError('Aucune donnée à importer');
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Importer des étudiants</h2>
            <p className="text-sm text-gray-500">Promotion: {promotion.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Template Download */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <FileText className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-1">Besoin d'un modèle ?</h3>
                <p className="text-sm text-blue-700 mb-3">
                  Téléchargez le modèle CSV pour voir le format attendu
                </p>
                <button
                  onClick={downloadTemplate}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  <Download size={16} />
                  Télécharger le modèle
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
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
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
              className="w-full h-32 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Erreur</h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Preview */}
          {preview.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">
                Aperçu ({preview.length} étudiant{preview.length > 1 ? 's' : ''})
              </h3>
              <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 sticky top-0">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">#</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Prénom</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Nom</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Email</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Téléphone</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {preview.map((student, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-500">{idx + 1}</td>
                          <td className="px-4 py-2 text-gray-900">{student.firstName}</td>
                          <td className="px-4 py-2 text-gray-900">{student.lastName}</td>
                          <td className="px-4 py-2 text-gray-600">{student.email}</td>
                          <td className="px-4 py-2 text-gray-600">{student.phone || '-'}</td>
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
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleImport}
            disabled={preview.length === 0}
            className="px-6 py-2.5 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Upload size={18} />
            Importer {preview.length > 0 && `${preview.length} étudiant${preview.length > 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function PromotionDetailModal({ promotion, students, cursus, onClose, onEdit, onDelete, onImportStudents }) {
  // Match students by promotion._id (after migration)
  const promotionStudents = students.filter(s => String(s.promotionId) === String(promotion._id || promotion.id));
  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);
  const [activeTab, setActiveTab] = useState('overview');
  const [showImportModal, setShowImportModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 20;

  // Filter students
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

  // Pagination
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
                {promotion.name.slice(0, 2)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{promotion.name}</h2>
                <div className="flex items-center gap-2 text-gray-500">
                  <span>Année {promotion.year}</span>
                  {promotionCursus && (
                    <>
                      <span>•</span>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${promotionCursus.color} bg-opacity-20`}>
                        {promotionCursus.name}
                      </span>
                    </>
                  )}
                  <span>•</span>
                  <span>{promotion.startDate} - {promotion.endDate}</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="border-b border-gray-100">
          <div className="flex gap-1 px-6">
            {[
              { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
              { id: 'students', label: 'Étudiants', icon: Users },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <Users className="mx-auto text-blue-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-sm text-gray-500">Total étudiants</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <UserCheck className="mx-auto text-green-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-green-600">{stats.active}</p>
                  <p className="text-sm text-gray-500">Actifs</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-4 text-center">
                  <AlertTriangle className="mx-auto text-orange-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-orange-600">{stats.warning}</p>
                  <p className="text-sm text-gray-500">En alerte</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 text-center">
                  <Award className="mx-auto text-purple-600 mb-2" size={24} />
                  <p className="text-2xl font-bold text-purple-600">{stats.averageCredits}</p>
                  <p className="text-sm text-gray-500">Crédits moyens</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-4">Progression de la promotion</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all"
                        style={{ width: `${progressPercent}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-gray-900">{progressPercent}%</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {stats.averageCredits} / {stats.totalCredits} crédits en moyenne
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Répartition des statuts</h4>
                <div className="flex gap-2 h-8 rounded-lg overflow-hidden">
                  <div
                    className="bg-green-500 flex items-center justify-center text-white text-xs font-medium"
                    style={{ width: `${(stats.active / stats.total) * 100}%` }}
                  >
                    {stats.active > 0 && `${stats.active}`}
                  </div>
                  <div
                    className="bg-orange-500 flex items-center justify-center text-white text-xs font-medium"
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
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    <span className="text-gray-600">Actifs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded"></div>
                    <span className="text-gray-600">En alerte</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded"></div>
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
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un étudiant..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
                >
                  <Upload size={18} />
                  Importer CSV
                </button>
              </div>

              {/* Results count */}
              <div className="text-sm text-gray-500">
                {filteredStudents.length} étudiant{filteredStudents.length > 1 ? 's' : ''}
                {searchQuery && ` (${promotionStudents.length} au total)`}
              </div>

              {/* Students Table */}
              <div className="overflow-x-auto border border-gray-200 rounded-xl">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600">#</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600">Étudiant</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600">Matricule</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600">Email</th>
                      <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600">Crédits</th>
                      <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600">Statut</th>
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
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-semibold">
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
                            student.status === 'active' ? 'bg-green-100 text-green-700' :
                            student.status === 'warning' ? 'bg-orange-100 text-orange-700' :
                            'bg-red-100 text-red-700'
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
                      className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Précédent
                    </button>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              )}

              {filteredStudents.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Users className="mx-auto mb-2 opacity-50" size={32} />
                  <p>{searchQuery ? 'Aucun résultat' : 'Aucun étudiant dans cette promotion'}</p>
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
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={() => onDelete(promotion.id)}
            className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <Trash2 size={18} />
            Supprimer
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
            >
              Fermer
            </button>
            <button
              onClick={() => onEdit(promotion)}
              className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2"
            >
              <Edit size={18} />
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {promotion ? 'Modifier la promotion' : 'Nouvelle promotion'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la promotion *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Tek1 2024"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cursus *</label>
            <select
              required
              value={formData.cursusId}
              onChange={(e) => setFormData({...formData, cursusId: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Sélectionner un cursus</option>
              {cursus.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Année *</label>
              <input
                type="number"
                required
                value={formData.year}
                onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Crédits totaux *</label>
              <input
                type="number"
                required
                value={formData.totalCredits}
                onChange={(e) => setFormData({...formData, totalCredits: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin *</label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="upcoming">À venir</option>
              <option value="active">En cours</option>
              <option value="completed">Terminée</option>
            </select>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Airtable Table ID (pour l'import de candidats)
            </label>
            <input
              type="text"
              value={formData.airtableTableId}
              onChange={(e) => setFormData({...formData, airtableTableId: e.target.value})}
              placeholder="Ex: tbl0nMwHqrgWB1y0u"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              L'ID de la table Airtable contenant les candidats pour cette promotion (optionnel)
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {promotion ? 'Enregistrer' : 'Créer la promotion'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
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
  // API Store for promotions
  const {
    promotions,
    loading,
    errors,
    fetchPromotions,
    addPromotion: apiAddPromotion,
    updatePromotion: apiUpdatePromotion,
    deletePromotion: apiDeletePromotion
  } = useApiStore();

  // API Store for students
  const {
    students,
    fetchStudents,
    addStudent
  } = useApiStore();

  // Legacy store for other data (will be migrated later)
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

  // Load data from API on mount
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
    if (confirm('Êtes-vous sûr de vouloir supprimer cette promotion ? Cette action est irréversible.')) {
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
    // Import students from CSV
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
    if (!confirm(`Générer la planification pour ${promotion.name}?\n\nCela va créer tous les événements à partir des phases configurées dans les modules.`)) {
      return;
    }

    try {
      const generatedEvents = generatePlanningFromPhases(promotion, modules, pedagogicalTeam, rooms);

      if (generatedEvents.length === 0) {
        console.log('Aucun événement à générer. Vérifiez que les modules ont des phases configurées.');
        return;
      }

      generatedEvents.forEach(event => {
        addPlanningEvent(event);
      });

      console.log(`✅ ${generatedEvents.length} événements générés avec succès pour ${promotion.name}!`);
    } catch (error) {
      console.error('Erreur lors de la génération du planning:', error);
      console.log('❌ Erreur lors de la génération du planning. Vérifiez la console pour plus de détails.');
    }
  };

  const handleResetPlanning = (promotion) => {
    const promotionEvents = planningEvents.filter(e => String(e.promotionId) === String(promotion._id || promotion.id));

    if (promotionEvents.length === 0) {
      console.log('Aucun événement de planning pour cette promotion.');
      return;
    }

    if (!confirm(`Supprimer tous les ${promotionEvents.length} événements de planning pour ${promotion.name}?\n\nCette action est irréversible.`)) {
      return;
    }

    promotionEvents.forEach(event => {
      deletePlanningEvent(event.id);
    });

    console.log(`✅ ${promotionEvents.length} événements supprimés avec succès!`);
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

  // Loading state
  if (loading.promotions && promotions.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des promotions...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.promotions) {
    return (
      <div className="p-8">
        <div className="max-w-2xl mx-auto p-6 bg-red-50 border border-red-200 rounded-2xl">
          <h2 className="text-xl font-bold text-red-700 mb-2">Erreur de chargement</h2>
          <p className="text-red-600 mb-4">{errors.promotions}</p>
          <button
            onClick={() => fetchPromotions()}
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
          label="Total étudiants"
          value={stats.totalStudents}
          color="purple"
        />
        <StatCard
          icon={TrendingUp}
          label="Taille moyenne"
          value={stats.averageSize}
          subValue="étudiants/promo"
          color="orange"
        />
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Rechercher une promotion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">En cours</option>
              <option value="upcoming">À venir</option>
              <option value="completed">Terminées</option>
            </select>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium w-full md:w-auto justify-center"
          >
            <Plus size={18} />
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
        <div className="bg-white rounded-2xl p-12 text-center">
          <GraduationCap className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune promotion trouvée</h3>
          <p className="text-gray-500 mb-4">Créez votre première promotion pour commencer.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            <Plus size={18} />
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
