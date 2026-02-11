import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import apiService from '../../../../services/apiService';
import {
  Flex,
  Stack,
  Modal,
  ContentGrid,
  ActionBar,
  Description,
  Title,
  Muted,
  Divider,
  Button,
  Badge,
  FormField,
  Input,
  Select,
  Textarea,
  Card,
  Grid,
} from '../../../../components/ui';
import {
  Code,
  GraduationCap,
  Award,
  BookOpen,
  FolderTree,
} from 'lucide-react';

const CURSUS_COLORS = [
  { id: 'blue', label: 'Bleu', class: 'bg-blue-500' },
  { id: 'green', label: 'Vert', class: 'bg-green-500' },
  { id: 'purple', label: 'Violet', class: 'bg-purple-500' },
  { id: 'red', label: 'Rouge', class: 'bg-red-500' },
  { id: 'orange', label: 'Orange', class: 'bg-orange-500' },
  { id: 'indigo', label: 'Indigo', class: 'bg-indigo-500' },
  { id: 'pink', label: 'Rose', class: 'bg-pink-500' },
  { id: 'teal', label: 'Sarcelle', class: 'bg-teal-500' },
];

const CURSUS_ICONS = [
  { icon: Code, iconName: 'Code', label: 'Code' },
  { icon: GraduationCap, iconName: 'GraduationCap', label: 'Diplome' },
  { icon: Award, iconName: 'Award', label: 'Trophee' },
  { icon: BookOpen, iconName: 'BookOpen', label: 'Livre' },
  { icon: FolderTree, iconName: 'FolderTree', label: 'Dossier' },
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

function AddCursusModal({ editCursus, onClose, onSave }) {
  const { token } = useAuthStore();
  const [quizzes, setQuizzes] = useState([]);

  const [formData, setFormData] = useState({
    name: editCursus?.name || '',
    description: editCursus?.description || '',
    durationMonths: editCursus?.durationMonths || 24,
    level: editCursus?.level || 'Foundation',
    color: editCursus?.color || 'bg-blue-500',
    icon: editCursus?.icon || 'Code',
    admissionQuizId: editCursus?.admissionQuizId?._id || editCursus?.admissionQuizId || '',
    requiredDiploma: editCursus?.requiredDiploma || '',
    structure: editCursus?.structure || null,
    importedFrom: editCursus?.importedFrom || '',
    importedAt: editCursus?.importedAt || null,
  });

  useEffect(() => {
    const loadQuizzes = async () => {
      try {
        const data = await apiService.request('/quizzes');
        setQuizzes(data);
      } catch (err) {
        console.error('Error loading quizzes:', err);
        setQuizzes([]);
      }
    };

    if (token) {
      loadQuizzes();
    }
  }, [token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Clean up empty strings for ObjectId fields
    const dataToSave = {
      ...formData,
      admissionQuizId: formData.admissionQuizId || undefined,
      requiredDiploma: formData.requiredDiploma || undefined,
    };
    onSave(dataToSave);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={editCursus ? 'Modifier le cursus' : 'Nouveau cursus'}
      size="lg"
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Nom du cursus" required>
            <Input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Bachelor Informatique"
            />
          </FormField>

          <FormField label="Description" required>
            <Textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Decrivez le programme de formation..."
            />
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Duree" required>
              <Select
                required
                value={String(formData.durationMonths)}
                onChange={(e) => setFormData({...formData, durationMonths: parseInt(e.target.value)})}
                fullWidth
              >
                {DURATION_OPTIONS.map(opt => (
                  <option key={opt.value} value={String(opt.value)}>{opt.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Niveau" required>
              <Select
                required
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                fullWidth
              >
                <option value="Foundation">Foundation</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </Select>
            </FormField>
          </ContentGrid>

          <FormField label="Quiz technique d'admission">
            <Select
              value={formData.admissionQuizId || ''}
              onChange={(e) => setFormData({...formData, admissionQuizId: e.target.value})}
              fullWidth
            >
              <option value="">Aucun quiz</option>
              {quizzes.map(quiz => (
                <option key={quiz._id} value={quiz._id}>
                  {quiz.name} ({quiz.questions?.length || 0} questions)
                </option>
              ))}
            </Select>
            <Muted className="mt-1">Quiz technique presente aux candidats apres le test d'anglais</Muted>
          </FormField>

          <FormField label="Diplome requis pour l'admission">
            <Select
              value={formData.requiredDiploma || ''}
              onChange={(e) => setFormData({...formData, requiredDiploma: e.target.value})}
              fullWidth
            >
              <option value="">Aucun (carte d'identite uniquement)</option>
              <option value="bac">Baccalaureat</option>
              <option value="bachelor">Bachelor / Licence</option>
              <option value="master">Master</option>
            </Select>
            <Muted className="mt-1">Document academique requis a l'etape administrative du portail candidat</Muted>
          </FormField>

          <FormField label="Couleur" required>
            <Grid columns={4} gap={3}>
              {CURSUS_COLORS.map(color => (
                <Card
                  key={color.id}
                  bordered
                  hover
                  onClick={() => setFormData({...formData, color: color.class})}
                  className={`p-3 ${formData.color === color.class ? 'border-gray-900' : ''}`}
                >
                  <Stack gap={1} align="center">
                    <Flex className={`w-full h-6 rounded ${color.class}`} />
                    <Muted>{color.label}</Muted>
                  </Stack>
                </Card>
              ))}
            </Grid>
          </FormField>

          <FormField label="Icone" required>
            <Grid columns={5} gap={3}>
              {CURSUS_ICONS.map(iconData => {
                const IconComponent = iconData.icon;
                return (
                  <Card
                    key={iconData.label}
                    bordered
                    hover
                    onClick={() => setFormData({...formData, icon: iconData.iconName})}
                    className={`p-3 ${formData.icon === iconData.iconName ? 'border-gray-900 bg-gray-50' : ''}`}
                  >
                    <Stack gap={1} align="center">
                      <IconComponent size={20} strokeWidth={1.5} className="text-gray-700" />
                      <Muted>{iconData.label}</Muted>
                    </Stack>
                  </Card>
                );
              })}
            </Grid>
          </FormField>

          <Divider />

          <Stack gap={3}>
            <Title>Import de structure (Epitech)</Title>
            <Card className="py-3 border-b border-gray-100">
              <Description className="mb-2">
                {formData.structure ? (
                  <Badge variant="success">
                    Structure importee {formData.importedAt && `le ${new Date(formData.importedAt).toLocaleDateString()}`}
                  </Badge>
                ) : (
                  'Aucune structure importee'
                )}
              </Description>
              {formData.importedFrom && (
                <Muted>Source: {formData.importedFrom}</Muted>
              )}
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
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
                }}
                className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
              />
              <Muted className="mt-2">Importer un fichier JSON de structure de cursus (ex: cursus-with-grading.json)</Muted>
            </Card>
          </Stack>

          <Divider />
          <ActionBar align="between">
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
            <Button type="submit" variant="primary-solid">
              {editCursus ? 'Enregistrer' : 'Creer le cursus'}
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

export default AddCursusModal;
