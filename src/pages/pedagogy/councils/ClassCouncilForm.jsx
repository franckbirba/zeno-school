import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiService from '../../../services/apiService';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  DateInput,
  TimeInput,
  Select,
  SearchableSelect,
  Toast,
  useToast,
  LoadingState,
  Inline,
  Stack,
  Muted,
} from '../../../components/ui';
import { Users, Calendar, Plus, Trash2, UserCheck, BookOpen } from 'lucide-react';

const SEMESTER_OPTIONS = [
  { value: 1, label: 'Semestre 1' },
  { value: 2, label: 'Semestre 2' },
];

// Dynamic list where each row has a SearchableSelect + remove button
function MemberSelectList({ items, onChange, options, addLabel, emptyLabel, placeholder }) {
  const selectedIds = items.map(i => i.id).filter(Boolean);

  const handleAdd = () => onChange([...items, { id: '', name: '' }]);

  const handleSelect = (idx, val) => {
    const opt = options.find(o => o.value === val);
    const next = [...items];
    next[idx] = { id: val, name: opt?.label || val };
    onChange(next);
  };

  const handleRemove = (idx) => onChange(items.filter((_, i) => i !== idx));

  // Each row's options: all options minus others already selected
  const availableFor = (idx) =>
    options.filter(o => o.value === items[idx]?.id || !selectedIds.includes(o.value));

  return (
    <Stack gap={2}>
      {items.length === 0 && (
        <Muted className="text-sm italic">{emptyLabel}</Muted>
      )}
      {items.map((item, idx) => (
        <Inline key={idx} gap={2} align="center">
          <div className="flex-1">
            <SearchableSelect
              value={item.id}
              onChange={(val) => handleSelect(idx, val)}
              options={availableFor(idx)}
              placeholder={placeholder}
            />
          </div>
          <button
            type="button"
            onClick={() => handleRemove(idx)}
            className="flex-shrink-0 p-2 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </Inline>
      ))}
      <button
        type="button"
        onClick={handleAdd}
        className="flex items-center gap-1.5 text-sm text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] font-medium w-fit mt-1"
      >
        <Plus size={14} />
        {addLabel}
      </button>
    </Stack>
  );
}

// Criteria list remains free text (no DB backing for criteria)
function CriteriaList({ items, onChange }) {
  const handleAdd = () => onChange([...items, { label: '', value: '' }]);
  const handleRemove = (idx) => onChange(items.filter((_, i) => i !== idx));
  const handleChange = (idx, patch) => {
    const next = [...items];
    next[idx] = { ...items[idx], ...patch };
    onChange(next);
  };

  return (
    <Stack gap={2}>
      {items.length > 0 && (
        <div className="grid gap-2" style={{ gridTemplateColumns: '1fr 160px 36px' }}>
          <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide px-1">Critère</span>
          <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wide px-1">Seuil</span>
          <span />
        </div>
      )}
      {items.length === 0 && (
        <Muted className="text-sm italic">Aucun critère défini</Muted>
      )}
      {items.map((item, idx) => (
        <div key={idx} className="grid gap-2 items-center" style={{ gridTemplateColumns: '1fr 160px 36px' }}>
          <Input
            type="text"
            value={item.label}
            onChange={(e) => handleChange(idx, { label: e.target.value })}
            placeholder="Ex: Crédits requis sur l'année"
          />
          <Input
            type="text"
            value={item.value}
            onChange={(e) => handleChange(idx, { value: e.target.value })}
            placeholder="Ex: 60 ECTS"
          />
          <button
            type="button"
            onClick={() => handleRemove(idx)}
            className="flex items-center justify-center w-9 h-9 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={handleAdd}
        className="flex items-center gap-1.5 text-sm text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] font-medium w-fit mt-1"
      >
        <Plus size={14} />
        Ajouter un critère
      </button>
    </Stack>
  );
}

export default function ClassCouncilForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { toastProps, showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Reference data
  const [promotions, setPromotions] = useState([]);
  const [staffOptions, setStaffOptions] = useState([]);   // Pedagogical team → président
  const [teacherOptions, setTeacherOptions] = useState([]); // Teachers → enseignants
  const [studentOptions, setStudentOptions] = useState([]); // Students of selected promo → délégués
  const [roomOptions, setRoomOptions] = useState([]);       // Rooms → location

  const [formData, setFormData] = useState({
    academicYear: '2024-2025',
    semester: 1,
    promotionId: '',
    scheduledDate: '',
    startTime: '09:00',
    endTime: '12:00',
    roomId: '',
    location: '',
    presidentId: '',
    presidentName: '',
  });

  // Commission — { id, name }
  const [teachers, setTeachers] = useState([]);
  const [studentDelegates, setStudentDelegates] = useState([]);

  // Validation criteria
  const [criteria, setCriteria] = useState([]);

  // Load reference data on mount
  useEffect(() => {
    Promise.all([
      fetchPromotions(),
      fetchStaff(),
      fetchTeachers(),
      fetchRooms(),
    ]).then(() => {
      if (isEdit) {
        fetchCouncil();
      } else {
        setLoading(false);
      }
    });
  }, []);

  const fetchPromotions = async () => {
    try {
      const data = await apiService.getPromotions();
      setPromotions(Array.isArray(data) ? data : data?.data || data?.promotions || []);
    } catch (e) {
      console.error('fetchPromotions:', e);
    }
  };

  const fetchStaff = async () => {
    try {
      const data = await apiService.getPedagogicalTeam();
      const list = Array.isArray(data) ? data : data?.data || data?.members || [];
      setStaffOptions(list.map(m => ({
        value: m._id,
        label: m.name || `${m.firstName || ''} ${m.lastName || ''}`.trim(),
        sublabel: m.role || m.title || '',
      })));
    } catch (e) {
      console.error('fetchStaff:', e);
    }
  };

  const fetchTeachers = async () => {
    try {
      const data = await apiService.getTeachers();
      const list = Array.isArray(data) ? data : data?.data || data?.teachers || [];
      setTeacherOptions(list.map(t => ({
        value: t._id,
        label: t.name || `${t.firstName || ''} ${t.lastName || ''}`.trim(),
        sublabel: t.specialty || t.subject || '',
      })));
    } catch (e) {
      console.error('fetchTeachers:', e);
    }
  };

  const fetchRooms = async () => {
    try {
      const data = await apiService.getRooms();
      const list = Array.isArray(data) ? data : data?.data || data?.rooms || [];
      setRoomOptions(list.map(r => ({
        value: r._id,
        label: [r.buildingId?.name, r.name].filter(Boolean).join(' — '),
        sublabel: [r.code, r.capacity ? `${r.capacity} places` : ''].filter(Boolean).join(' · '),
      })));
    } catch (e) {
      console.error('fetchRooms:', e);
      // Non-blocking: room picker falls back to text input gracefully
    }
  };

  const fetchStudentsForPromotion = async (promotionId) => {
    if (!promotionId) { setStudentOptions([]); return; }
    try {
      const data = await apiService.getStudents({ promotionId, limit: 500 });
      const list = Array.isArray(data) ? data : data?.data || data?.students || [];
      setStudentOptions(list.map(s => ({
        value: s._id,
        label: [s.firstName, s.lastName].filter(Boolean).join(' ') || s.name || s.matricule || s._id,
      })));
    } catch (e) {
      console.error('fetchStudentsForPromotion:', e);
      showToast('Impossible de charger les étudiants de cette promotion', 'error');
    }
  };

  const fetchCouncil = async () => {
    try {
      const council = await apiService.getClassCouncil(id);
      const attendees = council.attendees || [];
      const presidentAttendee = attendees.find(a => a.role === 'president') || council.president;

      const loadedPromotionId = council.promotionId ? String(council.promotionId) : '';
      setFormData({
        academicYear: council.academicYear || '2024-2025',
        semester: council.semester || 1,
        promotionId: loadedPromotionId,
        scheduledDate: council.scheduledDate ? council.scheduledDate.split('T')[0] : '',
        startTime: council.startTime || '09:00',
        endTime: council.endTime || '12:00',
        roomId: council.roomId ? String(council.roomId) : '',
        location: council.location || '',
        presidentId: presidentAttendee?._id || presidentAttendee?.staffId || '',
        presidentName: presidentAttendee?.name || (typeof presidentAttendee === 'string' ? presidentAttendee : ''),
      });
      // Explicitly load students for this promotion
      if (loadedPromotionId) fetchStudentsForPromotion(loadedPromotionId);

      setTeachers(attendees.filter(a => a.role === 'teacher').map(t => ({
        id: t.staffId || t._id || '',
        name: t.name || '',
      })));
      setStudentDelegates(attendees.filter(a => a.role === 'student_delegate').map(d => ({
        id: d.studentId || d._id || '',
        name: d.name || '',
      })));
      setCriteria(council.validationCriteria || []);
    } catch (e) {
      console.error('fetchCouncil:', e);
      showToast('Erreur lors du chargement du conseil', 'error');
    } finally {
      setLoading(false);
    }
  };

  const promotionOptions = promotions.map(p => ({
    value: p._id,
    label: `${p.name} — ${p.program}`,
    sublabel: `${p.studentCount || '?'} étudiants`,
  }));

  const selectedPromo = promotions.find(p => p._id === formData.promotionId);

  const handlePresidentSelect = (val) => {
    const opt = staffOptions.find(o => o.value === val);
    setFormData(prev => ({ ...prev, presidentId: val, presidentName: opt?.label || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.promotionId) {
      showToast('Veuillez sélectionner une promotion', 'warning');
      return;
    }
    if (!formData.scheduledDate) {
      showToast('La date est requise', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      // Build attendees from DB-backed selections
      const attendees = [];
      if (formData.presidentName) {
        attendees.push({
          staffId: formData.presidentId || undefined,
          name: formData.presidentName,
          role: 'president',
          present: false,
        });
      }
      teachers.filter(t => t.name).forEach(t => {
        attendees.push({ staffId: t.id || undefined, name: t.name, role: 'teacher', present: false });
      });
      studentDelegates.filter(d => d.name).forEach(d => {
        attendees.push({ studentId: d.id || undefined, name: d.name, role: 'student_delegate', present: false });
      });

      const payload = {
        academicYear: formData.academicYear,
        semester: formData.semester,
        promotionId: formData.promotionId,
        promotionName: selectedPromo?.name,
        program: selectedPromo?.program,
        scheduledDate: formData.scheduledDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        roomId: formData.roomId || undefined,
        location: formData.location,
        president: { staffId: formData.presidentId || undefined, name: formData.presidentName },
        attendees,
        validationCriteria: criteria.filter(c => c.label),
      };

      if (isEdit) {
        await apiService.updateClassCouncil(id, payload);
        navigate(`/class-councils/${id}`);
      } else {
        // Auto-populate studentIds from the selected promotion
        const studentsRaw = await apiService.getStudents({ promotionId: formData.promotionId });
        const allStudents = Array.isArray(studentsRaw) ? studentsRaw : studentsRaw?.data || studentsRaw?.students || [];
        payload.studentIds = allStudents.map(s => s._id);

        await apiService.createClassCouncil(payload);
        navigate('/class-councils');
      }
    } catch (error) {
      console.error('Error saving council:', error);
      showToast(`Erreur lors de la ${isEdit ? 'modification' : 'création'} du conseil`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement des données..." />
      </Page>
    );
  }

  return (
    <Page>
      <FormPage
        title={isEdit ? 'Modifier le Conseil de Classe' : 'Planifier un Conseil de Classe'}
        subtitle={isEdit ? 'Mettre à jour les informations du conseil' : 'Créer une nouvelle session de conseil de classe'}
        icon={Users}
        backPath={isEdit ? `/class-councils/${id}` : '/class-councils'}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel={isEdit ? 'Enregistrer les modifications' : 'Créer le conseil'}
        submitDisabled={!formData.promotionId || !formData.scheduledDate}
        sections={[
          {
            title: 'Contexte académique',
            icon: Users,
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Année académique" required>
                    <Input
                      type="text"
                      value={formData.academicYear}
                      onChange={(e) => setFormData(prev => ({ ...prev, academicYear: e.target.value }))}
                      required
                    />
                  </FormField>
                  <FormField label="Semestre" required>
                    <Select
                      value={formData.semester}
                      onChange={(val) => setFormData(prev => ({ ...prev, semester: val }))}
                      options={SEMESTER_OPTIONS}
                      fullWidth
                    />
                  </FormField>
                </FormRow>
                <FormField label="Promotion" required>
                  <SearchableSelect
                    value={formData.promotionId}
                    onChange={(val) => {
                      setFormData(prev => ({ ...prev, promotionId: val }));
                      setStudentDelegates([]); // reset delegates when promotion changes
                      fetchStudentsForPromotion(val);
                    }}
                    options={promotionOptions}
                    placeholder="Sélectionner une promotion"
                  />
                </FormField>
              </>
            ),
          },
          {
            title: 'Date et horaires',
            icon: Calendar,
            content: (
              <FormRow cols={2}>
                <FormField label="Date" required>
                  <DateInput
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
                    required
                  />
                </FormField>
                <FormField label="Heure de début">
                  <TimeInput
                    value={formData.startTime}
                    onChange={(val) => setFormData(prev => ({ ...prev, startTime: val }))}
                  />
                </FormField>
                <FormField label="Heure de fin">
                  <TimeInput
                    value={formData.endTime}
                    onChange={(val) => setFormData(prev => ({ ...prev, endTime: val }))}
                  />
                </FormField>
                <FormField label="Salle">
                  {roomOptions.length > 0 ? (
                    <SearchableSelect
                      value={formData.roomId}
                      onChange={(val) => {
                        const opt = roomOptions.find(r => r.value === val);
                        setFormData(prev => ({ ...prev, roomId: val, location: opt?.label || '' }));
                      }}
                      options={roomOptions}
                      placeholder="Sélectionner une salle..."
                    />
                  ) : (
                    <Input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Ex: Salle de réunion A..."
                    />
                  )}
                </FormField>
              </FormRow>
            ),
          },
          {
            title: 'Composition du conseil',
            icon: UserCheck,
            content: (
              <Stack gap={6}>
                <FormField
                  label="Président de séance"
                  hint="Membre du personnel pédagogique qui préside la séance"
                >
                  <SearchableSelect
                    value={formData.presidentId}
                    onChange={handlePresidentSelect}
                    options={staffOptions}
                    placeholder="Sélectionner un membre du personnel..."
                  />
                </FormField>

                <FormField
                  label="Personnel enseignant"
                  hint="Enseignants ayant encadré la promotion ce semestre"
                >
                  <MemberSelectList
                    items={teachers}
                    onChange={setTeachers}
                    options={teacherOptions}
                    addLabel="Ajouter un enseignant"
                    emptyLabel="Aucun enseignant ajouté"
                    placeholder="Sélectionner un enseignant..."
                  />
                </FormField>

                <FormField
                  label="Délégués étudiants présents"
                  hint={formData.promotionId
                    ? studentOptions.length > 0
                      ? `${studentOptions.length} étudiants disponibles dans cette promotion`
                      : 'Chargement des étudiants…'
                    : 'Sélectionnez d\'abord une promotion'}
                >
                  <MemberSelectList
                    items={studentDelegates}
                    onChange={setStudentDelegates}
                    options={studentOptions}
                    addLabel="Ajouter un délégué"
                    emptyLabel="Aucun délégué ajouté"
                    placeholder={
                      !formData.promotionId
                        ? '⚠ Sélectionnez d\'abord une promotion'
                        : studentOptions.length === 0
                          ? 'Chargement…'
                          : 'Sélectionner un étudiant...'
                    }
                  />
                </FormField>
              </Stack>
            ),
          },
          {
            title: 'Critères de validation',
            icon: BookOpen,
            content: (
              <Stack gap={3}>
                <Muted className="text-sm">
                  Définissez les seuils de validation qui seront rappelés dans le PV.
                </Muted>
                <CriteriaList items={criteria} onChange={setCriteria} />
              </Stack>
            ),
          },
        ]}
      />
      <Toast {...toastProps} />
    </Page>
  );
}
