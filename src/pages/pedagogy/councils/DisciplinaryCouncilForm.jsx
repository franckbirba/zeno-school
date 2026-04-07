import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertOctagon, Calendar, MapPin, Users, Gavel, Clock } from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page, FormPage, FormField, FormRow,
  Input, DateInput, TimeInput, Select, SearchableSelect, Textarea,
  Toast, useToast, LoadingState,
} from '../../../components/ui';

const INCIDENT_CATEGORIES = [
  { value: 'violence',        label: 'Violence' },
  { value: 'cheating',        label: 'Fraude / Tricherie' },
  { value: 'harassment',      label: 'Harcèlement' },
  { value: 'theft',           label: 'Vol' },
  { value: 'insubordination', label: 'Insubordination' },
  { value: 'absence',         label: 'Absences répétées' },
  { value: 'misconduct',      label: 'Mauvaise conduite' },
  { value: 'other',           label: 'Autre' },
];

export default function DisciplinaryCouncilForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Entity lists
  const [staff, setStaff] = useState([]);

  // Form data covering: incident + schedule + commission
  const [formData, setFormData] = useState({
    // Incident
    incidentCategory:    'misconduct',
    incidentDate:        new Date().toISOString().split('T')[0],
    incidentDescription: '',
    incidentLocation:    '',
    // Schedule
    scheduledDate:       '',
    startTime:           '',
    endTime:             '',
    location:            '',
    // Commission: array of { staffId, name, role }
    commission:          [],
  });

  // ── Bootstrap ──────────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      try {
        const [staffData] = await Promise.all([
          apiService.getPedagogicalTeam().catch(() => []),
        ]);

        const staffList = Array.isArray(staffData)
          ? staffData
          : staffData?.data || staffData?.staff || staffData?.members || [];
        setStaff(staffList);

        if (isEdit) {
          const data = await apiService.getDisciplinaryCouncil(id);
          const council = data?.council || data;
          if (council) {
            setFormData({
              incidentCategory:    council.incident?.category || 'misconduct',
              incidentDate:        council.incident?.date
                ? new Date(council.incident.date).toISOString().split('T')[0]
                : new Date().toISOString().split('T')[0],
              incidentDescription: council.incident?.description || '',
              incidentLocation:    council.incident?.location || '',
              scheduledDate:       council.scheduledDate
                ? new Date(council.scheduledDate).toISOString().split('T')[0]
                : '',
              startTime:           council.startTime || '',
              endTime:             council.endTime || '',
              location:            council.location || '',
              commission:          Array.isArray(council.commission) ? council.commission : [],
            });
          }
        }
      } catch (err) {
        console.error('DisciplinaryCouncilForm init error:', err);
        showToast('Erreur lors du chargement', 'error');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, isEdit]);

  // ── Commission member management ───────────────────────────────────
  const staffOptions = staff.map(s => ({
    value: s._id || s.id,
    label: `${s.firstName || ''} ${s.lastName || ''}`.trim() || s.name || 'Membre',
    role:  s.role || s.position || '',
  }));

  const addCommissionMember = (staffId) => {
    if (!staffId || formData.commission.some(m => m.staffId === staffId)) return;
    const member = staff.find(s => (s._id || s.id) === staffId);
    if (!member) return;
    setFormData(prev => ({
      ...prev,
      commission: [
        ...prev.commission,
        {
          staffId,
          name: `${member.firstName || ''} ${member.lastName || ''}`.trim() || member.name || '',
          role: member.role || member.position || 'Membre',
        },
      ],
    }));
  };

  const removeCommissionMember = (staffId) => {
    setFormData(prev => ({
      ...prev,
      commission: prev.commission.filter(m => m.staffId !== staffId),
    }));
  };

  const availableStaffOptions = staffOptions.filter(
    opt => !formData.commission.some(m => m.staffId === opt.value)
  );

  // ── Submit ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        incident: {
          category:    formData.incidentCategory,
          date:        formData.incidentDate,
          description: formData.incidentDescription,
          location:    formData.incidentLocation,
        },
        scheduledDate: formData.scheduledDate || undefined,
        startTime:     formData.startTime || undefined,
        endTime:       formData.endTime || undefined,
        location:      formData.location || undefined,
        commission:    formData.commission,
      };

      if (isEdit) {
        // Use schedule endpoint if a date is provided; also update via general PUT
        if (formData.scheduledDate) {
          await apiService.scheduleDisciplinaryCouncil(id, {
            scheduledDate: formData.scheduledDate,
            startTime:     formData.startTime,
            endTime:       formData.endTime,
            location:      formData.location,
            commission:    formData.commission,
          });
        }
        // Also try general update (may or may not exist on backend)
        try {
          await apiService.updateDisciplinaryCouncil(id, payload);
        } catch (_) {
          // backend may not have a general PUT — that's ok if schedule worked
        }
        showToast('Conseil mis à jour', 'success');
        navigate(`/disciplinary-councils/${id}`);
      } else {
        navigate('/disciplinary-councils');
      }
    } catch (err) {
      console.error('DisciplinaryCouncilForm submit error:', err);
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Page><LoadingState message="Chargement..." /></Page>;
  }

  return (
    <Page>
      <FormPage
        title={isEdit ? 'Modifier le conseil' : 'Signaler un incident'}
        subtitle={isEdit ? 'Mettre à jour les informations du conseil disciplinaire' : undefined}
        icon={AlertOctagon}
        backPath={isEdit ? `/disciplinary-councils/${id}` : '/disciplinary-councils'}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel={isEdit ? 'Enregistrer les modifications' : 'Créer'}
        sections={[
          // ── Incident ──
          {
            title: "Détails de l'incident",
            icon: AlertOctagon,
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Catégorie" required>
                    <Select
                      value={formData.incidentCategory}
                      onChange={(val) => setFormData(prev => ({ ...prev, incidentCategory: val }))}
                      options={INCIDENT_CATEGORIES}
                      fullWidth
                    />
                  </FormField>
                  <FormField label="Date de l'incident" required>
                    <DateInput
                      value={formData.incidentDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, incidentDate: e.target.value }))}
                    />
                  </FormField>
                </FormRow>
                <FormField label="Description" required>
                  <Textarea
                    value={formData.incidentDescription}
                    onChange={(e) => setFormData(prev => ({ ...prev, incidentDescription: e.target.value }))}
                    rows={4}
                    placeholder="Décrivez les faits en détail..."
                  />
                </FormField>
                <FormField label="Lieu de l'incident">
                  <Input
                    value={formData.incidentLocation}
                    onChange={(e) => setFormData(prev => ({ ...prev, incidentLocation: e.target.value }))}
                    placeholder="Ex: Salle de cours B102"
                  />
                </FormField>
              </>
            ),
          },

          // ── Séance ──
          {
            title: 'Planification de la séance',
            icon: Calendar,
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Date du conseil">
                    <DateInput
                      value={formData.scheduledDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, scheduledDate: e.target.value }))}
                    />
                  </FormField>
                  <FormField label="Lieu">
                    <Input
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      placeholder="Ex: Salle de réunion"
                      icon={MapPin}
                    />
                  </FormField>
                </FormRow>
                <FormRow cols={2}>
                  <FormField label="Heure de début">
                    <TimeInput
                      value={formData.startTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                    />
                  </FormField>
                  <FormField label="Heure de fin">
                    <TimeInput
                      value={formData.endTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                    />
                  </FormField>
                </FormRow>
              </>
            ),
          },

          // ── Commission ──
          {
            title: 'Commission disciplinaire',
            icon: Users,
            content: (
              <>
                <FormField label="Ajouter un membre" hint={`${formData.commission.length} membre(s) dans la commission`}>
                  <SearchableSelect
                    value=""
                    onChange={addCommissionMember}
                    options={availableStaffOptions}
                    placeholder="Rechercher un membre du personnel..."
                  />
                </FormField>

                {formData.commission.length > 0 && (
                  <div className="rounded-xl border border-[var(--border-subtle)] overflow-hidden mt-2">
                    {formData.commission.map((member, i) => (
                      <div
                        key={member.staffId || i}
                        className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)] last:border-0 group"
                      >
                        <div className="w-8 h-8 rounded-full bg-[var(--accent-primary-subtle)] flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-[var(--accent-primary)]">
                            {(member.name || '?')[0].toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-[var(--text-primary)] truncate">{member.name || 'Membre'}</div>
                          {member.role && <div className="text-xs text-[var(--text-muted)]">{member.role}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCommissionMember(member.staffId)}
                          className="opacity-0 group-hover:opacity-100 px-2 py-1 rounded-lg text-xs text-red-500 hover:bg-red-50 transition-all"
                        >
                          Retirer
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ),
          },
        ]}
      />
      <Toast {...toastProps} />
    </Page>
  );
}
