/**
 * MeetingRequestForm - Formulaire de demande de rendez-vous
 *
 * Parents no longer propose free-text dates. Instead, they submit a meeting request
 * with a reason and message. Admin then creates slots and sends a booking invitation.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Stack,
  Card,
  CardContent,
  Button,
  FormField,
  Select,
  Textarea,
  RadioGroup,
  LoadingSpinner,
  EmptyState,
  Toast,
  useToast,
  Flex,
  Muted,
  Center,
  Alert,
} from '../../../components/ui';

const MEETING_REASONS = [
  { value: 'academic', label: 'Académique — Suivi pédagogique' },
  { value: 'behavioral', label: 'Comportemental — Discipline' },
  { value: 'administrative', label: 'Administratif — Démarches' },
  { value: 'orientation', label: 'Orientation — Carrière' },
];

export default function MeetingRequestForm() {
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();

  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    studentId: '',
    reason: 'academic',
    message: '',
  });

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
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.studentId) {
      showToast('Veuillez sélectionner un enfant', 'error');
      return;
    }

    if (!formData.reason) {
      showToast('Veuillez sélectionner un motif', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await apiService.post('/parent-portal/meeting-requests', {
        studentId: formData.studentId,
        reason: formData.reason,
        message: formData.message,
      });

      showToast('Demande envoyée ! L\'équipe pédagogique vous enverra une invitation avec des créneaux disponibles.', 'success');

      setTimeout(() => {
        navigate('/parent-portal/meetings');
      }, 1500);
    } catch (error) {
      console.error('Error submitting meeting request:', error);
      showToast(error.message || 'Erreur lors de l\'envoi de la demande', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page fillHeight>
        <Center className="py-12">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  if (children.length === 0) {
    return (
      <Page>
        <Stack gap={4} className="max-w-2xl mx-auto py-8">
          <Card>
            <CardContent className="p-8">
              <EmptyState
                title="Aucun enfant lié"
                description="Votre compte n'est pas encore lié à un étudiant. Contactez l'administration pour effectuer le lien."
              />
              <Center className="mt-6">
                <Button
                  variant="secondary"
                  icon={ArrowLeft}
                  onClick={() => navigate('/parent-portal/meetings')}
                >
                  Retour aux rendez-vous
                </Button>
              </Center>
            </CardContent>
          </Card>
        </Stack>
      </Page>
    );
  }

  const childOptions = children.map(child => ({
    value: child._id,
    label: `${child.firstName} ${child.lastName} (${child.matricule})`,
  }));

  return (
    <Page>
      <Stack gap={6} className="max-w-2xl mx-auto py-8">
        {/* Header */}
        <Stack gap={4}>
          <Button
            variant="ghost"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/parent-portal/meetings')}
          >
            Retour
          </Button>
          <PageHeader
            title="Demander un rendez-vous"
            subtitle="Décrivez votre besoin et l'équipe pédagogique vous enverra une invitation avec des créneaux disponibles"
          />
        </Stack>

        {/* Info banner */}
        <Alert variant="info">
          <Muted className="text-sm">
            Après l'envoi de votre demande, l'équipe pédagogique créera des créneaux
            et vous recevrez une invitation pour choisir le créneau qui vous convient le mieux.
          </Muted>
        </Alert>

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

                {/* Message */}
                <FormField
                  label="Message"
                  description="Décrivez brièvement l'objet de votre demande pour aider l'équipe à préparer le rendez-vous"
                >
                  <Textarea
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Décrivez brièvement l'objet de votre demande..."
                    rows={4}
                  />
                </FormField>

                {/* Actions */}
                <Flex gap={3} justify="end" className="pt-4 border-t border-[var(--border-default)]">
                  <Button
                    variant="secondary"
                    onClick={() => navigate('/parent-portal/meetings')}
                    disabled={submitting}
                  >
                    Annuler
                  </Button>
                  <Button
                    variant="primary-solid"
                    type="submit"
                    icon={Send}
                    loading={submitting}
                  >
                    Envoyer la demande
                  </Button>
                </Flex>
              </Stack>
            </form>
          </CardContent>
        </Card>
      </Stack>
      <Toast {...toastProps} />
    </Page>
  );
}
