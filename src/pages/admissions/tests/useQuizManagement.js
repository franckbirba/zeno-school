import { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api';
import { useToast, useConfirmDialog } from '../../../components/ui';

const API_BASE = getApiUrl();

const INITIAL_QUIZ_FORM = {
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
};

const INITIAL_QUESTION_FORM = {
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
};

export function useQuizManagement({ questionFilters }) {
  const { token } = useAuthStore();
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  // Quiz state
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizForm, setQuizForm] = useState(INITIAL_QUIZ_FORM);

  // Question state
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState(INITIAL_QUESTION_FORM);

  // CSV Import state
  const [csvContent, setCsvContent] = useState('');
  const [importPreview, setImportPreview] = useState(null);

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
    } catch {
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
    } catch {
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
        showToast(editingQuiz ? 'Quiz mis a jour' : 'Quiz cree', 'success');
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

  const deleteQuiz = (id) => {
    showConfirm({
      title: 'Supprimer ce quiz',
      message: 'Cette action est irreversible. Voulez-vous continuer ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await fetch(`${API_BASE}/quizzes/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });
          showToast('Quiz supprime', 'success');
          loadQuizzes();
        } catch {
          setError('Erreur lors de la suppression');
        }
      }
    });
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
        showToast(editingQuestion ? 'Question mise a jour' : 'Question creee', 'success');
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

  const deleteQuestion = (id) => {
    showConfirm({
      title: 'Supprimer cette question',
      message: 'Cette action est irreversible. Voulez-vous continuer ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await fetch(`${API_BASE}/questions/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });
          showToast('Question supprimee', 'success');
          loadQuestions();
        } catch {
          setError('Erreur lors de la suppression');
        }
      }
    });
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
        showToast(`${result.imported} questions importees`, 'success');
        setCsvContent('');
        setImportPreview(null);
        loadQuestions();
      } else {
        setError(result.error || `Erreur: ${result.errors?.length || 0} erreurs detectees`);
      }
    } catch {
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
      showToast('Export reussi', 'success');
    } catch {
      setError('Erreur lors de l\'export');
    }
  };

  const resetQuizForm = () => {
    setQuizForm(INITIAL_QUIZ_FORM);
    setEditingQuiz(null);
    setShowQuizForm(false);
  };

  const resetQuestionForm = () => {
    setQuestionForm(INITIAL_QUESTION_FORM);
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

  return {
    // Data
    quizzes,
    questions,
    loading,
    error,
    setError,

    // Toast & Confirm
    toastProps,
    dialogProps,

    // Quiz form state
    showQuizForm,
    setShowQuizForm,
    editingQuiz,
    setEditingQuiz,
    quizForm,
    setQuizForm,

    // Question form state
    showQuestionForm,
    setShowQuestionForm,
    editingQuestion,
    setEditingQuestion,
    questionForm,
    setQuestionForm,

    // CSV state
    csvContent,
    setCsvContent,
    importPreview,

    // Quiz actions
    saveQuiz,
    deleteQuiz,
    resetQuizForm,

    // Question actions
    loadQuestions,
    saveQuestion,
    deleteQuestion,
    resetQuestionForm,
    updateChoice,
    addChoice,
    removeChoice,

    // CSV actions
    handleCSVUpload,
    importCSV,
    exportCSV
  };
}
