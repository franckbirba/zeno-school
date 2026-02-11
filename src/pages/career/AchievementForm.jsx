import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Trophy, Award } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Stack,
  Flex,
  Center,
  Card,
  Input,
  Select,
  Textarea,
  Muted,
  Description,
  SearchableSelect,
  FileDropzone,
} from '../../components/ui';

const ACHIEVEMENT_TYPES = [
  { id: 'HACKATHON', label: 'Hackathon' },
  { id: 'COMPETITION', label: 'Competition' },
  { id: 'CERTIFICATION', label: 'Certification' },
  { id: 'CHALLENGE', label: 'Challenge' },
  { id: 'MILESTONE', label: 'Jalon' },
];

const RARITY_STYLES = {
  common: { label: 'Commun' },
  uncommon: { label: 'Rare' },
  rare: { label: 'Tres Rare' },
  epic: { label: 'Epique' },
  legendary: { label: 'Legendaire' },
};

/**
 * AchievementForm - Create/Edit achievement form page
 */
export default function AchievementForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    students,
    badges,
    achievements,
    fetchStudents,
    fetchBadges,
    fetchAchievements,
    addAchievement,
    updateAchievement,
    getAchievementById,
  } = useApiStore();

  // Fetch data on mount if not loaded
  useEffect(() => {
    if (students.length === 0) fetchStudents().catch(console.error);
    if (badges.length === 0) fetchBadges().catch(console.error);
    if (achievements.length === 0) fetchAchievements().catch(console.error);
  }, [fetchStudents, fetchBadges, fetchAchievements, students.length, badges.length, achievements.length]);

  const isEdit = Boolean(id);
  const existingAchievement = isEdit ? getAchievementById(id) : null;

  const [formData, setFormData] = useState({
    studentId: '',
    badgeId: '',
    type: 'HACKATHON',
    title: '',
    description: '',
    result: '',
    date: new Date().toISOString().split('T')[0],
    proof: null,
  });

  const [submitting, setSubmitting] = useState(false);

  // Load existing achievement data in edit mode
  useEffect(() => {
    if (existingAchievement) {
      setFormData({
        studentId: existingAchievement.studentId?._id || existingAchievement.studentId || '',
        badgeId: existingAchievement.badgeId?._id || existingAchievement.badgeId || '',
        type: existingAchievement.type || 'HACKATHON',
        title: existingAchievement.title || '',
        description: existingAchievement.description || '',
        result: existingAchievement.result || '',
        date: existingAchievement.date ? new Date(existingAchievement.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        proof: existingAchievement.proof || null,
      });
    }
  }, [existingAchievement]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const selectedBadge = badges.find(b => (b._id || b.id) === formData.badgeId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isEdit) {
        await updateAchievement(id, formData);
      } else {
        await addAchievement(formData);
      }

      navigate('/achievements');
    } catch (error) {
      console.error('Error saving achievement:', error);
      alert('Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Etudiant et badge',
      icon: Award,
      content: (
        <>
          <FormField label="Etudiant" required>
            <SearchableSelect
              required
              value={formData.studentId}
              onChange={(val) => handleChange('studentId', val)}
              options={students.map(s => ({
                value: s._id || s.id,
                label: `${s.firstName} ${s.lastName}`,
                subtitle: s.promoName,
              }))}
              placeholder="Selectionner un etudiant"
              searchPlaceholder="Rechercher par nom..."
              renderOption={(opt) => (
                <Stack gap={0}>
                  <span className="text-sm text-[var(--text-primary)]">{opt.label}</span>
                  <span className="text-xs text-[var(--text-muted)]">{opt.subtitle}</span>
                </Stack>
              )}
              getOptionLabel={(opt) => `${opt.label} - ${opt.subtitle}`}
              getOptionValue={(opt) => opt.value}
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Type d'evenement" required>
              <Select
                required
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
              >
                {ACHIEVEMENT_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Badge a attribuer" required>
              <Select
                required
                value={formData.badgeId}
                onChange={(e) => handleChange('badgeId', e.target.value)}
              >
                <option value="">Selectionner un badge</option>
                {badges.map(b => (
                  <option key={b._id || b.id} value={b._id || b.id}>{b.name} (+{b.xp} XP)</option>
                ))}
              </Select>
            </FormField>
          </FormRow>

          {selectedBadge && (
            <Card className="p-4 bg-gray-50">
              <Flex gap={3} align="center">
                <Center className="w-10 h-10 rounded-lg bg-white border border-gray-200">
                  <Award size={18} className="text-primary-600" />
                </Center>
                <Stack gap={0}>
                  <span className="font-medium text-gray-900">{selectedBadge.name}</span>
                  <Muted className="text-primary-600">
                    +{selectedBadge.xp} XP - {RARITY_STYLES[selectedBadge.rarity]?.label || 'Commun'}
                  </Muted>
                </Stack>
              </Flex>
              {selectedBadge.description && (
                <Description className="mt-2">{selectedBadge.description}</Description>
              )}
            </Card>
          )}
        </>
      ),
    },
    {
      title: 'Details de l\'achievement',
      icon: Trophy,
      content: (
        <>
          <FormField label="Titre" required>
            <Input
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Ex: Vainqueur Hackathon Orange Digital Center"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Details de l'achievement..."
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Resultat / Classement">
              <Input
                type="text"
                value={formData.result}
                onChange={(e) => handleChange('result', e.target.value)}
                placeholder="Ex: 1ere place, Finaliste..."
              />
            </FormField>
            <FormField label="Date" required>
              <Input
                type="date"
                required
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
              />
            </FormField>
          </FormRow>

          <FormField label="Justificatif">
            <FileDropzone
              value={formData.proof}
              onChange={(file) => handleChange('proof', file)}
              accept="image/*,.pdf"
            />
            <Muted className="mt-1">(Photo, certificat, capture d'ecran)</Muted>
          </FormField>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? 'Modifier l\'achievement' : 'Enregistrer un achievement'}
      subtitle={isEdit ? formData.title : 'Attribuez un badge a un etudiant pour ses accomplissements'}
      icon={Trophy}
      backPath="/achievements"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Enregistrer l\'achievement'}
      submitting={submitting}
      sections={sections}
    />
  );
}
