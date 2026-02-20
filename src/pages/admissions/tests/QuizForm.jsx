import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ClipboardList, Save, BookOpen, Target
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api';
import {
  FormPage,
  FormField, Input, Select, Textarea, Checkbox,
  Stack, Flex, Inline,
  Card,
  Muted,
  Badge,
  Alert,
} from '../../../components/ui';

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

export default function QuizForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const isEdit = !!id;

  const [form, setForm] = useState(INITIAL_QUIZ_FORM);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Disable main scroll so only the questions section scrolls
  useEffect(() => {
    const main = document.querySelector('main');
    if (main) {
      main.style.overflow = 'hidden';
      return () => { main.style.overflow = ''; };
    }
  }, []);

  // Load quiz if editing
  useEffect(() => {
    if (isEdit && token) {
      const loadQuiz = async () => {
        try {
          setLoading(true);
          const response = await fetch(`${API_BASE}/quizzes/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setForm(data);
            setSelectedQuestions(data.questions || []);
          }
        } catch {
          setError('Erreur lors du chargement du quiz');
        } finally {
          setLoading(false);
        }
      };
      loadQuiz();
    }
  }, [id, isEdit, token]);

  // Load all questions for the question picker
  useEffect(() => {
    if (token) {
      const loadQuestions = async () => {
        try {
          const response = await fetch(`${API_BASE}/questions`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await response.json();
          setQuestions(Array.isArray(data) ? data : []);
        } catch {
          console.error('Error loading questions');
        }
      };
      loadQuestions();
    }
  }, [token]);

  // Sync selectedQuestions to form
  useEffect(() => {
    setForm(prev => ({ ...prev, questions: selectedQuestions }));
  }, [selectedQuestions]);

  const toggleQuestion = (questionId) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(qid => qid !== questionId)
        : [...prev, questionId]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const url = isEdit ? `${API_BASE}/quizzes/${id}` : `${API_BASE}/quizzes`;
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ ...form, questions: selectedQuestions })
      });

      if (response.ok) {
        navigate('/quiz-management');
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sections = [
    {
      title: 'Informations',
      icon: ClipboardList,
      content: (
        <Stack gap={4}>
          <Flex gap={4}>
            <FormField label="Nom du Quiz" required className="flex-1">
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Test d'admission 2024"
              />
            </FormField>
            <FormField label="Type" required className="flex-1">
              <Select
                fullWidth
                value={form.type}
                onChange={(val) => setForm({ ...form, type: val })}
                options={[
                  { value: 'admission', label: "Test d'admission" },
                  { value: 'technical', label: 'Test technique' },
                  { value: 'language', label: 'Test de langue' },
                  { value: 'other', label: 'Autre' },
                ]}
              />
            </FormField>
          </Flex>

          <Flex gap={4}>
            <FormField label="Specialite" className="flex-1">
              <Select
                fullWidth
                value={form.specialty}
                onChange={(val) => setForm({ ...form, specialty: val })}
                options={[
                  { value: '', label: 'Aucune (commun a tous)' },
                  { value: 'coding', label: 'Coding & Innovation' },
                  { value: 'cybersecurity', label: 'Cybersecurite' },
                  { value: 'data', label: 'Data Science & IA' },
                  { value: 'cloud', label: 'Cloud Computing' },
                ]}
              />
            </FormField>
            <FormField label="Statut" className="flex-1">
              <Select
                fullWidth
                value={form.status}
                onChange={(val) => setForm({ ...form, status: val })}
                options={[
                  { value: 'draft', label: 'Brouillon' },
                  { value: 'published', label: 'Publie' },
                  { value: 'archived', label: 'Archive' },
                ]}
              />
            </FormField>
          </Flex>

          <Flex gap={4}>
            <FormField label="Duree (minutes)" required className="flex-1">
              <Input
                type="number"
                value={form.duration / 60}
                onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) * 60 })}
                min="1"
              />
            </FormField>
            <FormField label="Score de passage (%)" required className="flex-1">
              <Input
                type="number"
                value={form.passingScore}
                onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) })}
                min="0"
                max="100"
              />
            </FormField>
            <FormField label="Tentatives max" required className="flex-1">
              <Input
                type="number"
                value={form.maxAttempts}
                onChange={(e) => setForm({ ...form, maxAttempts: parseInt(e.target.value) })}
                min="1"
              />
            </FormField>
          </Flex>

          <FormField label="Description">
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              placeholder="Description du quiz..."
            />
          </FormField>
        </Stack>
      ),
    },
    {
      title: 'Options',
      icon: Target,
      content: (
        <Stack gap={2}>
          <Checkbox
            label="Melanger les questions"
            checked={form.randomizeQuestions}
            onChange={(checked) => setForm({ ...form, randomizeQuestions: checked })}
          />
          <Checkbox
            label="Melanger les choix"
            checked={form.randomizeChoices}
            onChange={(checked) => setForm({ ...form, randomizeChoices: checked })}
          />
          <Checkbox
            label="Afficher les reponses apres"
            checked={form.showCorrectAnswers}
            onChange={(checked) => setForm({ ...form, showCorrectAnswers: checked })}
          />
        </Stack>
      ),
    },
    {
      title: `Questions (${selectedQuestions.length})`,
      icon: BookOpen,
      content: (
        <Card>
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
                  <Muted>{q.text}</Muted>
                  <Inline gap={2}>
                    <Muted>{q.category || 'Sans categorie'}</Muted>
                    <Badge variant="info">{q.difficulty}</Badge>
                  </Inline>
                </Stack>
              </Flex>
            ))}
          </Stack>
        </Card>
      ),
    },
  ];

  return (
    <>
      {error && <Alert variant="error" className="mb-4">{error}</Alert>}
      <FormPage
        title={isEdit ? 'Modifier le Quiz' : 'Nouveau Quiz'}
        icon={ClipboardList}
        sections={sections}
        backPath="/quiz-management"
        onSubmit={handleSave}
        submitLabel="Enregistrer"
        submitIcon={Save}
        submitting={loading}
        submitDisabled={!form.name}
        fillHeight
      />
    </>
  );
}
