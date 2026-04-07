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
  DateInput,
  Select,
  SearchableSelect,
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
  Strong,
  Avatar,
  Badge,
  ProgressBar,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { AlertTriangle, ExternalLink, Clock } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';

// Status definitions with labels and colors
const STATUS_OPTIONS = [
  { value: 'active', label: 'Actif', variant: 'success', description: 'Étudiant en cours de formation' },
  { value: 'inactive', label: 'Inactif', variant: 'default', description: 'Temporairement inactif' },
  { value: 'suspended', label: 'Suspendu', variant: 'warning', description: 'Suspension temporaire (paiement, discipline)' },
  { value: 'abandoned', label: 'Abandon', variant: 'danger', description: 'A quitté la formation volontairement' },
  { value: 'withdrawn', label: 'Démission', variant: 'danger', description: 'Démission officielle' },
  { value: 'transferred', label: 'Transféré', variant: 'info', description: 'Transfert vers une autre école' },
  { value: 'excluded', label: 'Exclu', variant: 'danger', description: 'Exclusion définitive' },
  { value: 'graduated', label: 'Diplômé', variant: 'success', description: 'A terminé avec succès' },
  { value: 'deferred', label: 'Report', variant: 'warning', description: 'Report d\'inscription' },
];

const GENDER_OPTIONS = [
  { value: '', label: 'Non renseigne' },
  { value: 'M', label: 'Masculin' },
  { value: 'F', label: 'Feminin' },
];

const TUITION_STATUS_OPTIONS = [
  { value: 'paid', label: 'Solde' },
  { value: 'partial', label: 'Partiel' },
  { value: 'late', label: 'En retard' },
];

const SCHOLARSHIP_OPTIONS = [
  { value: 'no', label: 'Non' },
  { value: 'yes', label: 'Oui' },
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
  const { id } = useParams();
  const isEditMode = Boolean(id);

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
          apiService.getReferenceDataByType('country', 50),
          apiService.getReferenceDataByType('city', 50),
          apiService.getReferenceDataByType('nationality', 50),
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
      const student = students.find(s => (s._id || s.id) === id);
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
  }, [isEditMode, id, students]);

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

        await updateStudent(id, updateData);
      } else {
        const promoName = promotions.find(p => (p._id || p.id) === formData.promotionId)?.name || '';
        await addStudent({
          ...formData,
          matricule: `EPT${Date.now().toString().slice(-6)}`,
          promoName,
        });
      }
      showToast(isEditMode ? 'Étudiant mis à jour' : 'Étudiant créé', 'success');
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

  // Find the student for profile header data
  const student = isEditMode ? students.find(s => (s._id || s.id) === id) : null;
  const studentMatricule = student?.matricule || (id ? `ZA-${id.slice(-8).toUpperCase()}` : null);
  const promoName = promotions.find(p => (p._id || p.id) === formData.promotionId)?.name;
  const gpaColor = formData.gpa >= 3 ? 'text-emerald-600' : formData.gpa >= 2 ? 'text-amber-600' : 'text-red-500';
  const creditsPercent = formData.totalCredits > 0 ? Math.round((formData.credits / formData.totalCredits) * 100) : 0;

  return (
    <Page className="max-w-3xl mx-auto">
      <Toast {...toastProps} />

      <PageHeader
        title={isEditMode ? 'Modifier l\'étudiant' : 'Nouvel étudiant'}
        subtitle={isEditMode ? `${formData.firstName} ${formData.lastName}` : 'Créer un nouveau profil étudiant'}
        backAction={() => navigate(-1)}
      />

      {/* Profile Header Card — shown in edit mode */}
      {isEditMode && (
        <Card className="mb-6">
          <CardContent>
            <Flex gap={5} className="items-center">
              <Avatar
                firstName={formData.firstName}
                lastName={formData.lastName}
                src={student?.avatar || student?.photo}
                size="xl"
                shape="circle"
              />
              <Stack gap={1} className="flex-1">
                <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
                  {formData.firstName} {formData.lastName}
                </h2>
                <Flex gap={2} className="items-center">
                  {studentMatricule && (
                    <Badge variant="primary" size="sm">{studentMatricule}</Badge>
                  )}
                  {promoName && (
                    <Badge variant="default" size="sm">{promoName}</Badge>
                  )}
                  <Badge
                    variant={STATUS_OPTIONS.find(o => o.value === formData.status)?.variant || 'default'}
                    size="sm"
                  >
                    {STATUS_OPTIONS.find(o => o.value === formData.status)?.label || formData.status}
                  </Badge>
                </Flex>
                {formData.email && (
                  <Muted className="text-xs mt-1">{formData.email}</Muted>
                )}
              </Stack>
            </Flex>
          </CardContent>
        </Card>
      )}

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

          {/* General Information Card */}
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Title>Informations generales</Title>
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
                      onChange={(val) => handleChange('gender', val)}
                      options={GENDER_OPTIONS}
                    />
                  </FormField>
                  <FormField label="Date de naissance">
                    <DateInput
                      value={formData.birthDate}
                      onChange={(e) => handleChange('birthDate', e.target.value)}
                    />
                  </FormField>
                  <FormField label="Ville de naissance">
                    <ChipInput
                      dataType="city"
                      value={formData.birthCity}
                      onChange={(value) => handleChange('birthCity', value)}
                      placeholder="Rechercher ou créer..."
                      singleValue={true}
                      allowCreate={true}
                    />
                  </FormField>
                  <FormField label="Nationalite">
                    <ChipInput
                      dataType="nationality"
                      value={formData.nationality}
                      onChange={(value) => handleChange('nationality', value)}
                      placeholder="Rechercher ou créer..."
                      singleValue={true}
                      allowCreate={true}
                    />
                  </FormField>
                  <FormField label="Pays">
                    <ChipInput
                      dataType="country"
                      value={formData.country}
                      onChange={(value) => handleChange('country', value)}
                      placeholder="Rechercher ou créer..."
                      singleValue={true}
                      allowCreate={true}
                    />
                  </FormField>
                  <FormField label="Promotion" required>
                    <SearchableSelect
                      required
                      value={formData.promotionId}
                      onChange={(val) => handleChange('promotionId', val)}
                      options={promotions.map(p => ({ value: p._id || p.id, label: p.name }))}
                      placeholder="Selectionner une promotion"
                    />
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
            </CardContent>
          </Card>

          {/* Academic Performance Card — read-only display when editing */}
          {isEditMode && (formData.gpa > 0 || formData.credits > 0 || formData.attendanceRate > 0) && (
            <Card>
              <CardContent>
                <Stack gap={4}>
                  <Title>Performance academique</Title>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {/* GPA */}
                    <div className="text-center p-4 rounded-xl bg-[var(--bg-elevated)]">
                      <Muted className="text-xs uppercase tracking-wide">GPA</Muted>
                      <div className={`text-2xl font-display font-bold mt-1 ${gpaColor}`}>
                        {formData.gpa.toFixed(2)}
                      </div>
                      <Muted className="text-xs">/ 20.00</Muted>
                    </div>
                    {/* Attendance */}
                    <div className="text-center p-4 rounded-xl bg-[var(--bg-elevated)]">
                      <Muted className="text-xs uppercase tracking-wide">Présence</Muted>
                      <div className={`text-2xl font-display font-bold mt-1 ${
                        formData.attendanceRate >= 80 ? 'text-emerald-600' : formData.attendanceRate >= 60 ? 'text-amber-600' : 'text-red-500'
                      }`}>
                        {formData.attendanceRate}%
                      </div>
                      <ProgressBar value={formData.attendanceRate} max={100} className="mt-2" />
                    </div>
                    {/* Credits */}
                    <div className="text-center p-4 rounded-xl bg-[var(--bg-elevated)]">
                      <Muted className="text-xs uppercase tracking-wide">Credits</Muted>
                      <div className="text-2xl font-display font-bold mt-1 text-[var(--text-primary)]">
                        {formData.credits}
                      </div>
                      <Muted className="text-xs">/ {formData.totalCredits} ({creditsPercent}%)</Muted>
                      <ProgressBar value={formData.credits} max={formData.totalCredits} className="mt-2" />
                    </div>
                  </div>
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Enrollment & Status Card */}
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Title>Inscription et statut</Title>
                <ContentGrid columns={2}>
                  <FormField label="Statut academique">
                    <Select
                      value={formData.status}
                      onChange={(val) => {
                        handleChange('status', val);
                        setStatusReason('');
                      }}
                      options={STATUS_OPTIONS.map(opt => ({ value: opt.value, label: opt.label }))}
                    />
                    {formData.status && (
                      <Muted className="text-xs mt-1">
                        {STATUS_OPTIONS.find(o => o.value === formData.status)?.description}
                      </Muted>
                    )}
                  </FormField>
                  <FormField label="Statut paiement">
                    <Select
                      value={formData.tuitionStatus}
                      onChange={(val) => handleChange('tuitionStatus', val)}
                      options={TUITION_STATUS_OPTIONS}
                    />
                  </FormField>
                </ContentGrid>

                {/* Status change reason */}
                {statusChanged && (
                  <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
                    <Flex gap={2} className="mb-3">
                      <AlertTriangle size={18} className="text-amber-500" />
                      <Strong className="text-amber-700">
                        Changement de statut: {STATUS_OPTIONS.find(o => o.value === originalStatus)?.label} → {STATUS_OPTIONS.find(o => o.value === formData.status)?.label}
                      </Strong>
                    </Flex>

                    {formData.status !== 'active' && formData.status !== 'graduated' && (
                      <FormField label="Raison du changement" required>
                        <ChipInput
                          value={statusReason}
                          onChange={setStatusReason}
                          suggestions={STATUS_REASONS[formData.status] || []}
                          placeholder="Rechercher ou créer une raison..."
                          singleValue={true}
                          allowCreate={true}
                        />
                      </FormField>
                    )}
                  </div>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Academic Progress Card — editable fields */}
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Title>Progression academique</Title>
                <ContentGrid columns={2}>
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
            </CardContent>
          </Card>

          {/* Scholarship Card */}
          <Card>
            <CardContent>
              <Stack gap={4}>
                <Title>Bourse</Title>
                <ContentGrid columns={2}>
                  <FormField label="Boursier">
                    <Select
                      value={formData.scholarship?.hasScholarship ? 'yes' : 'no'}
                      onChange={(val) => setFormData(prev => ({
                        ...prev,
                        scholarship: { ...prev.scholarship, hasScholarship: val === 'yes' }
                      }))}
                      options={SCHOLARSHIP_OPTIONS}
                    />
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
                        placeholder="Rechercher ou créer..."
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
            </CardContent>
          </Card>

          {/* Campus Profile Card — shown in edit mode */}
          {isEditMode && (
            <Card>
              <CardContent>
                <Stack gap={3}>
                  <Title>Profil campus</Title>
                  <Flex justify="between" className="items-center">
                    <Button
                      type="button"
                      variant="secondary"
                      icon={ExternalLink}
                      onClick={() => navigate(`/students/${id}`)}
                    >
                      Voir le profil public
                    </Button>
                    {student?.updatedAt && (
                      <Flex gap={1.5} className="items-center">
                        <Clock size={13} className="text-[var(--text-muted)]" />
                        <Muted className="text-xs">
                          Derniere modification : {new Date(student.updatedAt).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Muted>
                      </Flex>
                    )}
                  </Flex>
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <Flex justify="end" gap={3}>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleCancel}
              disabled={saving}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary-solid"
              size="lg"
              disabled={saving}
            >
              {saving ? 'Enregistrement...' : isEditMode ? 'Enregistrer' : 'Créer'}
            </Button>
          </Flex>
        </Stack>
      </form>
    </Page>
  );
}
