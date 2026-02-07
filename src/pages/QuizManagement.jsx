import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Plus, Edit2, Trash2, Save, X, Upload, Download,
  FileText, BarChart3, BookOpen, Filter, Search, Clock, Target, AlertCircle,
  CheckCircle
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
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={1.5} />
              Nouveau Quiz
            </button>
          )}
          {activeTab === 'questions' && (
            <>
              <button
                onClick={() => setActiveTab('import')}
                className="text-sm text-gray-600 hover:text-gray-700 flex items-center gap-1.5"
              >
                <Upload size={14} strokeWidth={1.5} />
                Importer
              </button>
              <button
                onClick={() => setShowQuestionForm(true)}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
              >
                <Plus size={14} strokeWidth={1.5} />
                Nouvelle Question
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="py-3 px-4 border-b border-red-100 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={14} strokeWidth={1.5} />
          <div className="flex-1">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-sm text-red-600 hover:text-red-700">
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {success && (
        <div className="py-3 px-4 border-b border-emerald-100 flex items-start gap-3">
          <CheckCircle className="text-emerald-600 flex-shrink-0" size={14} strokeWidth={1.5} />
          <div className="flex-1">
            <p className="text-emerald-700 text-sm">{success}</p>
          </div>
          <button onClick={() => setSuccess(null)} className="text-sm text-emerald-600 hover:text-emerald-700">
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="border border-gray-100 rounded-lg">
        <div className="flex gap-1 px-5 py-4 border-b border-gray-100">
          <button
            onClick={() => setActiveTab('quizzes')}
            className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'quizzes'
                ? 'bg-gray-50 text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <ClipboardList size={14} strokeWidth={1.5} />
            Quiz ({quizzes.length})
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'questions'
                ? 'bg-gray-50 text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BookOpen size={14} strokeWidth={1.5} />
            Questions ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'import'
                ? 'bg-gray-50 text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Upload size={14} strokeWidth={1.5} />
            Import/Export
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'stats'
                ? 'bg-gray-50 text-primary-600'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <BarChart3 size={14} strokeWidth={1.5} />
            Stats
          </button>
        </div>

        <div className="p-5">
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
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Nom du Quiz *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            placeholder="Test d'admission 2024"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Type *
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          >
            <option value="admission">Test d'admission</option>
            <option value="technical">Test technique</option>
            <option value="language">Test de langue</option>
            <option value="other">Autre</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Specialite
          </label>
          <select
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Aucune (commun a tous)</option>
            <option value="coding">Coding & Innovation</option>
            <option value="cybersecurity">Cybersecurite</option>
            <option value="data">Data Science & IA</option>
            <option value="cloud">Cloud Computing</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Duree (minutes) *
          </label>
          <input
            type="number"
            value={form.duration / 60}
            onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) * 60 })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            min="1"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Score de passage (%) *
          </label>
          <input
            type="number"
            value={form.passingScore}
            onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            min="0"
            max="100"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Tentatives max *
          </label>
          <input
            type="number"
            value={form.maxAttempts}
            onChange={(e) => setForm({ ...form, maxAttempts: parseInt(e.target.value) })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            min="1"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm text-gray-600 mb-1.5">
            Description
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            rows="2"
            placeholder="Description du quiz..."
          />
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <p className="text-sm text-gray-600 mb-3">Options</p>

        <label className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={form.randomizeQuestions}
            onChange={(e) => setForm({ ...form, randomizeQuestions: e.target.checked })}
            className="rounded text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Melanger les questions</span>
        </label>

        <label className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={form.randomizeChoices}
            onChange={(e) => setForm({ ...form, randomizeChoices: e.target.checked })}
            className="rounded text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Melanger les choix</span>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.showCorrectAnswers}
            onChange={(e) => setForm({ ...form, showCorrectAnswers: e.target.checked })}
            className="rounded text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">Afficher les reponses apres</span>
        </label>
      </div>

      <div>
        <label className="block text-sm text-gray-600 mb-1.5">
          Statut
        </label>
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
        >
          <option value="draft">Brouillon</option>
          <option value="published">Publie</option>
          <option value="archived">Archive</option>
        </select>
      </div>

      <div>
        <p className="text-sm text-gray-600 mb-3">
          Questions ({selectedQuestions.length})
        </p>
        <div className="max-h-64 overflow-y-auto border border-gray-100 rounded-lg">
          {questions.map(q => (
            <label key={q._id} className="flex items-start gap-3 py-3 px-4 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors">
              <input
                type="checkbox"
                checked={selectedQuestions.includes(q._id)}
                onChange={() => toggleQuestion(q._id)}
                className="mt-0.5 rounded text-primary-500 focus:ring-primary-500"
              />
              <div className="flex-1">
                <p className="text-sm text-gray-900">{q.text}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs text-gray-500">
                    {q.category || 'Sans categorie'}
                  </span>
                  <span className="text-xs text-primary-600">
                    {q.difficulty}
                  </span>
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
        <button
          onClick={onCancel}
          className="text-sm text-gray-600 hover:text-gray-700"
        >
          Annuler
        </button>
        <button
          onClick={handleSave}
          disabled={loading || !form.name}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 disabled:opacity-50"
        >
          <Save size={14} strokeWidth={1.5} />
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
      case 'published': return 'text-emerald-600';
      case 'draft': return 'text-gray-500';
      case 'archived': return 'text-red-600';
      default: return 'text-gray-500';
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
        <ClipboardList className="mx-auto text-gray-300" size={32} strokeWidth={1.5} />
        <p className="text-gray-500 text-sm mt-3">Aucun quiz</p>
      </div>
    );
  }

  return (
    <div>
      {quizzes.map(quiz => (
        <div key={quiz._id} className="py-4 border-b border-gray-100 last:border-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-sm font-medium text-gray-900">{quiz.name}</h3>
                <span className={`text-xs ${getStatusStyle(quiz.status)}`}>
                  {getStatusLabel(quiz.status)}
                </span>
              </div>

              {quiz.description && (
                <p className="text-sm text-gray-500 mb-2">{quiz.description}</p>
              )}

              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Clock size={14} strokeWidth={1.5} />
                  <span>{quiz.duration / 60} min</span>
                </div>
                <div className="flex items-center gap-1">
                  <Target size={14} strokeWidth={1.5} />
                  <span>{quiz.passingScore}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen size={14} strokeWidth={1.5} />
                  <span>{quiz.questions?.length || 0} questions</span>
                </div>
                {quiz.specialty && (
                  <span className="text-primary-600">
                    {quiz.specialty}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onEdit(quiz)}
                className="text-sm text-primary-600 hover:text-primary-700"
                title="Modifier"
              >
                <Edit2 size={14} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onDelete(quiz._id)}
                className="text-sm text-gray-400 hover:text-red-600"
                title="Supprimer"
              >
                <Trash2 size={14} strokeWidth={1.5} />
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
    <div className="space-y-5">
      <div>
        <label className="block text-sm text-gray-600 mb-1.5">
          Question *
        </label>
        <textarea
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          rows="2"
          placeholder="Quelle est la question ?"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Type *
          </label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          >
            <option value="single-choice">Choix unique</option>
            <option value="multiple-choice">Choix multiples</option>
            <option value="true-false">Vrai/Faux</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Categorie
          </label>
          <input
            type="text"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            placeholder="Ex: Mathematiques"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Difficulte *
          </label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          >
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </select>
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm text-gray-600">
            Choix de reponses *
          </label>
          <button
            onClick={addChoice}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            + Ajouter
          </button>
        </div>

        <div className="space-y-2">
          {form.choices.map((choice, index) => (
            <div key={index} className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={choice.isCorrect}
                onChange={(e) => updateChoice(index, 'isCorrect', e.target.checked)}
                className="rounded text-primary-500 focus:ring-primary-500"
                title="Reponse correcte"
              />
              <input
                type="text"
                value={choice.text}
                onChange={(e) => updateChoice(index, 'text', e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg flex-1 border-0 focus:ring-1 focus:ring-primary-500"
                placeholder={`Choix ${String.fromCharCode(65 + index)}`}
              />
              {form.choices.length > 2 && (
                <button
                  onClick={() => removeChoice(index)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Cochez les bonnes reponses.
        </p>
      </div>

      <div>
        <label className="block text-sm text-gray-600 mb-1.5">
          Explication
        </label>
        <textarea
          value={form.explanation}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          rows="2"
          placeholder="Explication..."
        />
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
        <button
          onClick={onCancel}
          className="text-sm text-gray-600 hover:text-gray-700"
        >
          Annuler
        </button>
        <button
          onClick={onSave}
          disabled={loading || !form.text || form.choices.filter(c => c.text).length < 2}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 disabled:opacity-50"
        >
          <Save size={14} strokeWidth={1.5} />
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );
}

// Question Filters Component
function QuestionFilters({ filters, setFilters, onApply, onExport }) {
  return (
    <div className="py-4 border-b border-gray-100 space-y-4">
      <div className="grid grid-cols-4 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Recherche
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full pl-9 border-0 focus:ring-1 focus:ring-primary-500"
              placeholder="Rechercher..."
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Categorie
          </label>
          <input
            type="text"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            placeholder="Toutes"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Difficulte
          </label>
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Toutes</option>
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1.5">
            Type
          </label>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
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
          className="text-sm text-gray-600 hover:text-gray-700 flex items-center gap-1.5"
        >
          <Download size={14} strokeWidth={1.5} />
          Exporter
        </button>
        <button
          onClick={onApply}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
        >
          <Filter size={14} strokeWidth={1.5} />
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
      case 'easy': return 'text-emerald-600';
      case 'medium': return 'text-amber-600';
      case 'hard': return 'text-red-600';
      default: return 'text-gray-500';
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto text-gray-300" size={32} strokeWidth={1.5} />
        <p className="text-gray-500 text-sm mt-3">Aucune question</p>
      </div>
    );
  }

  return (
    <div>
      {questions.map(question => (
        <div key={question._id} className="py-4 border-b border-gray-100 last:border-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm text-gray-900 mb-2">{question.text}</p>

              <div className="flex flex-wrap gap-2 mb-2">
                {question.choices?.map((choice, idx) => (
                  <span
                    key={idx}
                    className={`text-xs ${
                      choice.isCorrect
                        ? 'text-emerald-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}: {choice.text}
                  </span>
                ))}
              </div>

              <div className="flex gap-3 text-xs">
                {question.category && (
                  <span className="text-primary-600">
                    {question.category}
                  </span>
                )}
                <span className={getDifficultyStyle(question.difficulty)}>
                  {question.difficulty}
                </span>
                <span className="text-gray-500">
                  {question.type}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onEdit(question)}
                className="text-sm text-primary-600 hover:text-primary-700"
                title="Modifier"
              >
                <Edit2 size={14} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onDelete(question._id)}
                className="text-sm text-gray-400 hover:text-red-600"
                title="Supprimer"
              >
                <Trash2 size={14} strokeWidth={1.5} />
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
    <div className="space-y-5">
      <div className="py-4 border-b border-gray-100">
        <p className="text-sm text-gray-600 mb-2">Format CSV</p>
        <code className="block text-xs bg-gray-50 p-3 rounded-lg text-gray-700 overflow-x-auto font-mono">
          Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation
        </code>
        <p className="text-xs text-gray-500 mt-2">
          Correct: A, AB, BCD | Difficulty: easy, medium, hard
        </p>
      </div>

      {/* Upload Section */}
      <div className="py-4 border-b border-gray-100">
        <p className="text-sm text-gray-600 mb-3">Importer</p>
        <div className="border border-gray-100 rounded-lg p-6 text-center">
          <Upload className="mx-auto text-gray-300 mb-3" size={24} strokeWidth={1.5} />
          <input
            type="file"
            accept=".csv"
            onChange={onUpload}
            className="hidden"
            id="csv-upload"
          />
          <label
            htmlFor="csv-upload"
            className="text-sm text-primary-600 hover:text-primary-700 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Upload size={14} strokeWidth={1.5} />
            Selectionner un fichier
          </label>
        </div>
      </div>

      {/* Preview */}
      {importPreview && (
        <div className="py-4 border-b border-gray-100">
          <p className="text-sm text-gray-600 mb-3">Apercu</p>
          <div className="border border-gray-100 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs text-gray-500 font-normal">Question</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-500 font-normal">Choix A</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-500 font-normal">Choix B</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-500 font-normal">Correct</th>
                </tr>
              </thead>
              <tbody>
                {importPreview.slice(1).map((row, idx) => (
                  <tr key={idx} className="border-b border-gray-100 last:border-0">
                    <td className="px-4 py-3 text-sm text-gray-900">{row.question}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{row.choiceA}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{row.choiceB}</td>
                    <td className="px-4 py-3 text-xs text-emerald-600">
                      {row.correct}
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
              className="text-sm text-gray-600 hover:text-gray-700"
            >
              Annuler
            </button>
            <button
              onClick={onImport}
              disabled={loading}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 disabled:opacity-50"
            >
              <Upload size={14} strokeWidth={1.5} />
              {loading ? 'Import...' : 'Importer'}
            </button>
          </div>
        </div>
      )}

      {/* Export Section */}
      <div>
        <p className="text-sm text-gray-600 mb-2">Exporter</p>
        <p className="text-xs text-gray-500 mb-3">
          Telecharger les questions au format CSV.
        </p>
        <button
          onClick={onExport}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
        >
          <Download size={14} strokeWidth={1.5} />
          Telecharger CSV
        </button>
      </div>
    </div>
  );
}

// Stats View Component
function StatsView({ quizzes }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <ClipboardList size={14} strokeWidth={1.5} className="text-primary-500" />
            <span className="text-xs text-gray-500">Total</span>
          </div>
          <p className="text-2xl font-semibold text-gray-900">{quizzes.length}</p>
        </div>

        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-500" />
            <span className="text-xs text-gray-500">Publies</span>
          </div>
          <p className="text-2xl font-semibold text-gray-900">
            {quizzes.filter(q => q.status === 'published').length}
          </p>
        </div>

        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <FileText size={14} strokeWidth={1.5} className="text-amber-500" />
            <span className="text-xs text-gray-500">Brouillons</span>
          </div>
          <p className="text-2xl font-semibold text-gray-900">
            {quizzes.filter(q => q.status === 'draft').length}
          </p>
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <p className="text-sm text-gray-600 mb-4">Quiz par type</p>
        <div className="space-y-3">
          {['admission', 'technical', 'language', 'other'].map(type => {
            const count = quizzes.filter(q => q.type === type).length;
            const percentage = quizzes.length > 0 ? (count / quizzes.length) * 100 : 0;

            return (
              <div key={type}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-700 capitalize">{type}</span>
                  <span className="text-xs text-gray-500">{count}</span>
                </div>
                <div className="w-full bg-gray-100 rounded h-1.5">
                  <div
                    className="bg-primary-500 h-1.5 rounded transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="py-4">
        <div className="flex items-start gap-2">
          <BarChart3 className="text-gray-400 flex-shrink-0" size={14} strokeWidth={1.5} />
          <p className="text-sm text-gray-500">
            Statistiques de resultats disponibles apres les premiers tests.
          </p>
        </div>
      </div>
    </div>
  );
}
