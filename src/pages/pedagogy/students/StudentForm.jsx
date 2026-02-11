import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Stack,
  ContentGrid,
  FormField,
  Input,
  Select,
  Button,
  Flex,
  Divider,
  Title,
  LoadingState,
  Muted,
  Toast,
  useToast,
  Alert,
  ChipInput,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';

// Status definitions with labels and colors
const STATUS_OPTIONS = [
  { value: 'active', label: 'Actif', variant: 'success', description: 'Etudiant en cours de formation' },
  { value: 'inactive', label: 'Inactif', variant: 'default', description: 'Temporairement inactif' },
  { value: 'suspended', label: 'Suspendu', variant: 'warning', description: 'Suspension temporaire (paiement, discipline)' },
  { value: 'abandoned', label: 'Abandon', variant: 'danger', description: 'A quitte la formation volontairement' },
  { value: 'withdrawn', label: 'Demission', variant: 'danger', description: 'Demission officielle' },
  { value: 'transferred', label: 'Transfere', variant: 'info', description: 'Transfert vers une autre ecole' },
  { value: 'excluded', label: 'Exclu', variant: 'danger', description: 'Exclusion definitive' },
  { value: 'graduated', label: 'Diplome', variant: 'success', description: 'A termine avec succes' },
  { value: 'deferred', label: 'Report', variant: 'warning', description: 'Report d\'inscription' },
];

// Predefined scholarship institutions
const SCHOLARSHIP_INSTITUTIONS = [
  'Gouvernement Ivoirien',
  'Gouvernement Beninois',
  'Banque Mondiale',
  'Fondation Epitech',
  'Entreprise partenaire',
  'ONG Education',
  'Bourse familiale',
  'Autre',
];

// Predefined reasons by status
const STATUS_REASONS = {
  suspended: [
    'Retard de paiement',
    'Probleme disciplinaire',
    'Absence prolongee non justifiee',
    'En attente de documents',
    'Autre',
  ],
  abandoned: [
    'Manque de financement',
    'Problemes personnels/familiaux',
    'Demenagement dans une autre ville',
    'A trouve un emploi',
    'Manque de motivation',
    'Difficultes academiques',
    'Problemes de sante',
    'Autre',
  ],
  withdrawn: [
    'Reorientation professionnelle',
    'Accepte dans une autre ecole',
    'Raisons personnelles',
    'Problemes financiers',
    'Autre',
  ],
  transferred: [
    'Transfert vers Epitech France',
    'Transfert vers autre campus Epitech',
    'Transfert vers autre ecole',
    'Mobilite internationale',
    'Autre',
  ],
  excluded: [
    'Fraude academique',
    'Comportement inapproprie',
    'Non-respect du reglement',
    'Absences repetees',
    'Autre',
  ],
  deferred: [
    'Report pour raisons de sante',
    'Report pour raisons financieres',
    'Report pour stage/emploi',
    'Report pour raisons personnelles',
    'Autre',
  ],
  inactive: [
    'Conge academique',
    'Stage longue duree',
    'Problemes de sante',
    'Autre',
  ],
};

/**
 * StudentForm - Page for creating or editing a student
 * URL-based form instead of modal
 */
export default function StudentForm() {
  const navigate = useNavigate();
  const { studentId } = useParams();
  const isEditMode = Boolean(studentId);

  const {
    students,
    promotions,
    fetchStudents,
    fetchPromotions,
    addStudent,
    updateStudent,
    loading,
  } = useApiStore();

  const { user } = useAuthStore();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    birthDate: '',
    birthCity: '',
    gender: '',
    nationality: '',
    country: '',
    promotionId: '',
    status: 'active',
    tuitionTotal: 3000000,
    tuitionPaid: 0,
    tuitionStatus: 'late',
    emergencyContact: '',
    // Academic fields
    gpa: 0,
    credits: 0,
    totalCredits: 180,
    attendanceRate: 100,
    // Scholarship
    scholarship: {
      hasScholarship: false,
      amount: 0,
      institution: '',
    },
  });

  const [saving, setSaving] = useState(false);
  const [originalStatus, setOriginalStatus] = useState('active');
  const [statusReason, setStatusReason] = useState('');
  const [error, setError] = useState(null);
  const { showToast, toastProps } = useToast();
  const statusChanged = isEditMode && formData.status !== originalStatus;

  // Suggestions for ChipInputs
  const [countrySuggestions, setCountrySuggestions] = useState([]);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [nationalitySuggestions, setNationalitySuggestions] = useState([]);

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();

    // Fetch suggestions from CareerData
    const fetchSuggestions = async () => {
      try {
        const [countries, cities, nationalities] = await Promise.all([
          apiService.getCareerDataByType('country', 50),
          apiService.getCareerDataByType('city', 50),
          apiService.getCareerDataByType('nationality', 50),
        ]);
        setCountrySuggestions((countries || []).map(c => c.value));
        setCitySuggestions((cities || []).map(c => c.value));
        setNationalitySuggestions((nationalities || []).map(n => n.value));
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    };
    fetchSuggestions();
  }, [fetchStudents, fetchPromotions]);

  // Helper to format ISO date to yyyy-MM-dd for date inputs
  const formatDateForInput = (dateStr) => {
    if (!dateStr) return '';
    // If already in yyyy-MM-dd format, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
    // Otherwise parse and format
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  // Load student data in edit mode
  useEffect(() => {
    if (isEditMode && students.length > 0) {
      const student = students.find(s => (s._id || s.id) === studentId);
      if (student) {
        const studentStatus = student.status || 'active';
        setFormData({
          firstName: student.firstName ?? '',
          lastName: student.lastName ?? '',
          email: student.email ?? '',
          phone: student.phone ?? '',
          address: student.address ?? '',
          birthDate: formatDateForInput(student.birthDate),
          birthCity: student.birthCity ?? '',
          gender: student.gender ?? '',
          nationality: student.nationality ?? '',
          country: student.country ?? '',
          promotionId: student.promotionId ?? '',
          status: studentStatus,
          tuitionTotal: student.tuitionTotal ?? 3000000,
          tuitionPaid: student.tuitionPaid ?? 0,
          tuitionStatus: student.tuitionStatus ?? 'late',
          emergencyContact: student.emergencyContact ?? '',
          // Academic fields
          gpa: student.gpa ?? 0,
          credits: student.credits ?? 0,
          totalCredits: student.totalCredits ?? 180,
          attendanceRate: student.attendanceRate ?? 100,
          // Scholarship - merge with defaults to avoid undefined nested props
          scholarship: {
            hasScholarship: student.scholarship?.hasScholarship ?? false,
            amount: student.scholarship?.amount ?? 0,
            institution: student.scholarship?.institution ?? '',
          },
        });
        setOriginalStatus(studentStatus);
      }
    }
  }, [isEditMode, studentId, students]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError(null);

    // Validate reason is provided for status change
    if (statusChanged && formData.status !== 'active' && formData.status !== 'graduated') {
      if (!statusReason.trim()) {
        setError('Veuillez indiquer une raison pour le changement de statut');
        showToast('Veuillez indiquer une raison pour le changement de statut', 'error');
        return;
      }
    }

    setSaving(true);

    try {
      if (isEditMode) {
        const updateData = { ...formData };

        // Add status change tracking if status changed
        if (statusChanged) {
          updateData.statusReason = statusReason;
          updateData.statusChangedAt = new Date().toISOString();
          updateData.statusChange = {
            from: originalStatus,
            to: formData.status,
            reason: statusReason,
            changedBy: user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName}`
              : user?.email || 'Système',
          };
        }

        await updateStudent(studentId, updateData);
      } else {
        const promoName = promotions.find(p => (p._id || p.id) === formData.promotionId)?.name || '';
        await addStudent({
          ...formData,
          matricule: `EPT${Date.now().toString().slice(-6)}`,
          promoName,
        });
      }
      showToast(isEditMode ? 'Etudiant mis a jour' : 'Etudiant cree', 'success');
      navigate('/students');
    } catch (err) {
      setError(err.message);
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (loading.students && isEditMode) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  return (
    <Page>
      <Toast {...toastProps} />

      <PageHeader
        title={isEditMode ? 'Modifier l\'etudiant' : 'Nouvel etudiant'}
        subtitle={isEditMode ? `${formData.firstName} ${formData.lastName}` : 'Creer un nouveau profil etudiant'}
        backAction={() => navigate(-1)}
      />

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Stack gap={6}>
              {/* Error Alert */}
              {error && (
                <Alert
                  variant="error"
                  title="Erreur"
                  dismissible
                  onDismiss={() => setError(null)}
                >
                  {error}
                </Alert>
              )}

              {/* Personal Information */}
              <Stack gap={4}>
                <Title>Informations personnelles</Title>
                <ContentGrid columns={2}>
                  <FormField label="Prenom" required>
                    <Input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => handleChange('firstName', e.target.value)}
                      placeholder="Jean"
                    />
                  </FormField>
                  <FormField label="Nom" required>
                    <Input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => handleChange('lastName', e.target.value)}
                      placeholder="Kouassi"
                    />
                  </FormField>
                  <FormField label="Email" required>
                    <Input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="jean@epitech.ci"
                    />
                  </FormField>
                  <FormField label="Telephone" required>
                    <Input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+225 07 00 00 00"
                    />
                  </FormField>
                  <FormField label="Genre">
                    <Select
                      value={formData.gender}
                      onChange={(e) => handleChange('gender', e.target.value)}
                    >
                      <option value="">Non renseigne</option>
                      <option value="M">Masculin</option>
                      <option value="F">Feminin</option>
                    </Select>
                  </FormField>
                  <FormField label="Date de naissance">
                    <Input
                      type="date"
                      value={formData.birthDate}
                      onChange={(e) => handleChange('birthDate', e.target.value)}
                    />
                  </FormField>
                  <FormField label="Ville de naissance">
                    <ChipInput
                      value={formData.birthCity}
                      onChange={(value) => handleChange('birthCity', value)}
                      suggestions={citySuggestions}
                      placeholder="Rechercher ou creer..."
                      singleValue={true}
                      allowCreate={true}
                    />
                  </FormField>
                  <FormField label="Nationalite">
                    <ChipInput
                      value={formData.nationality}
                      onChange={(value) => handleChange('nationality', value)}
                      suggestions={nationalitySuggestions}
                      placeholder="Rechercher ou creer..."
                      singleValue={true}
                      allowCreate={true}
                    />
                  </FormField>
                  <FormField label="Pays">
                    <ChipInput
                      value={formData.country}
                      onChange={(value) => handleChange('country', value)}
                      suggestions={countrySuggestions}
                      placeholder="Rechercher ou creer..."
                      singleValue={true}
                      allowCreate={true}
                    />
                  </FormField>
                  <FormField label="Promotion" required>
                    <Select
                      required
                      value={formData.promotionId}
                      onChange={(e) => handleChange('promotionId', e.target.value)}
                    >
                      <option value="">Selectionner une promotion</option>
                      {promotions.map(p => (
                        <option key={p._id || p.id} value={p._id || p.id}>
                          {p.name}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </ContentGrid>
                <FormField label="Adresse">
                  <Input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="Cocody, Abidjan"
                  />
                </FormField>
                <FormField label="Contact d'urgence">
                  <Input
                    type="text"
                    value={formData.emergencyContact}
                    onChange={(e) => handleChange('emergencyContact', e.target.value)}
                    placeholder="Nom et telephone"
                  />
                </FormField>
              </Stack>

              <Divider />

              {/* Status */}
              <Stack gap={4}>
                <Title>Statut</Title>
                <ContentGrid columns={2}>
                  <FormField label="Statut academique">
                    <Select
                      value={formData.status}
                      onChange={(e) => {
                        handleChange('status', e.target.value);
                        setStatusReason('');
                      }}
                    >
                      {STATUS_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </Select>
                    {formData.status && (
                      <Muted className="text-xs mt-1">
                        {STATUS_OPTIONS.find(o => o.value === formData.status)?.description}
                      </Muted>
                    )}
                  </FormField>
                  <FormField label="Statut paiement">
                    <Select
                      value={formData.tuitionStatus}
                      onChange={(e) => handleChange('tuitionStatus', e.target.value)}
                    >
                      <option value="paid">Solde</option>
                      <option value="partial">Partiel</option>
                      <option value="late">En retard</option>
                    </Select>
                  </FormField>
                </ContentGrid>

                {/* Status change reason */}
                {statusChanged && (
                  <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                    <Flex gap={2} className="mb-3">
                      <AlertTriangle size={18} className="text-amber-500" />
                      <span className="font-medium text-amber-700">
                        Changement de statut: {STATUS_OPTIONS.find(o => o.value === originalStatus)?.label} → {STATUS_OPTIONS.find(o => o.value === formData.status)?.label}
                      </span>
                    </Flex>

                    {formData.status !== 'active' && formData.status !== 'graduated' && (
                      <FormField label="Raison du changement" required>
                        <ChipInput
                          value={statusReason}
                          onChange={setStatusReason}
                          suggestions={STATUS_REASONS[formData.status] || []}
                          placeholder="Rechercher ou creer une raison..."
                          singleValue={true}
                          allowCreate={true}
                        />
                      </FormField>
                    )}
                  </div>
                )}
              </Stack>

              <Divider />

              {/* Academic Progress */}
              <Stack gap={4}>
                <Title>Progression academique</Title>
                <ContentGrid columns={4}>
                  <FormField label="GPA">
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="20"
                      value={formData.gpa}
                      onChange={(e) => handleChange('gpa', parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                    />
                  </FormField>
                  <FormField label="Credits valides">
                    <Input
                      type="number"
                      min="0"
                      max="300"
                      value={formData.credits}
                      onChange={(e) => handleChange('credits', parseInt(e.target.value) || 0)}
                      placeholder="0"
                    />
                  </FormField>
                  <FormField label="Credits requis">
                    <Input
                      type="number"
                      min="0"
                      max="300"
                      value={formData.totalCredits}
                      onChange={(e) => handleChange('totalCredits', parseInt(e.target.value) || 180)}
                      placeholder="180"
                    />
                  </FormField>
                  <FormField label="Taux de presence (%)">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.attendanceRate}
                      onChange={(e) => handleChange('attendanceRate', parseInt(e.target.value) || 0)}
                      placeholder="100"
                    />
                  </FormField>
                </ContentGrid>
              </Stack>

              <Divider />

              {/* Scholarship */}
              <Stack gap={4}>
                <Title>Bourse</Title>
                <ContentGrid columns={3}>
                  <FormField label="Boursier">
                    <Select
                      value={formData.scholarship?.hasScholarship ? 'yes' : 'no'}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        scholarship: { ...prev.scholarship, hasScholarship: e.target.value === 'yes' }
                      }))}
                    >
                      <option value="no">Non</option>
                      <option value="yes">Oui</option>
                    </Select>
                  </FormField>
                  <FormField label="Montant (FCFA)">
                    <Input
                      type="number"
                      min="0"
                      value={formData.scholarship?.amount || 0}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        scholarship: { ...prev.scholarship, amount: parseInt(e.target.value) || 0 }
                      }))}
                      placeholder="0"
                      disabled={!formData.scholarship?.hasScholarship}
                    />
                  </FormField>
                  <FormField label="Institution">
                    {formData.scholarship?.hasScholarship ? (
                      <ChipInput
                        value={formData.scholarship?.institution || ''}
                        onChange={(value) => setFormData(prev => ({
                          ...prev,
                          scholarship: { ...prev.scholarship, institution: value }
                        }))}
                        suggestions={SCHOLARSHIP_INSTITUTIONS}
                        placeholder="Rechercher ou creer..."
                        singleValue={true}
                        allowCreate={true}
                      />
                    ) : (
                      <Input
                        type="text"
                        value=""
                        placeholder="Nom de l'organisme"
                        disabled
                      />
                    )}
                  </FormField>
                </ContentGrid>
              </Stack>

              <Divider />

              {/* Actions */}
              <Flex justify="end" gap={3}>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="primary-solid"
                  disabled={saving}
                >
                  {saving ? 'Enregistrement...' : isEditMode ? 'Enregistrer' : 'Creer'}
                </Button>
              </Flex>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Page>
  );
}
