import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Target,
  TrendingUp,
  Megaphone,
  Plus,
  X,
  Briefcase,
  Users,
  Camera,
  Globe,
  CalendarDays,
  Handshake,
} from 'lucide-react';
import { useAppStore } from '../../../store/appStore';
import { useAdmissionsStore } from '../../../store/admissionsStore';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  DateInput,
  SearchableSelect,
  Select,
  Stack,
  Flex,
  Grid,
  Card,
  Button,
  IconButton,
  EmptyState,
  Strong,
  Text,
  Label,
  Toast,
  useToast,
} from '../../../components/ui';

const CHANNELS = [
  { id: 'linkedin', label: 'LinkedIn', icon: Briefcase },
  { id: 'facebook', label: 'Facebook', icon: Users },
  { id: 'instagram', label: 'Instagram', icon: Camera },
  { id: 'website', label: 'Site web', icon: Globe },
  { id: 'events', label: 'Evenements', icon: CalendarDays },
  { id: 'referral', label: 'Parrainage', icon: Handshake },
  { id: 'whatsapp', label: 'WhatsApp', icon: Megaphone },
  { id: 'email', label: 'Email', icon: Megaphone },
];

const DEFAULT_GOALS = [
  { id: 1, name: 'Total de candidats', type: 'number', target: 100, metric: 'totalCandidates' },
  { id: 2, name: '% Femmes', type: 'percentage', target: 30, metric: 'femalePercentage' },
  { id: 3, name: '% Moins de 25 ans', type: 'percentage', target: 70, metric: 'under25Percentage' },
  { id: 4, name: 'Candidats acceptes', type: 'number', target: 30, metric: 'acceptedCandidates' },
];

export default function CampaignForm() {
  const navigate = useNavigate();
  const { promotions } = useAppStore();
  const { admissionProcesses } = useAdmissionsStore();
  const { addCampaign } = useApiStore();
  const { toastProps, showToast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    promotionId: '',
    processTemplateId: '',
    startDate: '',
    endDate: '',
    goals: [...DEFAULT_GOALS],
    channels: [],
    budget: 0,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addCampaign({
        ...formData,
        status: 'active',
      });
      showToast('Campagne creee avec succes', 'success');
      navigate('/campaigns');
    } catch (error) {
      showToast('Erreur lors de la creation de la campagne', 'error');
      setSubmitting(false);
    }
  };

  const toggleChannel = (channelId) => {
    setFormData(prev => ({
      ...prev,
      channels: prev.channels.includes(channelId)
        ? prev.channels.filter(c => c !== channelId)
        : [...prev.channels, channelId],
    }));
  };

  const addGoal = () => {
    setFormData(prev => ({
      ...prev,
      goals: [...prev.goals, {
        id: Date.now(),
        name: '',
        type: 'number',
        target: 0,
        metric: 'custom',
      }],
    }));
  };

  const removeGoal = (goalId) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.filter(g => g.id !== goalId),
    }));
  };

  const updateGoal = (goalId, field, value) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.map(g =>
        g.id === goalId ? { ...g, [field]: value } : g
      ),
    }));
  };

  const promotionOptions = promotions.map(promo => ({
    value: promo.id || promo._id,
    label: `${promo.name} - ${promo.program} (${promo.year})`,
  }));

  const processOptions = [
    { value: '', label: 'Par defaut' },
    ...admissionProcesses.map(process => ({
      value: process.id || process._id,
      label: process.name,
    })),
  ];

  const sections = [
    {
      title: 'Informations generales',
      icon: Target,
      content: (
        <>
          <FormField label="Nom de la campagne" required>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Rentree Septembre 2025"
              required
            />
          </FormField>

          <FormRow>
            <FormField label="Promotion cible" required>
              <SearchableSelect
                value={formData.promotionId}
                onChange={(val) => setFormData({ ...formData, promotionId: val })}
                options={promotionOptions}
                placeholder="Rechercher une promotion..."
              />
            </FormField>
            <FormField label="Template de processus">
              <SearchableSelect
                value={formData.processTemplateId}
                onChange={(val) => setFormData({ ...formData, processTemplateId: val })}
                options={processOptions}
                placeholder="Par defaut"
              />
            </FormField>
          </FormRow>

          <FormRow>
            <FormField label="Date de debut">
              <DateInput
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </FormField>
            <FormField label="Date de fin">
              <DateInput
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </FormField>
          </FormRow>

          <FormField label="Budget (FCFA)">
            <Input
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Objectifs',
      icon: TrendingUp,
      content: (
        <Stack gap={3}>
          <Flex justify="end">
            <Button
              type="button"
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={addGoal}
            >
              Ajouter un objectif
            </Button>
          </Flex>

          {formData.goals.map((goal) => (
            <Card key={goal.id} className="p-3 bg-gray-50">
              <Flex gap={3} align="start">
                <Grid columns={3} gap={3} className="flex-1">
                  <FormField label="Nom de l'objectif">
                    <Input
                      type="text"
                      value={goal.name}
                      onChange={(e) => updateGoal(goal.id, 'name', e.target.value)}
                      placeholder="Ex: Total candidats"
                    />
                  </FormField>
                  <FormField label="Type">
                    <Select
                      value={goal.type}
                      onChange={(val) => updateGoal(goal.id, 'type', val)}
                      options={[
                        { value: 'number', label: 'Nombre' },
                        { value: 'percentage', label: 'Pourcentage' },
                      ]}
                    />
                  </FormField>
                  <FormField label={`Cible ${goal.type === 'percentage' ? '(%)' : ''}`}>
                    <Input
                      type="number"
                      value={goal.target}
                      onChange={(e) => updateGoal(goal.id, 'target', parseInt(e.target.value) || 0)}
                    />
                  </FormField>
                </Grid>
                <IconButton
                  icon={X}
                  variant="danger-ghost"
                  size="sm"
                  onClick={() => removeGoal(goal.id)}
                  title="Supprimer cet objectif"
                  className="mt-6"
                />
              </Flex>
            </Card>
          ))}

          {formData.goals.length === 0 && (
            <EmptyState
              icon={Target}
              title="Aucun objectif defini"
              action={
                <Button type="button" variant="ghost" onClick={addGoal}>
                  Ajouter votre premier objectif
                </Button>
              }
            />
          )}
        </Stack>
      ),
    },
    {
      title: 'Canaux de communication',
      icon: Megaphone,
      content: (
        <Grid columns={3} gap={3}>
          {CHANNELS.map(channel => {
            const ChannelIcon = channel.icon;
            const isSelected = formData.channels.includes(channel.id);
            return (
              <Card
                key={channel.id}
                hover
                onClick={() => toggleChannel(channel.id)}
                className={`p-3 cursor-pointer text-center ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : ''
                }`}
              >
                <Text variant="stat" className="mb-1">
                  <ChannelIcon size={20} strokeWidth={1.75} />
                </Text>
                <Strong>{channel.label}</Strong>
              </Card>
            );
          })}
        </Grid>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title="Nouvelle campagne d'admission"
        subtitle="Definissez les objectifs et canaux de communication"
        icon={Megaphone}
        backPath="/campaigns"
        onSubmit={handleSubmit}
        submitLabel="Creer la campagne"
        submitIcon={Megaphone}
        submitVariant="primary-solid"
        submitting={submitting}
        submitDisabled={!formData.name || !formData.promotionId}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
