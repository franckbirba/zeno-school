import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  DateInput,
  Textarea,
  SearchableSelect,
  ChipInput,
  Toast,
  useToast,
} from '../../components/ui';

const TYPE_OPTIONS = [
  { value: 'observation', label: 'Stage d\'observation (An 1)' },
  { value: 'application', label: 'Stage d\'application (An 2)' },
  { value: 'end_of_studies', label: 'Stage de fin d\'études (An 3)' },
];

const YEAR_OPTIONS = [
  { value: 1, label: 'Année 1' },
  { value: 2, label: 'Année 2' },
  { value: 3, label: 'Année 3' },
];

export default function InternshipForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    students,
    promotions,
    partners,
    fetchStudents,
    fetchPromotions,
    fetchPartners,
    addInternship,
    updateInternship,
  } = useApiStore();

  const { toast, showToast } = useToast();

  const [form, setForm] = useState({
    studentId: '',
    promotionId: '',
    partnerId: '',
    title: '',
    description: '',
    type: 'observation',
    yearLevel: 1,
    startDate: '',
    endDate: '',
    companyName: '',
    companyAddress: '',
    companyCity: '',
    companyCountry: 'CI',
    supervisorName: '',
    supervisorEmail: '',
    supervisorPhone: '',
    supervisorTitle: '',
    remunerationAmount: '',
    remunerationFrequency: 'none',
  });

  useEffect(() => {
    if (!students.length) fetchStudents().catch(() => {});
    if (!promotions.length) fetchPromotions().catch(() => {});
    if (!partners?.length) fetchPartners?.().catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Load existing internship for edit mode
  useEffect(() => {
    if (id) {
      fetch(`/api/internships/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
        .then(r => r.json())
        .then(data => {
          if (data._id) {
            setForm({
              studentId: data.studentId?._id || data.studentId || '',
              promotionId: data.promotionId?._id || data.promotionId || '',
              partnerId: data.partnerId?._id || data.partnerId || '',
              title: data.title || '',
              description: data.description || '',
              type: data.type || 'observation',
              yearLevel: data.yearLevel || 1,
              startDate: data.startDate ? data.startDate.slice(0, 10) : '',
              endDate: data.endDate ? data.endDate.slice(0, 10) : '',
              companyName: data.company?.name || '',
              companyAddress: data.company?.address || '',
              companyCity: data.company?.city || '',
              companyCountry: data.company?.country || 'CI',
              supervisorName: data.company?.supervisorName || '',
              supervisorEmail: data.company?.supervisorEmail || '',
              supervisorPhone: data.company?.supervisorPhone || '',
              supervisorTitle: data.company?.supervisorTitle || '',
              remunerationAmount: data.remuneration?.amount || '',
              remunerationFrequency: data.remuneration?.frequency || 'none',
            });
          }
        })
        .catch(() => {});
    }
  }, [id]);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const studentOptions = students.map(s => ({
    value: s._id,
    label: `${s.firstName} ${s.lastName} (${s.matricule})`,
  }));

  const promotionOptions = promotions.map(p => ({
    value: p._id,
    label: p.name,
  }));

  const partnerOptions = (partners || []).map(p => ({
    value: p._id,
    label: p.name,
  }));

  // Auto-fill partner company info when selected
  const handlePartnerChange = (partnerId) => {
    update('partnerId', partnerId);
    const partner = (partners || []).find(p => p._id === partnerId);
    if (partner) {
      update('companyName', partner.name || '');
    }
  };

  const handleSubmit = async () => {
    const payload = {
      studentId: form.studentId,
      promotionId: form.promotionId,
      partnerId: form.partnerId || undefined,
      title: form.title,
      description: form.description,
      type: form.type,
      yearLevel: Number(form.yearLevel),
      startDate: form.startDate,
      endDate: form.endDate,
      company: {
        name: form.companyName,
        address: form.companyAddress,
        city: form.companyCity,
        country: form.companyCountry,
        supervisorName: form.supervisorName,
        supervisorEmail: form.supervisorEmail,
        supervisorPhone: form.supervisorPhone,
        supervisorTitle: form.supervisorTitle,
      },
      remuneration: {
        amount: form.remunerationAmount ? Number(form.remunerationAmount) : 0,
        frequency: form.remunerationFrequency,
        currency: 'FCFA',
      },
    };

    try {
      if (id) {
        await updateInternship(id, payload);
        showToast('Stage mis à jour', 'success');
      } else {
        await addInternship(payload);
        showToast('Stage créé', 'success');
      }
      navigate('/internships');
    } catch (err) {
      showToast(err.message || 'Erreur', 'error');
    }
  };

  const sections = [
    {
      title: 'Étudiant & Programme',
      fields: (
        <>
          <FormRow>
            <FormField label="Étudiant" required>
              <SearchableSelect
                value={form.studentId}
                onChange={(v) => update('studentId', v)}
                options={studentOptions}
                placeholder="Sélectionner un étudiant..."
              />
            </FormField>
            <FormField label="Promotion" required>
              <SearchableSelect
                value={form.promotionId}
                onChange={(v) => update('promotionId', v)}
                options={promotionOptions}
                placeholder="Sélectionner une promotion..."
              />
            </FormField>
          </FormRow>
          <FormRow>
            <FormField label="Type de stage" required>
              <SearchableSelect value={form.type} onChange={(v) => update('type', v)} options={TYPE_OPTIONS} />
            </FormField>
            <FormField label="Année" required>
              <SearchableSelect value={form.yearLevel} onChange={(v) => update('yearLevel', v)} options={YEAR_OPTIONS} />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Détails du stage',
      fields: (
        <>
          <FormField label="Intitulé du poste" required>
            <Input value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="Développeur Full-Stack" />
          </FormField>
          <FormField label="Description">
            <Textarea value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Missions, objectifs..." rows={3} />
          </FormField>
          <FormRow>
            <FormField label="Date de début" required>
              <DateInput value={form.startDate} onChange={(e) => update('startDate', e.target.value)} />
            </FormField>
            <FormField label="Date de fin" required>
              <DateInput value={form.endDate} onChange={(e) => update('endDate', e.target.value)} />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Entreprise',
      fields: (
        <>
          <FormRow>
            <FormField label="Partenaire existant">
              <SearchableSelect
                value={form.partnerId}
                onChange={handlePartnerChange}
                options={partnerOptions}
                placeholder="Sélectionner ou saisir manuellement..."
                isClearable
              />
            </FormField>
            <FormField label="Nom entreprise" required>
              <ChipInput dataType="company" singleValue value={form.companyName ? [form.companyName] : []} onChange={(v) => update('companyName', v[0] || '')} placeholder="Nom de l'entreprise" />
            </FormField>
          </FormRow>
          <FormRow>
            <FormField label="Adresse">
              <Input value={form.companyAddress} onChange={(e) => update('companyAddress', e.target.value)} />
            </FormField>
            <FormField label="Ville">
              <ChipInput dataType="city" singleValue value={form.companyCity ? [form.companyCity] : []} onChange={(v) => update('companyCity', v[0] || '')} placeholder="Ville" />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Tuteur entreprise',
      fields: (
        <>
          <FormRow>
            <FormField label="Nom du tuteur" required>
              <Input value={form.supervisorName} onChange={(e) => update('supervisorName', e.target.value)} />
            </FormField>
            <FormField label="Email du tuteur" required>
              <Input type="email" value={form.supervisorEmail} onChange={(e) => update('supervisorEmail', e.target.value)} />
            </FormField>
          </FormRow>
          <FormRow>
            <FormField label="Téléphone">
              <Input value={form.supervisorPhone} onChange={(e) => update('supervisorPhone', e.target.value)} />
            </FormField>
            <FormField label="Fonction">
              <ChipInput dataType="jobTitle" singleValue value={form.supervisorTitle ? [form.supervisorTitle] : []} onChange={(v) => update('supervisorTitle', v[0] || '')} placeholder="CTO, Lead Developer..." />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Rémunération',
      fields: (
        <FormRow>
          <FormField label="Montant (FCFA)">
            <Input type="number" value={form.remunerationAmount} onChange={(e) => update('remunerationAmount', e.target.value)} placeholder="0" />
          </FormField>
          <FormField label="Fréquence">
            <SearchableSelect
              value={form.remunerationFrequency}
              onChange={(v) => update('remunerationFrequency', v)}
              options={[
                { value: 'none', label: 'Non rémunéré' },
                { value: 'monthly', label: 'Mensuel' },
                { value: 'total', label: 'Total' },
              ]}
            />
          </FormField>
        </FormRow>
      ),
    },
  ];

  return (
    <>
      <FormPage
        icon={Briefcase}
        title={id ? 'Modifier le stage' : 'Nouveau stage'}
        backPath="/internships"
        sections={sections}
        onSubmit={handleSubmit}
        submitLabel={id ? 'Enregistrer' : 'Créer le stage'}
      />
      <Toast {...toast} />
    </>
  );
}
