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
  Button,
  IconButton,
  ColorPicker,
  Input,
  Select,
  SearchableSelect,
  Textarea,
  Toast,
  useToast,
  Label,
  ChipInput,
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
  { value: '6', label: '6 mois' },
  { value: '12', label: '1 an' },
  { value: '18', label: '18 mois' },
  { value: '24', label: '2 ans' },
  { value: '36', label: '3 ans' },
  { value: '48', label: '4 ans' },
  { value: '60', label: '5 ans' },
];

const LEVEL_OPTIONS = [
  { value: 'Foundation', label: 'Foundation' },
  { value: 'Undergraduate', label: 'Undergraduate' },
  { value: 'Graduate', label: 'Graduate' },
  { value: 'Postgraduate', label: 'Postgraduate' },
];

const DIPLOMA_OPTIONS = [
  { value: '', label: 'Aucun (carte d\'identite uniquement)' },
  { value: 'bac', label: 'Baccalaureat' },
  { value: 'bachelor', label: 'Bachelor / Licence' },
  { value: 'master', label: 'Master' },
];

const COMPETENCY_CATEGORY_OPTIONS = [
  { value: 'technique', label: 'Technique' },
  { value: 'transversal', label: 'Transversal' },
  { value: 'soft-skills', label: 'Soft Skills' },
];

export default function CursusForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cursus, fetchCursus, addCursus, updateCursus } = useApiStore();
  const { toastProps, showToast } = useToast();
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
    specialties: [],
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
          specialties: found.specialties || [],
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
          showToast('Erreur lors de la lecture du fichier JSON', 'error');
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
            <Label required>Nom du cursus</Label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Bachelor Informatique"
              required
            />
          </div>
          <div>
            <Label required>Description</Label>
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
              <Label required>Duree</Label>
              <Select
                value={String(formData.durationMonths)}
                onChange={(val) => setFormData({ ...formData, durationMonths: parseInt(val) })}
                options={DURATION_OPTIONS}
                fullWidth
                required
              />
            </div>
            <div>
              <Label required>Niveau</Label>
              <Select
                value={formData.level}
                onChange={(val) => setFormData({ ...formData, level: val })}
                options={LEVEL_OPTIONS}
                fullWidth
                required
              />
            </div>
          </FormRow>
          <div>
            <Label>Specialites</Label>
            <ChipInput
              value={formData.specialties}
              onChange={(specialties) => setFormData({ ...formData, specialties })}
              suggestions={['DATA/IA', 'Cloud', 'FullStack', 'Cybersecurite', 'DevOps', 'Mobile', 'Embedded', 'Web']}
              placeholder="Ajouter une specialite..."
              allowCreate
            />
            <Muted className="mt-1 text-xs">Tags decrivant les specialites couvertes par ce cursus</Muted>
          </div>
        </>
      ),
    },
    {
      title: 'Admission',
      icon: GraduationCap,
      content: (
        <>
          <div>
            <Label>Quiz technique d'admission</Label>
            <SearchableSelect
              value={formData.admissionQuizId}
              onChange={(val) => setFormData({ ...formData, admissionQuizId: val })}
              options={[
                { value: '', label: 'Aucun quiz' },
                ...quizzes.map(quiz => ({
                  value: quiz._id,
                  label: `${quiz.name} (${quiz.questions?.length || 0} questions)`,
                })),
              ]}
              placeholder="Aucun quiz"
              fullWidth
            />
            <Muted className="mt-1 text-xs">Quiz technique presente aux candidats apres le test d'anglais</Muted>
          </div>
          <div>
            <Label>Diplome requis pour l'admission</Label>
            <Select
              value={formData.requiredDiploma}
              onChange={(val) => setFormData({ ...formData, requiredDiploma: val })}
              options={DIPLOMA_OPTIONS}
              fullWidth
            />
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
                onChange={(val) => {
                  const updated = [...formData.competencies];
                  updated[index] = { ...updated[index], category: val };
                  setFormData({ ...formData, competencies: updated });
                }}
                options={COMPETENCY_CATEGORY_OPTIONS}
                className="text-xs"
              />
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
          <Button
            type="button"
            variant="ghost"
            icon={Plus}
            onClick={() => {
              setFormData({
                ...formData,
                competencies: [
                  ...formData.competencies,
                  { code: '', name: '', category: 'technique', validationThreshold: 10 },
                ],
              });
            }}
            className="w-full py-2 justify-center rounded-lg border border-dashed border-[var(--border-secondary)]"
          >
            Ajouter une competence
          </Button>
        </Stack>
      ),
    },
    {
      title: 'Apparence',
      icon: Palette,
      content: (
        <>
          <div>
            <Label>Couleur</Label>
            <ColorPicker
              value={formData.color}
              onChange={(color) => setFormData({ ...formData, color })}
            />
          </div>
          <div>
            <Label>Icone</Label>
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
          <Label>Fichier de structure (Epitech)</Label>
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
    <>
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
      <Toast {...toastProps} />
    </>
  );
}
