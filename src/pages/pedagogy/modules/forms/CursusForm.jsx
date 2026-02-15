import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FolderTree,
  Palette,
  GraduationCap,
  Code,
  Award,
  BookOpen,
  FileText,
  Target,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  FormPage,
  FormRow,
  LoadingState,
  Page,
  Stack,
  Flex,
  Card,
  Muted,
  Grid,
  IconButton,
  ColorPicker,
  Input,
  Select,
  Textarea,
} from '../../../../components/ui';

const CURSUS_ICONS = [
  { id: 'Code', icon: Code, label: 'Code' },
  { id: 'GraduationCap', icon: GraduationCap, label: 'Diplome' },
  { id: 'Award', icon: Award, label: 'Trophee' },
  { id: 'BookOpen', icon: BookOpen, label: 'Livre' },
  { id: 'FolderTree', icon: FolderTree, label: 'Dossier' },
];

// Duration options in months
const DURATION_OPTIONS = [
  { value: 6, label: '6 mois' },
  { value: 12, label: '1 an' },
  { value: 18, label: '18 mois' },
  { value: 24, label: '2 ans' },
  { value: 36, label: '3 ans' },
  { value: 48, label: '4 ans' },
  { value: 60, label: '5 ans' },
];

export default function CursusForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cursus, fetchCursus, addCursus, updateCursus } = useApiStore();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    durationMonths: 24, // Default 2 years
    level: 'Foundation',
    color: 'bg-blue-500',
    icon: 'Code',
    admissionQuizId: '',
    requiredDiploma: '',
    competencies: [],
    structure: null,
    importedFrom: '',
    importedAt: null,
  });

  useEffect(() => {
    if (cursus.length === 0) fetchCursus();
    loadQuizzes();
  }, [fetchCursus, cursus.length]);

  useEffect(() => {
    if (isEditMode && cursus.length > 0) {
      const found = cursus.find(c =>
        String(c._id || c.id) === String(id)
      );
      if (found) {
        setFormData({
          name: found.name || '',
          description: found.description || '',
          durationMonths: parseInt(found.durationMonths) || 24,
          level: found.level || 'Foundation',
          color: found.color || 'bg-blue-500',
          icon: found.icon || 'Code',
          admissionQuizId: found.admissionQuizId?._id || found.admissionQuizId || '',
          requiredDiploma: found.requiredDiploma || '',
          competencies: found.competencies || [],
          structure: found.structure || null,
          importedFrom: found.importedFrom || '',
          importedAt: found.importedAt || null,
        });
      }
      setLoading(false);
    }
  }, [cursus, id, isEditMode]);

  const loadQuizzes = async () => {
    try {
      const data = await apiService.request('/quizzes');
      setQuizzes(data || []);
    } catch (err) {
      console.error('Error loading quizzes:', err);
      setQuizzes([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Clean up empty strings for ObjectId fields (MongoDB can't cast "" to ObjectId)
      // Filter out incomplete competencies (code and name are required by the schema)
      const dataToSend = {
        ...formData,
        admissionQuizId: formData.admissionQuizId || undefined,
        requiredDiploma: formData.requiredDiploma || undefined,
        competencies: (formData.competencies || []).filter(c => c.code?.trim() && c.name?.trim()),
      };

      if (isEditMode) {
        await updateCursus(id, dataToSend);
      } else {
        await addCursus(dataToSend);
      }
      navigate('/modules');
    } catch (error) {
      console.error('Error saving cursus:', error);
      setSubmitting(false);
    }
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const structure = JSON.parse(event.target.result);
          setFormData({
            ...formData,
            structure,
            importedFrom: file.name,
            importedAt: new Date().toISOString(),
          });
        } catch {
          alert('Erreur lors de la lecture du fichier JSON');
        }
      };
      reader.readAsText(file);
    }
  };

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const sections = [
    {
      title: 'Informations generales',
      icon: FolderTree,
      content: (
        <>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Nom du cursus <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Bachelor Informatique"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Description <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              placeholder="Decrivez le programme de formation..."
              required
            />
          </div>
          <FormRow>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Duree <span className="text-[var(--accent-error)]">*</span>
              </label>
              <Select
                value={String(formData.durationMonths)}
                onChange={(e) => setFormData({ ...formData, durationMonths: parseInt(e.target.value) })}
                fullWidth
                required
              >
                {DURATION_OPTIONS.map(opt => (
                  <option key={opt.value} value={String(opt.value)}>{opt.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Niveau <span className="text-[var(--accent-error)]">*</span>
              </label>
              <Select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                fullWidth
                required
              >
                <option value="Foundation">Foundation</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </Select>
            </div>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Admission',
      icon: GraduationCap,
      content: (
        <>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Quiz technique d'admission
            </label>
            <Select
              value={formData.admissionQuizId}
              onChange={(e) => setFormData({ ...formData, admissionQuizId: e.target.value })}
              fullWidth
            >
              <option value="">Aucun quiz</option>
              {quizzes.map(quiz => (
                <option key={quiz._id} value={quiz._id}>
                  {quiz.name} ({quiz.questions?.length || 0} questions)
                </option>
              ))}
            </Select>
            <Muted className="mt-1 text-xs">Quiz technique presente aux candidats apres le test d'anglais</Muted>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Diplome requis pour l'admission
            </label>
            <Select
              value={formData.requiredDiploma}
              onChange={(e) => setFormData({ ...formData, requiredDiploma: e.target.value })}
              fullWidth
            >
              <option value="">Aucun (carte d'identite uniquement)</option>
              <option value="bac">Baccalaureat</option>
              <option value="bachelor">Bachelor / Licence</option>
              <option value="master">Master</option>
            </Select>
            <Muted className="mt-1 text-xs">Document academique requis a l'etape administrative du portail candidat</Muted>
          </div>
        </>
      ),
    },
    {
      title: 'Referentiel de competences',
      icon: Target,
      content: (
        <Stack gap={2}>
          {formData.competencies.length > 0 && (
            <div className="grid grid-cols-[100px_1fr_120px_72px_32px] gap-2 items-center px-1">
              <Muted className="text-[10px] uppercase tracking-wide">Code</Muted>
              <Muted className="text-[10px] uppercase tracking-wide">Nom</Muted>
              <Muted className="text-[10px] uppercase tracking-wide">Categorie</Muted>
              <Muted className="text-[10px] uppercase tracking-wide">Seuil</Muted>
              <div />
            </div>
          )}
          {formData.competencies.map((comp, index) => (
            <div
              key={comp._id || index}
              className="grid grid-cols-[100px_1fr_120px_72px_32px] gap-2 items-center p-2 rounded-lg border border-[var(--border-secondary)] hover:border-[var(--border-primary)] transition-colors"
            >
              <Input
                value={comp.code || ''}
                onChange={(e) => {
                  const updated = [...formData.competencies];
                  updated[index] = { ...updated[index], code: e.target.value };
                  setFormData({ ...formData, competencies: updated });
                }}
                placeholder="ALG"
                className="font-mono text-xs"
              />
              <Input
                value={comp.name || ''}
                onChange={(e) => {
                  const updated = [...formData.competencies];
                  updated[index] = { ...updated[index], name: e.target.value };
                  setFormData({ ...formData, competencies: updated });
                }}
                placeholder="Algorithmique"
                className="text-sm"
              />
              <Select
                fullWidth
                value={comp.category || 'technique'}
                onChange={(e) => {
                  const updated = [...formData.competencies];
                  updated[index] = { ...updated[index], category: e.target.value };
                  setFormData({ ...formData, competencies: updated });
                }}
                className="text-xs"
              >
                <option value="technique">Technique</option>
                <option value="transversal">Transversal</option>
                <option value="soft-skills">Soft Skills</option>
              </Select>
              <Flex gap={1} align="center">
                <Input
                  type="number"
                  min="0"
                  max="20"
                  step="0.5"
                  value={comp.validationThreshold ?? 10}
                  onChange={(e) => {
                    const updated = [...formData.competencies];
                    updated[index] = { ...updated[index], validationThreshold: parseFloat(e.target.value) };
                    setFormData({ ...formData, competencies: updated });
                  }}
                  className="w-14 text-center text-xs"
                />
              </Flex>
              <IconButton
                type="button"
                icon={Trash2}
                variant="danger-ghost"
                size="sm"
                title="Supprimer"
                onClick={() => {
                  const updated = formData.competencies.filter((_, i) => i !== index);
                  setFormData({ ...formData, competencies: updated });
                }}
              />
            </div>
          ))}
          <button
            type="button"
            className="flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-dashed border-[var(--border-secondary)] text-sm text-[var(--text-secondary)] hover:border-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            onClick={() => {
              setFormData({
                ...formData,
                competencies: [
                  ...formData.competencies,
                  { code: '', name: '', category: 'technique', validationThreshold: 10 },
                ],
              });
            }}
          >
            <Plus size={14} />
            Ajouter une competence
          </button>
        </Stack>
      ),
    },
    {
      title: 'Apparence',
      icon: Palette,
      content: (
        <>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Couleur
            </label>
            <ColorPicker
              value={formData.color}
              onChange={(color) => setFormData({ ...formData, color })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Icone
            </label>
            <Grid columns={5} gap={2}>
              {CURSUS_ICONS.map(iconData => {
                const IconComponent = iconData.icon;
                return (
                  <Card
                    key={iconData.id}
                    bordered
                    hover
                    onClick={() => setFormData({ ...formData, icon: iconData.id })}
                    className={`p-3 cursor-pointer ${formData.icon === iconData.id ? 'ring-2 ring-[var(--text-primary)] bg-[var(--bg-secondary)]' : ''}`}
                  >
                    <Stack gap={1} align="center">
                      <IconComponent size={20} className="text-[var(--text-secondary)]" />
                      <Muted className="text-xs">{iconData.label}</Muted>
                    </Stack>
                  </Card>
                );
              })}
            </Grid>
          </div>
        </>
      ),
    },
    {
      title: 'Import de structure',
      icon: FileText,
      content: (
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Fichier de structure (Epitech)
          </label>
          <Stack gap={2}>
            {formData.structure ? (
              <Card className="p-3">
                <Muted className="text-xs">
                  Structure importee depuis {formData.importedFrom}
                  {formData.importedAt && ` le ${new Date(formData.importedAt).toLocaleDateString('fr-FR')}`}
                </Muted>
              </Card>
            ) : (
              <Muted className="text-xs">Aucune structure importee</Muted>
            )}
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="block w-full text-sm text-[var(--text-secondary)] file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[var(--bg-secondary)] file:text-[var(--text-primary)] hover:file:bg-[var(--bg-tertiary)]"
            />
            <Muted className="text-xs">Importer un fichier JSON de structure de cursus (ex: cursus-with-grading.json)</Muted>
          </Stack>
        </div>
      ),
    },
  ];

  return (
    <FormPage
      title={isEditMode ? 'Modifier le cursus' : 'Nouveau cursus'}
      subtitle={isEditMode && formData.name ? formData.name : undefined}
      icon={FolderTree}
      backPath="/modules"
      onSubmit={handleSubmit}
      submitLabel={isEditMode ? 'Enregistrer' : 'Creer le cursus'}
      submitIcon={FolderTree}
      submitVariant="primary-solid"
      submitting={submitting}
      submitDisabled={!formData.name || !formData.description || !formData.durationMonths}
      sections={sections}
    />
  );
}
