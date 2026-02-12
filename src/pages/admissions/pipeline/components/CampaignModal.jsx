import { useState } from 'react';
import { useAppStore } from '../../../../store/appStore';
import { useAdmissionsStore } from '../../../../store/admissionsStore';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Button,
  IconButton,
  Avatar,
  EmptyState,
  ActionBar,
  Text,
  Small,
  Strong,
  Label,
  Card,
  Input,
  Select,
  DateInput,
} from '../../../../components/ui';
import {
  Plus,
  X,
  Target,
  TrendingUp,
  Megaphone,
  Briefcase,
  Users,
  Camera,
  Globe,
  CalendarDays,
  Handshake,
} from 'lucide-react';

function CampaignModal({ onClose, onSave }) {
  const { promotions } = useAppStore();
  const { admissionProcesses } = useAdmissionsStore();
  const [formData, setFormData] = useState({
    name: '',
    promotionId: '',
    processTemplateId: '',
    startDate: '',
    endDate: '',
    goals: [
      { id: 1, name: 'Total de candidats', type: 'number', target: 100, metric: 'totalCandidates' },
      { id: 2, name: '% Femmes', type: 'percentage', target: 30, metric: 'femalePercentage' },
      { id: 3, name: '% Moins de 25 ans', type: 'percentage', target: 70, metric: 'under25Percentage' },
      { id: 4, name: 'Candidats acceptés', type: 'number', target: 30, metric: 'acceptedCandidates' },
    ],
    channels: [],
    budget: 0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      status: 'active',
    });
  };

  const toggleChannel = (channel) => {
    setFormData(prev => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter(c => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  const addGoal = () => {
    const newGoal = {
      id: Date.now(),
      name: '',
      type: 'number',
      target: 0,
      metric: 'custom',
    };
    setFormData(prev => ({
      ...prev,
      goals: [...prev.goals, newGoal]
    }));
  };

  const removeGoal = (goalId) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.filter(g => g.id !== goalId)
    }));
  };

  const updateGoal = (goalId, field, value) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.map(g =>
        g.id === goalId ? { ...g, [field]: value } : g
      )
    }));
  };

  const channels = [
    { id: 'linkedin', label: 'LinkedIn', icon: Briefcase },
    { id: 'facebook', label: 'Facebook', icon: Users },
    { id: 'instagram', label: 'Instagram', icon: Camera },
    { id: 'website', label: 'Site web', icon: Globe },
    { id: 'events', label: 'Événements', icon: CalendarDays },
    { id: 'referral', label: 'Parrainage', icon: Handshake },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Megaphone} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>Nouvelle campagne d'admission</span>
            <Small muted>Definissez les objectifs et canaux de communication</Small>
          </Stack>
        </Flex>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Informations générales */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Target className="w-5 h-5" />
              <Strong>Informations generales</Strong>
            </Inline>

            <Input
              label="Nom de la campagne *"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Rentree Septembre 2025"
            />

            <Grid columns={2} gap={4}>
              <Select
                label="Promotion cible *"
                value={formData.promotionId}
                onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
                placeholder="Selectionner une promotion"
                options={promotions.map(promo => ({
                  value: promo.id,
                  label: `${promo.name} - ${promo.program} (${promo.year})`
                }))}
              />

              <Select
                label="Template de processus"
                value={formData.processTemplateId}
                onChange={(e) => setFormData({...formData, processTemplateId: e.target.value})}
                placeholder="Par defaut"
                options={admissionProcesses.map(process => ({
                  value: process.id,
                  label: process.name
                }))}
              />
            </Grid>

            <Grid columns={2} gap={4}>
              <DateInput
                label="Date de debut"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              />
              <DateInput
                label="Date de fin"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
            </Grid>

            <Input
              label="Budget (FCFA)"
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData({...formData, budget: parseInt(e.target.value) || 0})}
              placeholder="0"
            />
          </Stack>

          {/* Objectifs */}
          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <TrendingUp className="w-5 h-5" />
                <Strong>Objectifs de la campagne</Strong>
              </Inline>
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

            <Stack gap={3}>
              {formData.goals.map((goal, index) => (
                <Card key={goal.id} className="p-3 bg-gray-50">
                  <Flex gap={3} align="start">
                    <Grid columns={3} gap={3} className="flex-1">
                      <Input
                        label="Nom de l'objectif"
                        type="text"
                        value={goal.name}
                        onChange={(e) => updateGoal(goal.id, 'name', e.target.value)}
                        placeholder="Ex: Total candidats"
                      />
                      <Select
                        label="Type"
                        value={goal.type}
                        onChange={(e) => updateGoal(goal.id, 'type', e.target.value)}
                        options={[
                          { value: 'number', label: 'Nombre' },
                          { value: 'percentage', label: 'Pourcentage' }
                        ]}
                      />
                      <Input
                        label={`Cible ${goal.type === 'percentage' ? '(%)' : ''}`}
                        type="number"
                        value={goal.target}
                        onChange={(e) => updateGoal(goal.id, 'target', parseInt(e.target.value) || 0)}
                      />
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
                  title="Aucun objectif défini"
                  action={
                    <Button type="button" variant="ghost" onClick={addGoal}>
                      Ajouter votre premier objectif
                    </Button>
                  }
                />
              )}
            </Stack>
          </Stack>

          {/* Canaux de communication */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Megaphone className="w-5 h-5" />
              <Strong>Canaux de communication</Strong>
            </Inline>

            <Grid columns={3} gap={3}>
              {channels.map(channel => (
                <Card
                  key={channel.id}
                  hover
                  onClick={() => toggleChannel(channel.id)}
                  className={`p-3 cursor-pointer text-center ${
                    formData.channels.includes(channel.id)
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : ''
                  }`}
                >
                  <Text variant="stat" className="mb-1"><channel.icon size={20} strokeWidth={1.75} /></Text>
                  <Strong>{channel.label}</Strong>
                </Card>
              ))}
            </Grid>
          </Stack>

          <ActionBar className="pt-4">
            <Button type="submit" variant="primary-solid" className="flex-1">
              Créer la campagne
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

export default CampaignModal;
