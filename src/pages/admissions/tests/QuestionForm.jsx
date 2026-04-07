import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen, Save, Trash2
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api';
import {
  FormPage,
  FormField, Input, Select, Textarea, Checkbox,
  Stack, Flex, Inline,
  Muted,
  Button, IconButton,
  Alert,
} from '../../../components/ui';

const API_BASE = getApiUrl();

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

export default function QuestionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const isEdit = !!id;

  const [form, setForm] = useState(INITIAL_QUESTION_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load question if editing
  useEffect(() => {
    if (isEdit && token) {
      const loadQuestion = async () => {
        try {
          setLoading(true);
          const response = await fetch(`${API_BASE}/questions/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setForm(data);
          }
        } catch {
          setError('Erreur lors du chargement de la question');
        } finally {
          setLoading(false);
        }
      };
      loadQuestion();
    }
  }, [id, isEdit, token]);

  const updateChoice = (index, field, value) => {
    const newChoices = [...form.choices];
    newChoices[index] = { ...newChoices[index], [field]: value };
    setForm({ ...form, choices: newChoices });
  };

  const addChoice = () => {
    setForm({
      ...form,
      choices: [...form.choices, { text: '', isCorrect: false }]
    });
  };

  const removeChoice = (index) => {
    const newChoices = form.choices.filter((_, i) => i !== index);
    setForm({ ...form, choices: newChoices });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const url = isEdit ? `${API_BASE}/questions/${id}` : `${API_BASE}/questions`;
      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (response.ok) {
        navigate('/quiz-management?tab=questions');
      } else {
        throw new Error('Erreur lors de la sauvegarde');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isValid = form.text && form.choices.filter(c => c.text).length >= 2;

  const sections = [
    {
      title: 'Question',
      icon: BookOpen,
      content: (
        <Stack gap={4}>
          <FormField label="Question" required>
            <Textarea
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              rows={2}
              placeholder="Quelle est la question ?"
            />
          </FormField>

          <Flex gap={4}>
            <FormField label="Type" required className="flex-1">
              <Select
                fullWidth
                value={form.type}
                onChange={(val) => setForm({ ...form, type: val })}
                options={[
                  { value: 'single-choice', label: 'Choix unique' },
                  { value: 'multiple-choice', label: 'Choix multiples' },
                  { value: 'true-false', label: 'Vrai/Faux' },
                ]}
              />
            </FormField>
            <FormField label="Categorie" className="flex-1">
              <Input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Ex: Mathematiques"
              />
            </FormField>
            <FormField label="Difficulte" required className="flex-1">
              <Select
                fullWidth
                value={form.difficulty}
                onChange={(val) => setForm({ ...form, difficulty: val })}
                options={[
                  { value: 'easy', label: 'Facile' },
                  { value: 'medium', label: 'Moyen' },
                  { value: 'hard', label: 'Difficile' },
                ]}
              />
            </FormField>
          </Flex>
        </Stack>
      ),
    },
    {
      title: 'Choix de reponses',
      icon: BookOpen,
      content: (
        <Stack gap={3}>
          <Flex justify="end">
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
          <Muted>Cochez les bonnes reponses.</Muted>

          <FormField label="Explication">
            <Textarea
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              rows={2}
              placeholder="Explication..."
            />
          </FormField>
        </Stack>
      ),
    },
  ];

  return (
    <>
      {error && <Alert variant="error" className="mb-4">{error}</Alert>}
      <FormPage
        title={isEdit ? 'Modifier la Question' : 'Nouvelle Question'}
        icon={BookOpen}
        sections={sections}
        backPath="/quiz-management?tab=questions"
        onSubmit={handleSave}
        submitLabel="Enregistrer"
        submitIcon={Save}
        submitting={loading}
        submitDisabled={!isValid}
      />
    </>
  );
}
