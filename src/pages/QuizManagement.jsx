import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Plus, Edit2, Trash2, Eye, Save, X, Upload, Download,
  FileText, BarChart3, BookOpen, Filter, Search, Clock, Target, AlertCircle,
  CheckCircle, XCircle, Play, Archive, MoreVertical, Copy
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api';

const API_BASE = getApiUrl();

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
        setSuccess(editingQuiz ? 'Quiz mis a jour' : 'Quiz cree');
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
      setSuccess('Quiz supprime');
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
        setSuccess(editingQuestion ? 'Question mise a jour' : 'Question creee');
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
      setSuccess('Question supprimee');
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
        setSuccess(`${result.imported} questions importees`);
        setCsvContent('');
        setImportPreview(null);
        loadQuestions();
      } else {
        setError(result.error || `Erreur: ${result.errors?.length || 0} erreurs detectees`);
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
      setSuccess('Export reussi');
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
          <p className="text-gray-500 mt-1">
            Administration des quiz et questions pour les tests d'admission
          </p>
        </div>

        <div className="flex gap-3">
          {activeTab === 'quizzes' && (
            <button
              onClick={() => setShowQuizForm(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={18} strokeWidth={1.75} />
              Nouveau Quiz
            </button>
          )}
          {activeTab === 'questions' && (
            <>
              <button
                onClick={() => setActiveTab('import')}
                className="btn-secondary flex items-center gap-2"
              >
                <Upload size={18} strokeWidth={1.75} />
                Importer CSV
              </button>
              <button
                onClick={() => setShowQuestionForm(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus size={18} strokeWidth={1.75} />
                Nouvelle Question
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-500/10 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} strokeWidth={1.75} />
          <div className="flex-1">
            <p className="text-red-900 font-medium">Erreur</p>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/10 rounded-2xl p-4 flex items-start gap-3">
          <CheckCircle className="text-emerald-600 flex-shrink-0" size={20} strokeWidth={1.75} />
          <div className="flex-1">
            <p className="text-emerald-900 font-medium">Succes</p>
            <p className="text-emerald-700 text-sm">{success}</p>
          </div>
          <button onClick={() => setSuccess(null)} className="text-emerald-600 hover:text-emerald-800">
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-gray-50 rounded-2xl">
        <div className="flex gap-1 p-1">
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`flex items-center gap-2 px-5 py-3 font-medium rounded-xl transition-colors ${
              activeTab === 'quizzes'
                ? 'bg-white text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <ClipboardList size={18} strokeWidth={1.75} />
            Quiz ({quizzes.length})
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-2 px-5 py-3 font-medium rounded-xl transition-colors ${
              activeTab === 'questions'
                ? 'bg-white text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BookOpen size={18} strokeWidth={1.75} />
            Banque de Questions ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex items-center gap-2 px-5 py-3 font-medium rounded-xl transition-colors ${
              activeTab === 'import'
                ? 'bg-white text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Upload size={18} strokeWidth={1.75} />
            Import/Export CSV
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-5 py-3 font-medium rounded-xl transition-colors ${
              activeTab === 'stats'
                ? 'bg-white text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BarChart3 size={18} strokeWidth={1.75} />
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
            className="input w-full"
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
            className="input w-full"
          >
            <option value="admission">Test d'admission</option>
            <option value="technical">Test technique</option>
            <option value="language">Test de langue</option>
            <option value="other">Autre</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Specialite
          </label>
          <select
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="input w-full"
          >
            <option value="">Aucune (commun a tous)</option>
            <option value="coding">Coding & Innovation</option>
            <option value="cybersecurity">Cybersecurite</option>
            <option value="data">Data Science & IA</option>
            <option value="cloud">Cloud Computing</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duree (minutes) *
          </label>
          <input
            type="number"
            value={form.duration / 60}
            onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) * 60 })}
            className="input w-full"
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
            className="input w-full"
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
            className="input w-full"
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
            className="input w-full"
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
            className="rounded-lg text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Melanger les questions</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.randomizeChoices}
            onChange={(e) => setForm({ ...form, randomizeChoices: e.target.checked })}
            className="rounded-lg text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Melanger les choix de reponse</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.showCorrectAnswers}
            onChange={(e) => setForm({ ...form, showCorrectAnswers: e.target.checked })}
            className="rounded-lg text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Afficher les bonnes reponses apres le test</span>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Statut
        </label>
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="input w-full"
        >
          <option value="draft">Brouillon</option>
          <option value="published">Publie</option>
          <option value="archived">Archive</option>
        </select>
      </div>

      <div>
        <h3 className="font-medium text-gray-900 mb-3">
          Questions selectionnees ({selectedQuestions.length})
        </h3>
        <div className="max-h-64 overflow-y-auto bg-white rounded-2xl p-4 space-y-2">
          {questions.map(q => (
            <label key={q._id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={selectedQuestions.includes(q._id)}
                onChange={() => toggleQuestion(q._id)}
                className="mt-1 rounded-lg text-primary-500 focus:ring-primary-500"
              />
              <div className="flex-1">
                <p className="text-sm text-gray-900">{q.text}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 bg-gray-500/10 text-gray-600 rounded-lg">
                    {q.category || 'Sans categorie'}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-primary-500/10 text-primary-600 rounded-lg">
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
          className="btn-secondary"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={loading || !form.name}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <Save size={18} strokeWidth={1.75} />
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// Quiz List Component
function QuizList({ quizzes, onEdit, onDelete }) {
  const getStatusStyle = (status) => {
    switch (status) {
      case 'published': return 'bg-emerald-500/10 text-emerald-600';
      case 'draft': return 'bg-gray-500/10 text-gray-600';
      case 'archived': return 'bg-red-500/10 text-red-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'published': return 'Publie';
      case 'draft': return 'Brouillon';
      case 'archived': return 'Archive';
      default: return status;
    }
  };

  if (quizzes.length === 0) {
    return (
      <div className="text-center py-12">
        <ClipboardList className="mx-auto text-gray-400" size={48} strokeWidth={1.75} />
        <p className="text-gray-500 mt-4">Aucun quiz cree</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {quizzes.map(quiz => (
        <div key={quiz._id} className="bg-white rounded-2xl p-5 hover:bg-gray-50/50 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-semibold text-gray-900">{quiz.name}</h3>
                <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${getStatusStyle(quiz.status)}`}>
                  {getStatusLabel(quiz.status)}
                </span>
              </div>

              {quiz.description && (
                <p className="text-sm text-gray-500 mb-3">{quiz.description}</p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Clock size={16} strokeWidth={1.75} />
                  <span>{quiz.duration / 60} min</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Target size={16} strokeWidth={1.75} />
                  <span>{quiz.passingScore}% requis</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <BookOpen size={16} strokeWidth={1.75} />
                  <span>{quiz.questions?.length || 0} questions</span>
                </div>
                {quiz.specialty && (
                  <span className="px-2.5 py-1 bg-primary-500/10 text-primary-600 rounded-lg text-xs font-medium">
                    {quiz.specialty}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-1">
              <button
                onClick={() => onEdit(quiz)}
                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-500/10 rounded-xl transition-colors"
                title="Modifier"
              >
                <Edit2 size={18} strokeWidth={1.75} />
              </button>
              <button
                onClick={() => onDelete(quiz._id)}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-500/10 rounded-xl transition-colors"
                title="Supprimer"
              >
                <Trash2 size={18} strokeWidth={1.75} />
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
          className="input w-full"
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
            className="input w-full"
          >
            <option value="single-choice">Choix unique</option>
            <option value="multiple-choice">Choix multiples</option>
            <option value="true-false">Vrai/Faux</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categorie
          </label>
          <input
            type="text"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input w-full"
            placeholder="Ex: Mathematiques"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulte *
          </label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="input w-full"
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
            Choix de reponses *
          </label>
          <button
            onClick={addChoice}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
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
                className="rounded-lg text-primary-500 focus:ring-primary-500"
                title="Marquer comme reponse correcte"
              />
              <input
                type="text"
                value={choice.text}
                onChange={(e) => updateChoice(index, 'text', e.target.value)}
                className="input flex-1"
                placeholder={`Choix ${String.fromCharCode(65 + index)}`}
              />
              {form.choices.length > 2 && (
                <button
                  onClick={() => removeChoice(index)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-500/10 rounded-xl transition-colors"
                >
                  <Trash2 size={18} strokeWidth={1.75} />
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Cochez les bonnes reponses. Pour les choix multiples, plusieurs reponses peuvent etre correctes.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Explication (optionnel)
        </label>
        <textarea
          value={form.explanation}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          className="input w-full"
          rows="2"
          placeholder="Explication de la reponse correcte..."
        />
      </div>

      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="btn-secondary"
        >
          Annuler
        </button>
        <button
          onClick={onSave}
          disabled={loading || !form.text || form.choices.filter(c => c.text).length < 2}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <Save size={18} strokeWidth={1.75} />
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// Question Filters Component
function QuestionFilters({ filters, setFilters, onApply, onExport }) {
  return (
    <div className="bg-white rounded-2xl p-5 space-y-4">
      <div className="grid grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} strokeWidth={1.75} />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input w-full pl-10"
              placeholder="Rechercher..."
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categorie
          </label>
          <input
            type="text"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="input w-full"
            placeholder="Toutes"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulte
          </label>
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="input w-full"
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
            className="input w-full"
          >
            <option value="">Tous</option>
            <option value="single-choice">Choix unique</option>
            <option value="multiple-choice">Choix multiples</option>
            <option value="true-false">Vrai/Faux</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={onExport}
          className="btn-secondary flex items-center gap-2"
        >
          <Download size={18} strokeWidth={1.75} />
          Exporter CSV
        </button>
        <button
          onClick={onApply}
          className="btn-primary flex items-center gap-2"
        >
          <Filter size={18} strokeWidth={1.75} />
          Appliquer
        </button>
      </div>
    </div>
  );
}

// Question List Component
function QuestionList({ questions, onEdit, onDelete }) {
  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-emerald-500/10 text-emerald-600';
      case 'medium': return 'bg-amber-500/10 text-amber-600';
      case 'hard': return 'bg-red-500/10 text-red-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto text-gray-400" size={48} strokeWidth={1.75} />
        <p className="text-gray-500 mt-4">Aucune question trouvee</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map(question => (
        <div key={question._id} className="bg-white rounded-2xl p-5 hover:bg-gray-50/50 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-900 mb-3">{question.text}</p>

              <div className="flex flex-wrap gap-2 mb-3">
                {question.choices?.map((choice, idx) => (
                  <div
                    key={idx}
                    className={`text-sm px-3 py-1.5 rounded-xl ${
                      choice.isCorrect
                        ? 'bg-emerald-500/10 text-emerald-600 font-medium'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}: {choice.text}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                {question.category && (
                  <span className="text-xs px-2.5 py-1 bg-primary-500/10 text-primary-600 rounded-lg font-medium">
                    {question.category}
                  </span>
                )}
                <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${getDifficultyStyle(question.difficulty)}`}>
                  {question.difficulty}
                </span>
                <span className="text-xs px-2.5 py-1 bg-gray-500/10 text-gray-600 rounded-lg font-medium">
                  {question.type}
                </span>
              </div>
            </div>

            <div className="flex gap-1">
              <button
                onClick={() => onEdit(question)}
                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-500/10 rounded-xl transition-colors"
                title="Modifier"
              >
                <Edit2 size={18} strokeWidth={1.75} />
              </button>
              <button
                onClick={() => onDelete(question._id)}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-500/10 rounded-xl transition-colors"
                title="Supprimer"
              >
                <Trash2 size={18} strokeWidth={1.75} />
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
      <div className="bg-primary-500/10 rounded-2xl p-5">
        <h3 className="font-medium text-primary-900 mb-2">Format CSV</h3>
        <p className="text-sm text-primary-700 mb-3">
          Le fichier CSV doit suivre le format suivant (avec en-tetes) :
        </p>
        <code className="block text-xs bg-white p-4 rounded-xl text-gray-800 overflow-x-auto font-mono">
          Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation
        </code>
        <ul className="text-xs text-primary-700 mt-3 space-y-1 ml-4 list-disc">
          <li><strong>Correct</strong> : Lettre(s) de(s) bonne(s) reponse(s) (ex: "A", "AB", "BCD")</li>
          <li><strong>Difficulty</strong> : easy, medium ou hard</li>
          <li>Les valeurs contenant des virgules doivent etre entre guillemets</li>
        </ul>
      </div>

      {/* Upload Section */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">Importer des questions</h3>
        <div className="bg-white rounded-2xl p-8 text-center">
          <Upload className="mx-auto text-gray-400 mb-4" size={48} strokeWidth={1.75} />
          <input
            type="file"
            accept=".csv"
            onChange={onUpload}
            className="hidden"
            id="csv-upload"
          />
          <label
            htmlFor="csv-upload"
            className="btn-primary inline-flex items-center gap-2 cursor-pointer"
          >
            <Upload size={18} strokeWidth={1.75} />
            Selectionner un fichier CSV
          </label>
          <p className="text-sm text-gray-500 mt-3">ou glissez-deposez un fichier ici</p>
        </div>
      </div>

      {/* Preview */}
      {importPreview && (
        <div>
          <h3 className="font-medium text-gray-900 mb-3">Apercu (5 premieres lignes)</h3>
          <div className="bg-white rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Question</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Choix A</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Choix B</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">Correct</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {importPreview.slice(1).map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 text-gray-900">{row.question}</td>
                    <td className="px-4 py-3 text-gray-600">{row.choiceA}</td>
                    <td className="px-4 py-3 text-gray-600">{row.choiceB}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-xs font-medium">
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
              className="btn-secondary"
            >
              Annuler
            </button>
            <button
              onClick={onImport}
              disabled={loading}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              <Upload size={18} strokeWidth={1.75} />
              {loading ? 'Import en cours...' : 'Importer'}
            </button>
          </div>
        </div>
      )}

      {/* Export Section */}
      <div>
        <h3 className="font-medium text-gray-900 mb-3">Exporter des questions</h3>
        <p className="text-sm text-gray-500 mb-4">
          Exportez vos questions au format CSV pour les modifier ou les partager.
        </p>
        <button
          onClick={onExport}
          className="btn-secondary flex items-center gap-2"
        >
          <Download size={18} strokeWidth={1.75} />
          Telecharger toutes les questions (CSV)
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
        <div className="bg-primary-500/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-primary-600 font-medium">Total Quiz</span>
            <ClipboardList size={20} strokeWidth={1.75} className="text-primary-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{quizzes.length}</p>
        </div>

        <div className="bg-emerald-500/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-emerald-600 font-medium">Publies</span>
            <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {quizzes.filter(q => q.status === 'published').length}
          </p>
        </div>

        <div className="bg-amber-500/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-amber-600 font-medium">Brouillons</span>
            <FileText size={20} strokeWidth={1.75} className="text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">
            {quizzes.filter(q => q.status === 'draft').length}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quiz par type</h3>
        <div className="space-y-4">
          {['admission', 'technical', 'language', 'other'].map(type => {
            const count = quizzes.filter(q => q.type === type).length;
            const percentage = quizzes.length > 0 ? (count / quizzes.length) * 100 : 0;

            return (
              <div key={type}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
                  <span className="text-sm text-gray-500">{count}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-primary-500 h-2 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-primary-500/10 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <BarChart3 className="text-primary-600 flex-shrink-0" size={20} strokeWidth={1.75} />
          <div className="text-sm text-primary-900">
            <p className="font-medium mb-1">Statistiques detaillees</p>
            <p className="text-primary-700">
              Les statistiques de resultats (tentatives, scores moyens, taux de reussite) seront affichees
              une fois que des candidats auront passe les tests.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
