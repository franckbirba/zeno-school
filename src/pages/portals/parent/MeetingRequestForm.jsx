/**
 * MeetingRequestForm - Formulaire de demande de rendez-vous
 *
 * Permet aux parents de demander un rendez-vous avec le staff
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Stack,
  Card,
  CardContent,
  Button,
  FormField,
  Input,
  Select,
  Textarea,
  RadioGroup,
  DateTimeInput,
  LoadingSpinner,
  EmptyState,
  Toast,
  useToast,
  Center,
} from '../../../components/ui';

const MEETING_REASONS = [
  { value: 'academic', label: 'Académique - Suivi pédagogique' },
  { value: 'behavioral', label: 'Comportemental - Discipline' },
  { value: 'administrative', label: 'Administratif - Démarches' },
  { value: 'orientation', label: 'Orientation - Carrière' },
];

export default function MeetingRequestForm() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toastProps, showToast } = useToast();

  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    studentId: '',
    reason: 'academic',
    message: '',
    proposedSlots: ['', '', ''],
  });

  // Fetch children on mount
  useEffect(() => {
    const fetchChildren = async () => {
      setLoading(true);
      try {
        const myChildren = await apiService.get('/parent-portal/children') || [];
        setChildren(myChildren);

        if (myChildren.length > 0) {
          setFormData(prev => ({ ...prev, studentId: myChildren[0]._id }));
        }
      } catch (error) {
        console.error('Error fetching children:', error);
        showToast('Erreur lors du chargement des enfants', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.studentId) {
      showToast('Veuillez sélectionner un enfant', 'error');
      return;
    }

    if (!formData.reason) {
      showToast('Veuillez sélectionner un motif', 'error');
      return;
    }

    // Check that all 3 slots are filled
    const validSlots = formData.proposedSlots.filter(slot => slot && slot.trim() !== '');
    if (validSlots.length !== 3) {
      showToast('Veuillez proposer 3 créneaux horaires', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await apiService.post('/parent-portal/meeting-requests', {
        studentId: formData.studentId,
        reason: formData.reason,
        message: formData.message,
        proposedSlots: formData.proposedSlots,
      });

      showToast('Demande de rendez-vous envoyée avec succès', 'success');

      // Navigate back to parent portal meetings tab
      setTimeout(() => {
        navigate('/parent-portal?tab=meetings');
      }, 1000);
    } catch (error) {
      console.error('Error submitting meeting request:', error);
      showToast(error.message || 'Erreur lors de l\'envoi de la demande', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSlotChange = (index, value) => {
    const newSlots = [...formData.proposedSlots];
    newSlots[index] = value;
    setFormData(prev => ({ ...prev, proposedSlots: newSlots }));
  };

  if (loading) {
    return (
      <Page className="min-h-screen bg-gray-50">
        <Center className="py-12">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  if (children.length === 0) {
    return (
      <Page className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-8">
              <EmptyState
                title="Aucun enfant lié"
                description="Votre compte n'est pas encore lié à un étudiant. Contactez l'administration pour effectuer le lien."
              />
              <div className="mt-6 text-center">
                <Button
                  variant="secondary"
                  icon={ArrowLeft}
                  onClick={() => navigate('/parent-portal')}
                >
                  Retour au portail
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Page>
    );
  }

  const childOptions = children.map(child => ({
    value: child._id,
    label: `${child.firstName} ${child.lastName} (${child.matricule})`,
  }));

  return (
    <Page className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Stack gap={6}>
          {/* Header */}
          <div>
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate('/parent-portal?tab=meetings')}
              className="mb-4"
            >
              Retour
            </Button>
            <PageHeader
              title="Demander un rendez-vous"
              subtitle="Remplissez ce formulaire pour demander un rendez-vous avec le personnel de l'école"
            />
          </div>

          {/* Form */}
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit}>
                <Stack gap={6}>
                  {/* Student Selection */}
                  <FormField label="Enfant concerné" required>
                    <Select
                      value={formData.studentId}
                      onChange={(e) => setFormData(prev => ({ ...prev, studentId: e.target.value }))}
                      options={childOptions}
                      placeholder="Sélectionnez un enfant"
                      required
                    />
                  </FormField>

                  {/* Reason */}
                  <FormField label="Motif du rendez-vous" required>
                    <RadioGroup
                      value={formData.reason}
                      onChange={(value) => setFormData(prev => ({ ...prev, reason: value }))}
                      options={MEETING_REASONS}
                    />
                  </FormField>

                  {/* Proposed Slots */}
                  <FormField
                    label="Créneaux proposés (3 obligatoires)"
                    description="Proposez 3 créneaux horaires pour le rendez-vous. Le personnel choisira le plus adapté."
                    required
                  >
                    <Stack gap={3}>
                      <FormField label="1er créneau">
                        <DateTimeInput
                          value={formData.proposedSlots[0]}
                          onChange={(value) => handleSlotChange(0, value)}
                          placeholder="Sélectionnez date et heure"
                          required
                        />
                      </FormField>
                      <FormField label="2ème créneau">
                        <DateTimeInput
                          value={formData.proposedSlots[1]}
                          onChange={(value) => handleSlotChange(1, value)}
                          placeholder="Sélectionnez date et heure"
                          required
                        />
                      </FormField>
                      <FormField label="3ème créneau">
                        <DateTimeInput
                          value={formData.proposedSlots[2]}
                          onChange={(value) => handleSlotChange(2, value)}
                          placeholder="Sélectionnez date et heure"
                          required
                        />
                      </FormField>
                    </Stack>
                  </FormField>

                  {/* Message */}
                  <FormField
                    label="Message (optionnel)"
                    description="Ajoutez des détails sur l'objet de votre demande"
                  >
                    <Textarea
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="Décrivez brièvement l'objet de votre demande..."
                      rows={4}
                    />
                  </FormField>

                  {/* Actions */}
                  <div className="flex gap-3 justify-end pt-4 border-t">
                    <Button
                      variant="secondary"
                      onClick={() => navigate('/parent-portal?tab=meetings')}
                      disabled={submitting}
                    >
                      Annuler
                    </Button>
                    <Button
                      variant="primary"
                      type="submit"
                      icon={UserPlus}
                      loading={submitting}
                    >
                      Envoyer la demande
                    </Button>
                  </div>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Stack>
      </div>
      <Toast {...toastProps} />
    </Page>
  );
}
