import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Plus, Edit2, Trash2, Eye, Save, X, Upload, Download,
  FileText, BarChart3, BookOpen, Filter, Search, Clock, Target, AlertCircle,
  CheckCircle, XCircle, Play, Archive, MoreVertical, Copy
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api';

const API_BASE = `${getApiUrl()}/api`;

export default function QuizManagement() {
  const { token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('quizzes'); // quizzes, questions, import, stats
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Quiz state
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizForm, setQuizForm] = useState({
    name: '',
    description: '',
    type: 'admission',
    specialty: '',
    duration: 3600,
    passingScore: 70,
    maxAttempts: 2,
    randomizeQuestions: true,
    randomizeChoices: true,
    showCorrectAnswers: true,
    status: 'draft',
    questions: []
  });

  // Question state
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    text: '',
    type: 'single-choice',
    category: '',
    difficulty: 'medium',
    choices: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ],
    explanation: '',
    points: 1
  });

  // CSV Import state
  const [csvContent, setCsvContent] = useState('');
  const [importPreview, setImportPreview] = useState(null);

  // Filters
  const [questionFilters, setQuestionFilters] = useState({
    category: '',
    difficulty: '',
    type: '',
    search: ''
  });

  useEffect(() => {
    loadQuizzes();
    loadQuestions();
  }, []);

  // API Calls
  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/quizzes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setQuizzes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Erreur lors du chargement des quiz');
    } finally {
      setLoading(false);
    }
  };

  const loadQuestions = async () => {
    try {
      const params = new URLSearchParams(questionFilters);
      const response = await fetch(`${API_BASE}/questions?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setQuestions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Erreur lors du chargement des questions');
    }
  };

  const saveQuiz = async (dataToSave = quizForm) => {
    try {
      setLoading(true);
      const url = editingQuiz
        ? `${API_BASE}/quizzes/${editingQuiz._id}`
        : `${API_BASE}/quizzes`;

      const response = await fetch(url, {
        method: editingQuiz ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dataToSave)
      });

      if (response.ok) {
        setSuccess(editingQuiz ? 'Quiz mis à jour' : 'Quiz créé');
        resetQuizForm();
        loadQuizzes();
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (id) => {
    if (!window.confirm('Supprimer ce quiz ?')) return;

    try {
      await fetch(`${API_BASE}/quizzes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Quiz supprimé');
      loadQuizzes();
    } catch (err) {
      setError('Erreur lors de la suppression');
    }
  };

  const saveQuestion = async () => {
    try {
      setLoading(true);
      const url = editingQuestion
        ? `${API_BASE}/questions/${editingQuestion._id}`
        : `${API_BASE}/questions`;

      const response = await fetch(url, {
        method: editingQuestion ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(questionForm)
      });

      if (response.ok) {
        setSuccess(editingQuestion ? 'Question mise à jour' : 'Question créée');
        resetQuestionForm();
        loadQuestions();
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuestion = async (id) => {
    if (!window.confirm('Supprimer cette question ?')) return;

    try {
      await fetch(`${API_BASE}/questions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Question supprimée');
      loadQuestions();
    } catch (err) {
      setError('Erreur lors de la suppression');
    }
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setCsvContent(event.target.result);
      parseCSVPreview(event.target.result);
    };
    reader.readAsText(file);
  };

  const parseCSVPreview = (content) => {
    const lines = content.trim().split('\n');
    const preview = lines.slice(0, 6).map(line => {
      const values = line.split(',');
      return {
        question: values[0] || '',
        choiceA: values[1] || '',
        choiceB: values[2] || '',
        correct: values[5] || ''
      };
    });
    setImportPreview(preview);
  };

  const importCSV = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/questions/import`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ csvContent })
      });

      const result = await response.json();
      if (response.ok && result.imported !== undefined) {
        setSuccess(`${result.imported} questions importées`);
        setCsvContent('');
        setImportPreview(null);
        loadQuestions();
      } else {
        setError(result.error || `Erreur: ${result.errors?.length || 0} erreurs détectées`);
      }
    } catch (err) {
      setError('Erreur lors de l\'importation');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async () => {
    try {
      const params = new URLSearchParams(questionFilters);
      const response = await fetch(`${API_BASE}/questions/export?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `questions-${Date.now()}.csv`;
      a.click();
      setSuccess('Export réussi');
    } catch (err) {
      setError('Erreur lors de l\'export');
    }
  };

  const resetQuizForm = () => {
    setQuizForm({
      name: '',
      description: '',
      type: 'admission',
      specialty: '',
      duration: 3600,
      passingScore: 70,
      maxAttempts: 2,
      randomizeQuestions: true,
      randomizeChoices: true,
      showCorrectAnswers: true,
      status: 'draft',
      questions: []
    });
    setEditingQuiz(null);
    setShowQuizForm(false);
  };

  const resetQuestionForm = () => {
    setQuestionForm({
      text: '',
      type: 'single-choice',
      category: '',
      difficulty: 'medium',
      choices: [
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false }
      ],
      explanation: '',
      points: 1
    });
    setEditingQuestion(null);
    setShowQuestionForm(false);
  };

  const updateChoice = (index, field, value) => {
    const newChoices = [...questionForm.choices];
    newChoices[index] = { ...newChoices[index], [field]: value };
    setQuestionForm({ ...questionForm, choices: newChoices });
  };

  const addChoice = () => {
    setQuestionForm({
      ...questionForm,
      choices: [...questionForm.choices, { text: '', isCorrect: false }]
    });
  };

  const removeChoice = (index) => {
    const newChoices = questionForm.choices.filter((_, i) => i !== index);
    setQuestionForm({ ...questionForm, choices: newChoices });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des QCM</h1>
          <p className="text-gray-600 mt-1">
            Administration des quiz et questions pour les tests d'admission
          </p>
        </div>

        <div className="flex gap-2">
          {activeTab === 'quizzes' && (
            <button
              onClick={() => setShowQuizForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
            >
              <Plus size={20} />
              Nouveau Quiz
            </button>
          )}
          {activeTab === 'questions' && (
            <>
              <button
                onClick={() => setActiveTab('import')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
              >
                <Upload size={20} />
                Importer CSV
              </button>
              <button
                onClick={() => setShowQuestionForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
              >
                <Plus size={20} />
                Nouvelle Question
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <div className="flex-1">
            <p className="text-red-900 font-medium">Erreur</p>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
            <X size={20} />
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
          <div className="flex-1">
            <p className="text-green-900 font-medium">Succès</p>
            <p className="text-green-700 text-sm">{success}</p>
          </div>
          <button onClick={() => setSuccess(null)} className="text-green-600 hover:text-green-800">
            <X size={20} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'quizzes'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <ClipboardList size={20} />
            Quiz ({quizzes.length})
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'questions'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BookOpen size={20} />
            Banque de Questions ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'import'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Upload size={20} />
            Import/Export CSV
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'stats'
                ? 'border-b-2 border-indigo-600 text-indigo-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 size={20} />
            Statistiques
          </button>
        </div>

        <div className="p-6">
          {/* QUIZZES TAB */}
          {activeTab === 'quizzes' && (
            <div className="space-y-4">
              {showQuizForm ? (
                <QuizForm
                  form={quizForm}
                  setForm={setQuizForm}
                  onSave={saveQuiz}
                  onCancel={resetQuizForm}
                  loading={loading}
                  questions={questions}
                />
              ) : (
                <QuizList
                  quizzes={quizzes}
                  onEdit={(quiz) => {
                    setEditingQuiz(quiz);
                    setQuizForm(quiz);
                    setShowQuizForm(true);
                  }}
                  onDelete={deleteQuiz}
                />
              )}
            </div>
          )}

          {/* QUESTIONS TAB */}
          {activeTab === 'questions' && (
            <div className="space-y-4">
              {showQuestionForm ? (
                <QuestionForm
                  form={questionForm}
                  setForm={setQuestionForm}
                  onSave={saveQuestion}
                  onCancel={resetQuestionForm}
                  loading={loading}
                  updateChoice={updateChoice}
                  addChoice={addChoice}
                  removeChoice={removeChoice}
                />
              ) : (
                <>
                  <QuestionFilters
                    filters={questionFilters}
                    setFilters={setQuestionFilters}
                    onApply={loadQuestions}
                    onExport={exportCSV}
                  />
                  <QuestionList
                    questions={questions}
                    onEdit={(question) => {
                      setEditingQuestion(question);
                      setQuestionForm(question);
                      setShowQuestionForm(true);
                    }}
                    onDelete={deleteQuestion}
                  />
                </>
              )}
            </div>
          )}

          {/* IMPORT/EXPORT TAB */}
          {activeTab === 'import' && (
            <CSVImportExport
              csvContent={csvContent}
              setCsvContent={setCsvContent}
              importPreview={importPreview}
              onUpload={handleCSVUpload}
              onImport={importCSV}
              onExport={exportCSV}
              loading={loading}
            />
          )}

          {/* STATS TAB */}
          {activeTab === 'stats' && (
            <StatsView quizzes={quizzes} />
          )}
        </div>
      </div>
    </div>
  );
}

// Quiz Form Component
function QuizForm({ form, setForm, onSave, onCancel, loading, questions }) {
  const [selectedQuestions, setSelectedQuestions] = useState(form.questions || []);

  // Synchroniser selectedQuestions avec form.questions quand form change
  React.useEffect(() => {
    setSelectedQuestions(form.questions || []);
  }, [form.questions]);

  const toggleQuestion = (questionId) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  const handleSave = () => {
    onSave({ ...form, questions: selectedQuestions });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nom du Quiz *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            placeholder="Test d'admission 2024"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type *
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="admission">Test d'admission</option>
            <option value="technical">Test technique</option>
            <option value="language">Test de langue</option>
            <option value="other">Autre</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Spécialité
          </label>
          <select
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="">Aucune (commun à tous)</option>
            <option value="coding">Coding & Innovation</option>
            <option value="cybersecurity">Cybersécurité</option>
            <option value="data">Data Science & IA</option>
            <option value="cloud">Cloud Computing</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Durée (minutes) *
          </label>
          <input
            type="number"
            value={form.duration / 60}
            onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) * 60 })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            min="1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Score de passage (%) *
          </label>
          <input
            type="number"
            value={form.passingScore}
            onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            min="0"
            max="100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre de tentatives max *
          </label>
          <input
            type="number"
            value={form.maxAttempts}
            onChange={(e) => setForm({ ...form, maxAttempts: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            min="1"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            rows="3"
            placeholder="Description du quiz..."
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-medium text-gray-900">Options</h3>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.randomizeQuestions}
            onChange={(e) => setForm({ ...form, randomizeQuestions: e.target.checked })}
            className="rounded"
          />
          <span className="text-sm text-gray-700">Mélanger les questions</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.randomizeChoices}
            onChange={(e) => setForm({ ...form, randomizeChoices: e.target.checked })}
            className="rounded"
          />
          <span className="text-sm text-gray-700">Mélanger les choix de réponse</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.showCorrectAnswers}
            onChange={(e) => setForm({ ...form, showCorrectAnswers: e.target.checked })}
            className="rounded"
          />
          <span className="text-sm text-gray-700">Afficher les bonnes réponses après le test</span>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Statut
        </label>
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
        >
          <option value="draft">Brouillon</option>
          <option value="published">Publié</option>
          <option value="archived">Archivé</option>
        </select>
      </div>

      <div>
        <h3 className="font-medium text-gray-900 mb-3">
          Questions sélectionnées ({selectedQuestions.length})
        </h3>
        <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-xl p-4 space-y-2">
          {questions.map(q => (
            <label key={q._id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={selectedQuestions.includes(q._id)}
                onChange={() => toggleQuestion(q._id)}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-sm text-gray-900">{q.text}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                    {q.category || 'Sans catégorie'}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-600 rounded">
                    {q.difficulty}
                  </span>
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={loading || !form.name}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save size={20} />
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// Quiz List Component
function QuizList({ quizzes, onEdit, onDelete }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'published': return 'bg-green-100 text-green-700';
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'archived': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'published': return 'Publié';
      case 'draft': return 'Brouillon';
      case 'archived': return 'Archivé';
      default: return status;
    }
  };

  if (quizzes.length === 0) {
    return (
      <div className="text-center py-12">
        <ClipboardList className="mx-auto text-gray-400" size={48} />
        <p className="text-gray-600 mt-4">Aucun quiz créé</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {quizzes.map(quiz => (
        <div key={quiz._id} className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-semibold text-gray-900">{quiz.name}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(quiz.status)}`}>
                  {getStatusLabel(quiz.status)}
                </span>
              </div>

              {quiz.description && (
                <p className="text-sm text-gray-600 mb-3">{quiz.description}</p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock size={16} />
                  <span>{quiz.duration / 60} min</span>
                </div>
                <div className="flex items-center gap-1">
                  <Target size={16} />
                  <span>{quiz.passingScore}% requis</span>
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen size={16} />
                  <span>{quiz.questions?.length || 0} questions</span>
                </div>
                {quiz.specialty && (
                  <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs">
                    {quiz.specialty}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onEdit(quiz)}
                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                title="Modifier"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => onDelete(quiz._id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                title="Supprimer"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Question Form Component
function QuestionForm({ form, setForm, onSave, onCancel, loading, updateChoice, addChoice, removeChoice }) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Question *
        </label>
        <textarea
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          rows="3"
          placeholder="Quelle est la question ?"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type *
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="single-choice">Choix unique</option>
            <option value="multiple-choice">Choix multiples</option>
            <option value="true-false">Vrai/Faux</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie
          </label>
          <input
            type="text"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            placeholder="Ex: Mathématiques"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulté *
          </label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-medium text-gray-700">
            Choix de réponses *
          </label>
          <button
            onClick={addChoice}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            + Ajouter un choix
          </button>
        </div>

        <div className="space-y-3">
          {form.choices.map((choice, index) => (
            <div key={index} className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={choice.isCorrect}
                onChange={(e) => updateChoice(index, 'isCorrect', e.target.checked)}
                className="rounded"
                title="Marquer comme réponse correcte"
              />
              <input
                type="text"
                value={choice.text}
                onChange={(e) => updateChoice(index, 'text', e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                placeholder={`Choix ${String.fromCharCode(65 + index)}`}
              />
              {form.choices.length > 2 && (
                <button
                  onClick={() => removeChoice(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Cochez les bonnes réponses. Pour les choix multiples, plusieurs réponses peuvent être correctes.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Explication (optionnel)
        </label>
        <textarea
          value={form.explanation}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          rows="2"
          placeholder="Explication de la réponse correcte..."
        />
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
        >
          Annuler
        </button>
        <button
          onClick={onSave}
          disabled={loading || !form.text || form.choices.filter(c => c.text).length < 2}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50"
        >
          <Save size={20} />
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// Question Filters Component
function QuestionFilters({ filters, setFilters, onApply, onExport }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4 space-y-4">
      <div className="grid grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
              placeholder="Rechercher..."
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Catégorie
          </label>
          <input
            type="text"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            placeholder="Toutes"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulté
          </label>
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="">Toutes</option>
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type
          </label>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
          >
            <option value="">Tous</option>
            <option value="single-choice">Choix unique</option>
            <option value="multiple-choice">Choix multiples</option>
            <option value="true-false">Vrai/Faux</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
        >
          <Download size={18} />
          Exporter CSV
        </button>
        <button
          onClick={onApply}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
        >
          <Filter size={18} />
          Appliquer
        </button>
      </div>
    </div>
  );
}

// Question List Component
function QuestionList({ questions, onEdit, onDelete }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto text-gray-400" size={48} />
        <p className="text-gray-600 mt-4">Aucune question trouvée</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map(question => (
        <div key={question._id} className="border border-gray-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-900 mb-3">{question.text}</p>

              <div className="flex flex-wrap gap-2 mb-3">
                {question.choices?.map((choice, idx) => (
                  <div
                    key={idx}
                    className={`text-sm px-3 py-1 rounded-lg ${
                      choice.isCorrect
                        ? 'bg-green-100 text-green-700 font-medium'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}: {choice.text}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                {question.category && (
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                    {question.category}
                  </span>
                )}
                <span className={`text-xs px-2 py-1 rounded ${getDifficultyColor(question.difficulty)}`}>
                  {question.difficulty}
                </span>
                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                  {question.type}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onEdit(question)}
                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                title="Modifier"
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => onDelete(question._id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                title="Supprimer"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// CSV Import/Export Component
function CSVImportExport({ csvContent, setCsvContent, importPreview, onUpload, onImport, onExport, loading }) {
  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h3 className="font-medium text-blue-900 mb-2">Format CSV</h3>
        <p className="text-sm text-blue-700 mb-3">
          Le fichier CSV doit suivre le format suivant (avec en-têtes) :
        </p>
        <code className="block text-xs bg-white p-3 rounded border border-blue-200 text-gray-800 overflow-x-auto">
          Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation
        </code>
        <ul className="text-xs text-blue-700 mt-3 space-y-1 ml-4 list-disc">
          <li><strong>Correct</strong> : Lettre(s) de(s) bonne(s) réponse(s) (ex: "A", "AB", "BCD")</li>
          <li><strong>Difficulty</strong> : easy, medium ou hard</li>
          <li>Les valeurs contenant des virgules doivent être entre guillemets</li>
        </ul>
      </div>

      {/* Upload Section */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">Importer des questions</h3>
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
          <Upload className="mx-auto text-gray-400 mb-4" size={48} />
          <input
            type="file"
            accept=".csv"
            onChange={onUpload}
            className="hidden"
            id="csv-upload"
          />
          <label
            htmlFor="csv-upload"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 cursor-pointer"
          >
            <Upload size={20} />
            Sélectionner un fichier CSV
          </label>
          <p className="text-sm text-gray-500 mt-2">ou glissez-déposez un fichier ici</p>
        </div>
      </div>

      {/* Preview */}
      {importPreview && (
        <div>
          <h3 className="font-medium text-gray-900 mb-3">Aperçu (5 premières lignes)</h3>
          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-gray-700">Question</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-700">Choix A</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-700">Choix B</th>
                  <th className="px-4 py-2 text-left font-medium text-gray-700">Correct</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {importPreview.slice(1).map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2 text-gray-900">{row.question}</td>
                    <td className="px-4 py-2 text-gray-600">{row.choiceA}</td>
                    <td className="px-4 py-2 text-gray-600">{row.choiceB}</td>
                    <td className="px-4 py-2">
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                        {row.correct}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3 justify-end mt-4">
            <button
              onClick={() => {
                setCsvContent('');
              }}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              onClick={onImport}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50"
            >
              <Upload size={20} />
              {loading ? 'Import en cours...' : 'Importer'}
            </button>
          </div>
        </div>
      )}

      {/* Export Section */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">Exporter des questions</h3>
        <p className="text-sm text-gray-600 mb-4">
          Exportez vos questions au format CSV pour les modifier ou les partager.
        </p>
        <button
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
        >
          <Download size={20} />
          Télécharger toutes les questions (CSV)
        </button>
      </div>
    </div>
  );
}

// Stats View Component
function StatsView({ quizzes }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-indigo-100">Total Quiz</span>
            <ClipboardList size={24} className="text-indigo-200" />
          </div>
          <p className="text-3xl font-bold">{quizzes.length}</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-green-100">Publiés</span>
            <CheckCircle size={24} className="text-green-200" />
          </div>
          <p className="text-3xl font-bold">
            {quizzes.filter(q => q.status === 'published').length}
          </p>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-amber-100">Brouillons</span>
            <FileText size={24} className="text-amber-200" />
          </div>
          <p className="text-3xl font-bold">
            {quizzes.filter(q => q.status === 'draft').length}
          </p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quiz par type</h3>
        <div className="space-y-3">
          {['admission', 'technical', 'language', 'other'].map(type => {
            const count = quizzes.filter(q => q.type === type).length;
            const percentage = quizzes.length > 0 ? (count / quizzes.length) * 100 : 0;

            return (
              <div key={type}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
                  <span className="text-sm text-gray-600">{count}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <BarChart3 className="text-blue-600 flex-shrink-0" size={20} />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Statistiques détaillées</p>
            <p className="text-blue-700">
              Les statistiques de résultats (tentatives, scores moyens, taux de réussite) seront affichées
              une fois que des candidats auront passé les tests.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
