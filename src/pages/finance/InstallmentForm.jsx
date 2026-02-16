import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, User, FileText, Edit2, CheckCircle, X, AlertTriangle } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  LoadingState,
  EmptyState,
  Input,
  DateInput,
  Textarea,
  SearchableSelect,
  Toast,
  useToast,
  FormPage,
  FormPageField as FormField,
  FormRow,
  Badge,
  Button,
  Card,
  CardContent,
  Flex,
  Stack,
  Muted,
  Strong,
  Text,
} from '../../components/ui';
import { INSTALLMENT_STATUS_CONFIG } from '../../config/finance.constants';
import { formatCurrency } from './useInstallmentSchedule.jsx';

/**
 * InstallmentForm - URL-routed form for creating/editing installments
 *
 * Routes:
 *   /finance/installments/new  => create mode
 *   /finance/installments/:id  => edit mode
 */
export default function InstallmentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  // API Store
  const {
    students,
    installments,
    loading,
    errors,
    fetchStudents,
    fetchInstallments,
    addInstallment,
    updateInstallment,
    rescheduleInstallment,
    markInstallmentPaid,
    cancelInstallment,
  } = useApiStore();

  // Current academic year
  const currentAcademicYear = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startYear = month < 8 ? year - 1 : year;
    return `${startYear}-${startYear + 1}`;
  }, []);

  // Form state
  const [formData, setFormData] = useState({
    studentId: '',
    dueDate: new Date().toISOString().split('T')[0],
    amount: '',
    installmentNumber: '1',
    academicYear: currentAcademicYear,
    notes: '',
  });
  const [action, setAction] = useState('edit');
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const { toastProps, showToast } = useToast();

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    if (isEdit) {
      fetchInstallments();
    }
  }, [fetchStudents, fetchInstallments, isEdit]);

  // Find installment for edit mode
  const installment = useMemo(() => {
    if (!isEdit || !installments?.length) return null;
    return installments.find(i => String(i._id || i.id) === String(id));
  }, [isEdit, id, installments]);

  // Load installment data when editing
  useEffect(() => {
    if (isEdit && installment) {
      setFormData({
        studentId: String(installment.studentId?._id || installment.studentId || ''),
        dueDate: installment.dueDate ? new Date(installment.dueDate).toISOString().split('T')[0] : '',
        amount: String(installment.amount || ''),
        installmentNumber: String(installment.installmentNumber || '1'),
        academicYear: installment.academicYear || currentAcademicYear,
        notes: installment.notes || '',
      });
      setAction('edit');
    }
  }, [isEdit, installment, currentAcademicYear]);

  // Handle field change
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const errs = {};

    if (!isEdit) {
      // Create mode validations
      if (!formData.studentId) {
        errs.studentId = 'Veuillez selectionner un etudiant';
      }
      if (!formData.dueDate) {
        errs.dueDate = 'La date d\'echeance est requise';
      }
      if (!formData.amount || parseFloat(formData.amount) <= 0) {
        errs.amount = 'Le montant doit etre superieur a 0';
      }
    } else {
      // Edit mode validations
      if (action === 'edit') {
        if (!formData.dueDate) {
          errs.dueDate = 'La date d\'echeance est requise';
        }
        if (!formData.amount || parseFloat(formData.amount) <= 0) {
          errs.amount = 'Le montant doit etre superieur a 0';
        }
      }
      if (action === 'markPaid') {
        if (!formData.amount || parseFloat(formData.amount) <= 0) {
          errs.amount = 'Le montant paye doit etre superieur a 0';
        }
      }
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      if (!isEdit) {
        // Create mode
        await addInstallment({
          studentId: formData.studentId,
          dueDate: formData.dueDate,
          amount: parseFloat(formData.amount),
          installmentNumber: parseInt(formData.installmentNumber) || 1,
          academicYear: formData.academicYear,
          notes: formData.notes.trim(),
          status: 'pending',
        });
        await fetchInstallments();
        navigate('/finance/schedule');
      } else {
        // Edit mode
        const instId = installment._id || installment.id;

        if (action === 'markPaid') {
          await markInstallmentPaid(instId, null, parseFloat(formData.amount), null, true);
        } else if (action === 'cancel') {
          await cancelInstallment(instId, formData.notes);
        } else {
          // Edit action
          const originalDate = new Date(installment.dueDate).toISOString().split('T')[0];
          if (formData.dueDate !== originalDate) {
            await rescheduleInstallment(instId, formData.dueDate, formData.notes);
          } else {
            await updateInstallment(instId, {
              amount: parseFloat(formData.amount),
              notes: formData.notes,
            });
          }
        }
        await fetchInstallments();
        navigate('/finance/schedule');
      }
    } catch (error) {
      console.error('Error saving installment:', error);
      showToast(`Erreur lors de l'enregistrement: ${error.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading.students || (isEdit && loading.installments)) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  // Error state
  if (errors.students || (isEdit && errors.installments)) {
    return (
      <Page>
        <EmptyState
          icon={AlertTriangle}
          title="Erreur de chargement"
          description={errors.students || errors.installments}
          action={() => { fetchStudents(); fetchInstallments(); }}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  // Edit mode: installment not found
  if (isEdit && installments?.length > 0 && !installment) {
    return (
      <Page>
        <EmptyState
          icon={Calendar}
          title="Echeance introuvable"
          description={`Aucune echeance trouvee avec l'identifiant ${id}`}
          action={() => navigate('/finance/schedule')}
          actionLabel="Retour a l'echeancier"
        />
      </Page>
    );
  }

  // Student options for SearchableSelect
  const studentOptions = students.map(s => ({
    value: String(s._id || s.id),
    label: `${s.firstName} ${s.lastName} (${s.matricule || ''})`,
  }));

  // Edit mode status
  const statusConfig = installment
    ? INSTALLMENT_STATUS_CONFIG[installment.status] || INSTALLMENT_STATUS_CONFIG.pending
    : null;
  const canEdit = installment
    ? installment.status !== 'paid' && installment.status !== 'cancelled'
    : true;

  // Build submit label/variant based on mode
  const getSubmitLabel = () => {
    if (!isEdit) return 'Creer echeance';
    if (action === 'cancel') return 'Confirmer annulation';
    if (action === 'markPaid') return 'Marquer paye';
    return 'Enregistrer';
  };

  const getSubmitVariant = () => {
    if (isEdit && action === 'cancel') return 'error';
    return 'primary-solid';
  };

  // ---- SECTIONS ----

  const createSections = [
    {
      title: 'Etudiant',
      icon: User,
      content: (
        <FormField label="Etudiant" required error={formErrors.studentId}>
          <SearchableSelect
            value={formData.studentId}
            onChange={(value) => handleChange('studentId', value)}
            options={studentOptions}
            placeholder="Selectionner un etudiant"
            searchPlaceholder="Rechercher par nom ou matricule..."
          />
        </FormField>
      ),
    },
    {
      title: 'Details de l\'echeance',
      icon: Calendar,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Date d'echeance" required error={formErrors.dueDate}>
              <DateInput
                value={formData.dueDate}
                onChange={(value) => handleChange('dueDate', value)}
              />
            </FormField>
            <FormField label="Montant (FCFA)" required error={formErrors.amount}>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                placeholder="500000"
                min="1"
              />
            </FormField>
          </FormRow>
          <FormRow cols={2}>
            <FormField label="N. echeance">
              <Input
                type="number"
                value={formData.installmentNumber}
                onChange={(e) => handleChange('installmentNumber', e.target.value)}
                min="1"
              />
            </FormField>
            <FormField label="Annee academique">
              <Input
                value={formData.academicYear}
                onChange={(e) => handleChange('academicYear', e.target.value)}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Notes',
      icon: FileText,
      content: (
        <FormField label="Notes">
          <Textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Notes optionnelles..."
            rows={3}
          />
        </FormField>
      ),
    },
  ];

  const editSections = [
    {
      title: 'Informations',
      icon: Calendar,
      content: (
        <>
          <Flex justify="between" align="center" className="pb-4 border-b border-[var(--border-primary)]">
            <Stack gap={1}>
              <Muted>Statut actuel</Muted>
              <Badge variant={statusConfig?.variant} size="lg">{statusConfig?.label}</Badge>
            </Stack>
            <Stack gap={1} className="text-right">
              <Muted>Montant</Muted>
              <Strong className="text-xl">{formatCurrency(installment?.amount || 0)}</Strong>
            </Stack>
          </Flex>

          {canEdit && (
            <Stack gap={2}>
              <Muted className="text-xs font-medium uppercase tracking-wide">Action</Muted>
              <Flex gap={2}>
                <Button
                  type="button"
                  variant={action === 'edit' ? 'primary-solid' : 'secondary'}
                  size="sm"
                  icon={Edit2}
                  onClick={() => setAction('edit')}
                >
                  Modifier
                </Button>
                <Button
                  type="button"
                  variant={action === 'markPaid' ? 'primary-solid' : 'secondary'}
                  size="sm"
                  icon={CheckCircle}
                  onClick={() => setAction('markPaid')}
                >
                  Marquer paye
                </Button>
                <Button
                  type="button"
                  variant={action === 'cancel' ? 'error' : 'ghost'}
                  size="sm"
                  icon={X}
                  onClick={() => setAction('cancel')}
                >
                  Annuler
                </Button>
              </Flex>
            </Stack>
          )}
        </>
      ),
    },
    ...(canEdit && action === 'edit' ? [{
      title: 'Modifier l\'echeance',
      icon: Edit2,
      content: (
        <>
          <FormField label="Date d'echeance" error={formErrors.dueDate}>
            <DateInput
              value={formData.dueDate}
              onChange={(value) => handleChange('dueDate', value)}
            />
            {installment && formData.dueDate !== new Date(installment.dueDate).toISOString().split('T')[0] && (
              <Muted className="text-xs text-amber-600 mt-1">
                La date sera modifiee (originale: {new Date(installment.originalDueDate || installment.dueDate).toLocaleDateString('fr-FR')})
              </Muted>
            )}
          </FormField>
          <FormField label="Montant (FCFA)" error={formErrors.amount}>
            <Input
              type="number"
              value={formData.amount}
              onChange={(e) => handleChange('amount', e.target.value)}
              min="1"
            />
          </FormField>
        </>
      ),
    }] : []),
    ...(canEdit && action === 'markPaid' ? [{
      title: 'Marquer comme paye',
      icon: CheckCircle,
      content: (
        <FormField
          label="Montant paye (FCFA)"
          error={formErrors.amount}
          hint="Un paiement valide sera cree automatiquement pour ce montant."
        >
          <Input
            type="number"
            value={formData.amount}
            onChange={(e) => handleChange('amount', e.target.value)}
            min="1"
          />
        </FormField>
      ),
    }] : []),
    ...(canEdit && action === 'cancel' ? [{
      title: 'Annulation',
      icon: X,
      content: (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-3">
            <Text className="text-red-700">Cette echeance sera annulee. Cette action est irreversible.</Text>
          </CardContent>
        </Card>
      ),
    }] : []),
    {
      title: 'Notes',
      icon: FileText,
      content: (
        <FormField label="Notes">
          <Textarea
            value={formData.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Raison de la modification..."
            rows={3}
          />
        </FormField>
      ),
    },
  ];

  const sections = isEdit ? editSections : createSections;

  return (
    <Page>
      <FormPage
        title={isEdit ? `Echeance #${installment?.installmentNumber || ''}` : 'Nouvelle echeance'}
        subtitle={isEdit ? (installment?.academicYear || '') : 'Creer une echeance de paiement'}
        icon={Calendar}
        backPath="/finance/schedule"
        onSubmit={handleSubmit}
        submitLabel={getSubmitLabel()}
        submitVariant={getSubmitVariant()}
        submitting={submitting}
        submitDisabled={isEdit && !canEdit}
        sections={sections}
      />
      <Toast {...toastProps} />
    </Page>
  );
}
