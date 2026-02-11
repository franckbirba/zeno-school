import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Receipt, User, CreditCard, Calendar, FileText } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  LoadingState,
  EmptyState,
  Input,
  Select,
  DateInput,
  Textarea,
} from '../../components/ui';
import { FormPage, FormField, FormRow } from '../../components/ui/FormPage';

// Payment method options
const PAYMENT_METHODS = [
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'bank_transfer', label: 'Virement bancaire' },
  { value: 'cash', label: 'Especes' },
  { value: 'card', label: 'Carte bancaire' },
];

// Payment status options
const PAYMENT_STATUS = [
  { value: 'pending', label: 'En attente de validation' },
  { value: 'validated', label: 'Valide' },
  { value: 'rejected', label: 'Rejete' },
];

/**
 * PaymentForm - Form for creating/editing payments
 * Uses the generic FormPage component for consistent styling
 */
export default function PaymentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);

  // Get pre-selected student from URL if provided
  const preSelectedStudentId = searchParams.get('studentId');

  // API Store
  const {
    students,
    payments,
    loading,
    errors,
    fetchStudents,
    fetchPayments,
    addPayment,
    updatePayment,
    updateStudent,
  } = useApiStore();

  // Form state
  const [formData, setFormData] = useState({
    studentId: preSelectedStudentId || '',
    amount: '',
    method: 'mobile_money',
    reference: '',
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    if (isEdit) {
      fetchPayments();
    }
  }, [fetchStudents, fetchPayments, isEdit]);

  // Load payment data if editing
  useEffect(() => {
    if (isEdit && payments.length > 0) {
      const payment = payments.find(p =>
        String(p._id || p.id) === String(id)
      );
      if (payment) {
        setFormData({
          studentId: payment.studentId || '',
          amount: payment.amount?.toString() || '',
          method: payment.method || 'mobile_money',
          reference: payment.reference || '',
          date: payment.date ? payment.date.split('T')[0] : new Date().toISOString().split('T')[0],
          status: payment.status || 'pending',
          notes: payment.notes || '',
        });
      }
    }
  }, [isEdit, id, payments]);

  // Handle field change
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when field is modified
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};

    if (!formData.studentId) {
      errors.studentId = 'Veuillez selectionner un etudiant';
    }
    if (!formData.amount || parseInt(formData.amount) <= 0) {
      errors.amount = 'Le montant doit etre superieur a 0';
    }
    if (!formData.reference.trim()) {
      errors.reference = 'La reference est requise';
    }
    if (!formData.date) {
      errors.date = 'La date est requise';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const paymentData = {
        studentId: formData.studentId,
        amount: parseInt(formData.amount),
        method: formData.method,
        reference: formData.reference.trim(),
        date: formData.date,
        status: formData.status,
        notes: formData.notes.trim(),
      };

      if (isEdit) {
        await updatePayment(id, paymentData);
      } else {
        // Add new payment
        await addPayment(paymentData);

        // Update student tuition if payment is validated
        if (paymentData.status === 'validated') {
          const student = students.find(s =>
            String(s._id || s.id) === String(paymentData.studentId)
          );
          if (student) {
            const newTuitionPaid = (student.tuitionPaid || 0) + paymentData.amount;
            const newStatus =
              newTuitionPaid >= (student.tuitionTotal || 0) ? 'paid' :
              newTuitionPaid > 0 ? 'partial' : 'late';
            await updateStudent(student._id || student.id, {
              tuitionPaid: newTuitionPaid,
              tuitionStatus: newStatus,
            });
          }
        }
      }

      navigate('/finance');
    } catch (error) {
      console.error('Error saving payment:', error);
      alert(`Erreur lors de l'enregistrement: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Get selected student info
  const selectedStudent = formData.studentId
    ? students.find(s => String(s._id || s.id) === String(formData.studentId))
    : null;

  // Calculate remaining amount for hint
  const remainingAmount = selectedStudent
    ? (selectedStudent.tuitionTotal || 0) - (selectedStudent.tuitionPaid || 0)
    : 0;

  // Loading state
  if (loading.students) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  // Error state
  if (errors.students) {
    return (
      <Page>
        <EmptyState
          icon={Receipt}
          title="Erreur de chargement"
          description={errors.students}
          action={fetchStudents}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  // Prepare student options for select
  const studentOptions = students.map(s => ({
    value: s._id || s.id,
    label: `${s.firstName} ${s.lastName} (${s.matricule})`,
  }));

  // Form sections
  const sections = [
    {
      title: 'Informations du paiement',
      icon: Receipt,
      content: (
        <>
          <FormField
            label="Etudiant"
            required
            error={formErrors.studentId}
          >
            <Select
              value={formData.studentId}
              onChange={(e) => handleChange('studentId', e.target.value)}
              options={[
                { value: '', label: 'Selectionner un etudiant' },
                ...studentOptions
              ]}
            />
            {selectedStudent && (
              <div className="mt-2 p-3 bg-[var(--bg-secondary)] rounded-lg text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--text-secondary)]">Scolarite totale:</span>
                  <span className="font-medium">
                    {new Intl.NumberFormat('fr-FR').format(selectedStudent.tuitionTotal || 0)} FCFA
                  </span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[var(--text-secondary)]">Deja paye:</span>
                  <span className="font-medium text-[var(--accent-success)]">
                    {new Intl.NumberFormat('fr-FR').format(selectedStudent.tuitionPaid || 0)} FCFA
                  </span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[var(--text-secondary)]">Reste a payer:</span>
                  <span className="font-medium text-[var(--accent-error)]">
                    {new Intl.NumberFormat('fr-FR').format(remainingAmount)} FCFA
                  </span>
                </div>
              </div>
            )}
          </FormField>

          <FormRow cols={2}>
            <FormField
              label="Montant (FCFA)"
              required
              error={formErrors.amount}
              hint={remainingAmount > 0 ? `Reste a payer: ${new Intl.NumberFormat('fr-FR').format(remainingAmount)} FCFA` : null}
            >
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                placeholder="500000"
                min="1"
              />
            </FormField>

            <FormField
              label="Mode de paiement"
              required
            >
              <Select
                value={formData.method}
                onChange={(e) => handleChange('method', e.target.value)}
                options={PAYMENT_METHODS}
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField
              label="Reference"
              required
              error={formErrors.reference}
            >
              <Input
                type="text"
                value={formData.reference}
                onChange={(e) => handleChange('reference', e.target.value)}
                placeholder="TXN123456789"
              />
            </FormField>

            <FormField
              label="Date du paiement"
              required
              error={formErrors.date}
            >
              <DateInput
                value={formData.date}
                onChange={(value) => handleChange('date', value)}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Validation',
      icon: CreditCard,
      content: (
        <>
          <FormField
            label="Statut"
            hint="Les paiements valides sont automatiquement credites sur le compte de l'etudiant"
          >
            <Select
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              options={PAYMENT_STATUS}
            />
          </FormField>

          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              placeholder="Informations complementaires sur ce paiement..."
              rows={3}
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <Page>
      <FormPage
        title={isEdit ? 'Modifier le paiement' : 'Nouveau paiement'}
        subtitle={isEdit ? `Reference: ${formData.reference}` : 'Enregistrer un paiement etudiant'}
        icon={Receipt}
        backPath="/finance"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer les modifications' : 'Enregistrer le paiement'}
        submitting={submitting}
        sections={sections}
      />
    </Page>
  );
}
