import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Plus, Edit2, Trash2, Save, Upload, Download,
  FileText, BarChart3, BookOpen, Clock, Target, CheckCircle
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api';
import {
  Page, PageHeader, PageSection,
  Stack, Flex, Inline, Grid, Center,
  ContentGrid, ActionBar, Title, Muted,
  Card, CardContent,
  StatsGrid, StatCard,
  FilterBar, FilterSelect,
  DataList,
  Modal,
  Tabs, Tab, TabPanel,
  Alert, Toast, useToast,
  Button, IconButton,
  FormField, Input, Select, Textarea, Checkbox,
  Badge,
  EmptyState,
  ProgressBar
} from '../../../components/ui';

const API_BASE = getApiUrl();

// ============================================
// Quiz Form Modal Content
// ============================================
function QuizFormContent({ form, setForm, questions }) {
  const [selectedQuestions, setSelectedQuestions] = useState(form.questions || []);

  React.useEffect(() => {
    setSelectedQuestions(form.questions || []);
  }, [form.questions]);

  React.useEffect(() => {
    setForm(prev => ({ ...prev, questions: selectedQuestions }));
  }, [selectedQuestions, setForm]);

  const toggleQuestion = (questionId) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  return (
    <Stack gap={5}>
      <ContentGrid columns={2}>
        <FormField label="Nom du Quiz" required>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Test d'admission 2024"
          />
        </FormField>

        <FormField label="Type" required>
          <Select
            fullWidth
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="admission">Test d'admission</option>
            <option value="technical">Test technique</option>
            <option value="language">Test de langue</option>
            <option value="other">Autre</option>
          </Select>
        </FormField>

        <FormField label="Specialite">
          <Select
            fullWidth
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
          >
            <option value="">Aucune (commun a tous)</option>
            <option value="coding">Coding & Innovation</option>
            <option value="cybersecurity">Cybersecurite</option>
            <option value="data">Data Science & IA</option>
            <option value="cloud">Cloud Computing</option>
          </Select>
        </FormField>

        <FormField label="Duree (minutes)" required>
          <Input
            type="number"
            value={form.duration / 60}
            onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) * 60 })}
            min="1"
          />
        </FormField>

        <FormField label="Score de passage (%)" required>
          <Input
            type="number"
            value={form.passingScore}
            onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) })}
            min="0"
            max="100"
          />
        </FormField>

        <FormField label="Tentatives max" required>
          <Input
            type="number"
            value={form.maxAttempts}
            onChange={(e) => setForm({ ...form, maxAttempts: parseInt(e.target.value) })}
            min="1"
          />
        </FormField>
      </ContentGrid>

      <FormField label="Description">
        <Textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          placeholder="Description du quiz..."
        />
      </FormField>

      <PageSection bordered>
        <Title className="mb-3">Options</Title>
        <Stack gap={2}>
          <Checkbox
            label="Melanger les questions"
            checked={form.randomizeQuestions}
            onChange={(e) => setForm({ ...form, randomizeQuestions: e.target.checked })}
          />
          <Checkbox
            label="Melanger les choix"
            checked={form.randomizeChoices}
            onChange={(e) => setForm({ ...form, randomizeChoices: e.target.checked })}
          />
          <Checkbox
            label="Afficher les reponses apres"
            checked={form.showCorrectAnswers}
            onChange={(e) => setForm({ ...form, showCorrectAnswers: e.target.checked })}
          />
        </Stack>
      </PageSection>

      <FormField label="Statut">
        <Select
          fullWidth
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="draft">Brouillon</option>
          <option value="published">Publie</option>
          <option value="archived">Archive</option>
        </Select>
      </FormField>

      <PageSection>
        <Title className="mb-3">Questions ({selectedQuestions.length})</Title>
        <Card className="max-h-64 overflow-y-auto">
          <Stack gap={0}>
            {questions.map(q => (
              <Flex
                key={q._id}
                align="start"
                gap={3}
                className="py-3 px-4 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleQuestion(q._id)}
              >
                <Checkbox
                  checked={selectedQuestions.includes(q._id)}
                  onChange={() => toggleQuestion(q._id)}
                />
                <Stack gap={1} className="flex-1">
                  <span className="text-sm text-gray-900">{q.text}</span>
                  <Inline gap={2}>
                    <Muted>{q.category || 'Sans categorie'}</Muted>
                    <Badge variant="info">{q.difficulty}</Badge>
                  </Inline>
                </Stack>
              </Flex>
            ))}
          </Stack>
        </Card>
      </PageSection>
    </Stack>
  );
}

// ============================================
// Question Form Modal Content
// ============================================
function QuestionFormContent({ form, setForm, updateChoice, addChoice, removeChoice }) {
  return (
    <Stack gap={5}>
      <FormField label="Question" required>
        <Textarea
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          rows={2}
          placeholder="Quelle est la question ?"
        />
      </FormField>

      <ContentGrid columns={3}>
        <FormField label="Type" required>
          <Select
            fullWidth
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="single-choice">Choix unique</option>
            <option value="multiple-choice">Choix multiples</option>
            <option value="true-false">Vrai/Faux</option>
          </Select>
        </FormField>

        <FormField label="Categorie">
          <Input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Ex: Mathematiques"
          />
        </FormField>

        <FormField label="Difficulte" required>
          <Select
            fullWidth
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
          >
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </Select>
        </FormField>
      </ContentGrid>

      <PageSection bordered>
        <Flex justify="between" className="mb-3">
          <Title>Choix de reponses</Title>
          <Button variant="ghost" size="sm" onClick={addChoice}>
            + Ajouter
          </Button>
        </Flex>

        <Stack gap={2}>
          {form.choices.map((choice, index) => (
            <Inline key={index} gap={3}>
              <Checkbox
                checked={choice.isCorrect}
                onChange={(checked) => updateChoice(index, 'isCorrect', checked)}
              />
              <Input
                value={choice.text}
                onChange={(e) => updateChoice(index, 'text', e.target.value)}
                placeholder={`Choix ${String.fromCharCode(65 + index)}`}
                className="flex-1"
              />
              {form.choices.length > 2 && (
                <IconButton
                  icon={Trash2}
                  variant="danger-ghost"
                  onClick={() => removeChoice(index)}
                />
              )}
            </Inline>
          ))}
        </Stack>
        <Muted className="mt-2 block">Cochez les bonnes reponses.</Muted>
      </PageSection>

      <FormField label="Explication">
        <Textarea
          value={form.explanation}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          rows={2}
          placeholder="Explication..."
        />
      </FormField>
    </Stack>
  );
}

// ============================================
// Quiz List Component
// ============================================
function QuizList({ quizzes, onEdit, onDelete }) {
  const getStatusVariant = (status) => {
    switch (status) {
      case 'published': return 'success';
      case 'draft': return 'default';
      case 'archived': return 'error';
      default: return 'default';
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
      <EmptyState
        icon={ClipboardList}
        title="Aucun quiz"
        description="Creez votre premier quiz pour commencer"
      />
    );
  }

  return (
    <DataList
      data={quizzes}
      pageSize={10}
      emptyMessage="Aucun quiz"
      emptyIcon={ClipboardList}
      renderItem={(quiz) => (
        <Flex key={quiz._id} align="start" justify="between" className="py-4 px-4">
          <Stack gap={2} className="flex-1">
            <Inline gap={3}>
              <Title>{quiz.name}</Title>
              <Badge variant={getStatusVariant(quiz.status)} dot>
                {getStatusLabel(quiz.status)}
              </Badge>
            </Inline>

            {quiz.description && (
              <Muted className="text-sm">{quiz.description}</Muted>
            )}

            <Inline gap={4}>
              <Inline gap={1}>
                <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{quiz.duration / 60} min</Muted>
              </Inline>
              <Inline gap={1}>
                <Target size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{quiz.passingScore}%</Muted>
              </Inline>
              <Inline gap={1}>
                <BookOpen size={14} strokeWidth={1.5} className="text-gray-400" />
                <Muted>{quiz.questions?.length || 0} questions</Muted>
              </Inline>
              {quiz.specialty && (
                <Badge variant="info">{quiz.specialty}</Badge>
              )}
            </Inline>
          </Stack>

          <Inline gap={1}>
            <IconButton
              icon={Edit2}
              variant="primary"
              onClick={() => onEdit(quiz)}
              title="Modifier"
            />
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              onClick={() => onDelete(quiz._id)}
              title="Supprimer"
            />
          </Inline>
        </Flex>
      )}
    />
  );
}

// ============================================
// Question List Component
// ============================================
function QuestionList({ questions, onEdit, onDelete }) {
  const getDifficultyVariant = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'default';
    }
  };

  if (questions.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Aucune question"
        description="Ajoutez votre premiere question"
      />
    );
  }

  return (
    <DataList
      data={questions}
      pageSize={10}
      emptyMessage="Aucune question"
      emptyIcon={BookOpen}
      renderItem={(question) => (
        <Flex key={question._id} align="start" justify="between" className="py-4 px-4">
          <Stack gap={2} className="flex-1">
            <span className="text-sm text-gray-900">{question.text}</span>

            <Inline gap={2} wrap>
              {question.choices?.map((choice, idx) => (
                <Badge
                  key={idx}
                  variant={choice.isCorrect ? 'success' : 'default'}
                  size="sm"
                >
                  {String.fromCharCode(65 + idx)}: {choice.text}
                </Badge>
              ))}
            </Inline>

            <Inline gap={3}>
              {question.category && (
                <Badge variant="info">{question.category}</Badge>
              )}
              <Badge variant={getDifficultyVariant(question.difficulty)}>
                {question.difficulty}
              </Badge>
              <Muted>{question.type}</Muted>
            </Inline>
          </Stack>

          <Inline gap={1}>
            <IconButton
              icon={Edit2}
              variant="primary"
              onClick={() => onEdit(question)}
              title="Modifier"
            />
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              onClick={() => onDelete(question._id)}
              title="Supprimer"
            />
          </Inline>
        </Flex>
      )}
    />
  );
}

// ============================================
// CSV Import/Export Component
// ============================================
function CSVImportExport({ setCsvContent, importPreview, onUpload, onImport, onExport, loading }) {
  return (
    <Stack gap={5}>
      <PageSection bordered>
        <Title className="mb-2">Format CSV</Title>
        <Card className="bg-gray-50">
          <code className="text-xs text-gray-700 font-mono block p-3">
            Question,ChoiceA,ChoiceB,ChoiceC,ChoiceD,Correct,Category,Difficulty,Explanation
          </code>
        </Card>
        <Muted className="mt-2 block">
          Correct: A, AB, BCD | Difficulty: easy, medium, hard
        </Muted>
      </PageSection>

      <PageSection bordered>
        <Title className="mb-3">Importer</Title>
        <Card className="p-6">
          <Center className="flex-col gap-3">
            <Upload className="text-gray-300" size={24} strokeWidth={1.5} />
            <input
              type="file"
              accept=".csv"
              onChange={onUpload}
              className="hidden"
              id="csv-upload"
            />
            <label htmlFor="csv-upload">
              <Button as="span" variant="secondary" icon={Upload} className="cursor-pointer">
                Selectionner un fichier
              </Button>
            </label>
          </Center>
        </Card>
      </PageSection>

      {importPreview && (
        <PageSection bordered>
          <Title className="mb-3">Apercu</Title>
          <Card className="overflow-hidden">
            <DataList
              data={importPreview.slice(1)}
              pageSize={5}
              renderItem={(row, idx) => (
                <Flex key={idx} className="py-2 px-4">
                  <Grid columns={4} className="w-full">
                    <span className="text-sm text-gray-900 truncate">{row.question}</span>
                    <span className="text-sm text-gray-600">{row.choiceA}</span>
                    <span className="text-sm text-gray-600">{row.choiceB}</span>
                    <Badge variant="success">{row.correct}</Badge>
                  </Grid>
                </Flex>
              )}
            />
          </Card>

          <ActionBar className="mt-4">
            <Button variant="secondary" onClick={() => setCsvContent('')}>
              Annuler
            </Button>
            <Button icon={Upload} loading={loading} onClick={onImport}>
              Importer
            </Button>
          </ActionBar>
        </PageSection>
      )}

      <PageSection>
        <Title className="mb-2">Exporter</Title>
        <Muted className="block mb-3">
          Telecharger les questions au format CSV.
        </Muted>
        <Button variant="secondary" icon={Download} onClick={onExport}>
          Telecharger CSV
        </Button>
      </PageSection>
    </Stack>
  );
}

// ============================================
// Stats View Component
// ============================================
function StatsView({ quizzes }) {
  const publishedCount = quizzes.filter(q => q.status === 'published').length;
  const draftCount = quizzes.filter(q => q.status === 'draft').length;

  return (
    <Stack gap={5}>
      <StatsGrid columns={3}>
        <StatCard
          icon={ClipboardList}
          label="Total"
          value={quizzes.length}
          color="primary"
        />
        <StatCard
          icon={CheckCircle}
          label="Publies"
          value={publishedCount}
          color="green"
        />
        <StatCard
          icon={FileText}
          label="Brouillons"
          value={draftCount}
          color="orange"
        />
      </StatsGrid>

      <PageSection bordered>
        <Title className="mb-4">Quiz par type</Title>
        <Stack gap={3}>
          {['admission', 'technical', 'language', 'other'].map(type => {
            const count = quizzes.filter(q => q.type === type).length;
            const percentage = quizzes.length > 0 ? (count / quizzes.length) * 100 : 0;

            return (
              <Stack key={type} gap={1}>
                <Flex justify="between">
                  <span className="text-sm text-gray-700 capitalize">{type}</span>
                  <Muted>{count}</Muted>
                </Flex>
                <ProgressBar value={percentage} color="primary" />
              </Stack>
            );
          })}
        </Stack>
      </PageSection>

      <PageSection>
        <Inline gap={2}>
          <BarChart3 className="text-gray-400 flex-shrink-0" size={14} strokeWidth={1.5} />
          <Muted>
            Statistiques de resultats disponibles apres les premiers tests.
          </Muted>
        </Inline>
      </PageSection>
    </Stack>
  );
}

// ============================================
// Main QuizzesDataset Component
// ============================================
export default function QuizzesDataset() {
  const { token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('quizzes');
  const [quizzes, setQuizzes] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showToast, toastProps } = useToast();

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

  const deleteQuiz = async (id) => {
    if (!window.confirm('Supprimer ce quiz ?')) return;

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

  const deleteQuestion = async (id) => {
    if (!window.confirm('Supprimer cette question ?')) return;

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

  const getHeaderActions = () => {
    if (activeTab === 'quizzes') {
      return (
        <Button icon={Plus} onClick={() => setShowQuizForm(true)}>
          Nouveau Quiz
        </Button>
      );
    }
    if (activeTab === 'questions') {
      return (
        <Inline gap={2}>
          <Button variant="secondary" icon={Upload} onClick={() => setActiveTab('import')}>
            Importer
          </Button>
          <Button icon={Plus} onClick={() => setShowQuestionForm(true)}>
            Nouvelle Question
          </Button>
        </Inline>
      );
    }
    return null;
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des QCM"
        subtitle="Administration des quiz et questions pour les tests d'admission"
        actions={getHeaderActions()}
      />

      {error && (
        <Alert variant="error" dismissible onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Toast {...toastProps} />

      <Card>
        <CardContent>
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tab value="quizzes" icon={ClipboardList} count={quizzes.length}>
              Quiz
            </Tab>
            <Tab value="questions" icon={BookOpen} count={questions.length}>
              Questions
            </Tab>
            <Tab value="import" icon={Upload}>
              Import/Export
            </Tab>
            <Tab value="stats" icon={BarChart3}>
              Stats
            </Tab>
          </Tabs>

          <TabPanel value="quizzes" activeValue={activeTab}>
            <QuizList
              quizzes={quizzes}
              onEdit={(quiz) => {
                setEditingQuiz(quiz);
                setQuizForm(quiz);
                setShowQuizForm(true);
              }}
              onDelete={deleteQuiz}
            />
          </TabPanel>

          <TabPanel value="questions" activeValue={activeTab}>
            <Stack gap={4}>
              <FilterBar
                search={questionFilters.search}
                onSearchChange={(value) => setQuestionFilters({ ...questionFilters, search: value })}
                searchPlaceholder="Rechercher..."
                actions={
                  <Inline gap={2}>
                    <Button variant="secondary" icon={Download} onClick={exportCSV}>
                      Exporter
                    </Button>
                    <Button icon={BookOpen} onClick={loadQuestions}>
                      Appliquer
                    </Button>
                  </Inline>
                }
              >
                <Input
                  value={questionFilters.category}
                  onChange={(e) => setQuestionFilters({ ...questionFilters, category: e.target.value })}
                  placeholder="Categorie"
                  className="w-40"
                />
                <FilterSelect
                  value={questionFilters.difficulty}
                  onChange={(value) => setQuestionFilters({ ...questionFilters, difficulty: value })}
                  placeholder="Difficulte"
                  options={[
                    { value: 'easy', label: 'Facile' },
                    { value: 'medium', label: 'Moyen' },
                    { value: 'hard', label: 'Difficile' }
                  ]}
                />
                <FilterSelect
                  value={questionFilters.type}
                  onChange={(value) => setQuestionFilters({ ...questionFilters, type: value })}
                  placeholder="Type"
                  options={[
                    { value: 'single-choice', label: 'Choix unique' },
                    { value: 'multiple-choice', label: 'Choix multiples' },
                    { value: 'true-false', label: 'Vrai/Faux' }
                  ]}
                />
              </FilterBar>
              <QuestionList
                questions={questions}
                onEdit={(question) => {
                  setEditingQuestion(question);
                  setQuestionForm(question);
                  setShowQuestionForm(true);
                }}
                onDelete={deleteQuestion}
              />
            </Stack>
          </TabPanel>

          <TabPanel value="import" activeValue={activeTab}>
            <CSVImportExport
              csvContent={csvContent}
              setCsvContent={setCsvContent}
              importPreview={importPreview}
              onUpload={handleCSVUpload}
              onImport={importCSV}
              onExport={exportCSV}
              loading={loading}
            />
          </TabPanel>

          <TabPanel value="stats" activeValue={activeTab}>
            <StatsView quizzes={quizzes} />
          </TabPanel>
        </CardContent>
      </Card>

      {/* Quiz Form Modal */}
      <Modal
        isOpen={showQuizForm}
        onClose={resetQuizForm}
        title={editingQuiz ? 'Modifier le Quiz' : 'Nouveau Quiz'}
        size="lg"
        footer={
          <ActionBar>
            <Button variant="secondary" onClick={resetQuizForm}>
              Annuler
            </Button>
            <Button
              icon={Save}
              loading={loading}
              disabled={!quizForm.name}
              onClick={() => saveQuiz({ ...quizForm, questions: quizForm.questions || [] })}
            >
              Enregistrer
            </Button>
          </ActionBar>
        }
      >
        <QuizFormContent
          form={quizForm}
          setForm={setQuizForm}
          questions={questions}
        />
      </Modal>

      {/* Question Form Modal */}
      <Modal
        isOpen={showQuestionForm}
        onClose={resetQuestionForm}
        title={editingQuestion ? 'Modifier la Question' : 'Nouvelle Question'}
        size="lg"
        footer={
          <ActionBar>
            <Button variant="secondary" onClick={resetQuestionForm}>
              Annuler
            </Button>
            <Button
              icon={Save}
              loading={loading}
              disabled={!questionForm.text || questionForm.choices.filter(c => c.text).length < 2}
              onClick={saveQuestion}
            >
              Enregistrer
            </Button>
          </ActionBar>
        }
      >
        <QuestionFormContent
          form={questionForm}
          setForm={setQuestionForm}
          updateChoice={updateChoice}
          addChoice={addChoice}
          removeChoice={removeChoice}
        />
      </Modal>
    </Page>
  );
}
