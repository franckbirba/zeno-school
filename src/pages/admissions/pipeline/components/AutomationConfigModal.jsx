import { useState } from 'react';
import { ACTION_TYPES, CONTEXT_VARIABLES } from '../../../../services/automations';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Button,
  Avatar,
  ActionBar,
  Text,
  Small,
  Strong,
  Label,
  Caption,
  Card,
} from '../../../../components/ui';
import {
  Zap,
} from 'lucide-react';

// Modal pour configurer une automatisation
function AutomationConfigModal({ onClose, onSave }) {
  const [selectedActionType, setSelectedActionType] = useState('');
  const [delay, setDelay] = useState(0);
  const [config, setConfig] = useState({});

  const actionType = selectedActionType ? ACTION_TYPES[selectedActionType] : null;

  const handleSave = () => {
    if (!selectedActionType) return;

    const automation = {
      id: `auto_${Date.now()}`,
      type: selectedActionType,
      delay: parseInt(delay) || 0,
      config: config,
      enabled: true,
    };

    onSave(automation);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      className="z-[60]"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Zap} className="bg-amber-100 text-amber-600" />
          <Stack gap={0}>
            <span>Nouvelle automatisation</span>
            <Small muted>Configurer une action automatique</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={5}>
        {/* Type d'action */}
        <Stack gap={2}>
          <Label>Type d'action *</Label>
          <Grid columns={2} gap={2}>
            {Object.values(ACTION_TYPES).map((action) => (
              <Card
                key={action.id}
                hover
                onClick={() => {
                  setSelectedActionType(action.id);
                  setConfig({});
                }}
                className={`p-3 cursor-pointer ${
                  selectedActionType === action.id
                    ? 'border-amber-500 bg-amber-50'
                    : ''
                }`}
              >
                <Flex gap={2} align="center">
                  <span className="text-xl">{action.icon}</span>
                  <Stack gap={0} className="flex-1 min-w-0">
                    <Strong className="truncate">{action.label}</Strong>
                    <Small muted className="truncate">{action.description}</Small>
                  </Stack>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Stack>

          {/* Configuration spécifique */}
          {actionType && (
            <>
              <Stack gap={3} className="pt-4 border-t border-gray-200">
                <Strong>Configuration</Strong>
                <Stack gap={3}>
                  {/* Recipients (pour email, WhatsApp, SMS) */}
                  {(actionType.fields?.includes('recipients')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Destinataires *</Small>
                      <select
                        value={config.recipients || ''}
                        onChange={(e) => setConfig({...config, recipients: e.target.value})}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="">Sélectionner...</option>
                        <option value="candidate">Candidat</option>
                        <option value="parents">Parents</option>
                        <option value="team">Équipe admission</option>
                        <option value="custom">Email personnalisé</option>
                      </select>
                    </Stack>
                  )}

                  {/* Template ID */}
                  {(actionType.fields?.includes('templateId')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Template *</Small>
                      <input
                        type="text"
                        value={config.templateId || ''}
                        onChange={(e) => setConfig({...config, templateId: e.target.value})}
                        placeholder="ID du template"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}

                  {/* Subject (pour email) */}
                  {(actionType.fields?.includes('subject')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Sujet</Small>
                      <input
                        type="text"
                        value={config.subject || ''}
                        onChange={(e) => setConfig({...config, subject: e.target.value})}
                        placeholder="Sujet de l'email"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                      <Caption>
                        Variables disponibles: {Object.values(CONTEXT_VARIABLES).slice(0, 4).map(v => v.key).join(', ')}
                      </Caption>
                    </Stack>
                  )}

                  {/* Platform (pour documents) */}
                  {(actionType.platforms) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Plateforme *</Small>
                      <select
                        value={config.platform || ''}
                        onChange={(e) => setConfig({...config, platform: e.target.value})}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="">Sélectionner...</option>
                        {actionType.platforms.map(platform => (
                          <option key={platform} value={platform}>
                            {platform.charAt(0).toUpperCase() + platform.slice(1)}
                          </option>
                        ))}
                      </select>
                    </Stack>
                  )}

                  {/* Assignee (pour tâches) */}
                  {(actionType.fields?.includes('assignee')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Assigne a *</Small>
                      <input
                        type="text"
                        value={config.assignee || ''}
                        onChange={(e) => setConfig({...config, assignee: e.target.value})}
                        placeholder="Email du membre de l'équipe"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}

                  {/* Title (pour tâches) */}
                  {(actionType.fields?.includes('title')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Titre *</Small>
                      <input
                        type="text"
                        value={config.title || ''}
                        onChange={(e) => setConfig({...config, title: e.target.value})}
                        placeholder="Titre de la tâche"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}

                  {/* New Status (pour update_status) */}
                  {(actionType.fields?.includes('newStatus')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Nouveau statut *</Small>
                      <input
                        type="text"
                        value={config.newStatus || ''}
                        onChange={(e) => setConfig({...config, newStatus: e.target.value})}
                        placeholder="Statut cible"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}
                </Stack>
              </Stack>

              {/* Délai */}
              <Stack gap={2}>
                <Label>Delai d'execution</Label>
                <Inline gap={3} align="center">
                  <input
                    type="number"
                    min="0"
                    value={delay}
                    onChange={(e) => setDelay(e.target.value)}
                    className="w-32 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                  <Text variant="body" muted>minutes après le déclenchement</Text>
                </Inline>
                <Caption>Laisser à 0 pour exécuter immédiatement</Caption>
              </Stack>
            </>
          )}
        </Stack>

        <ActionBar className="border-t border-gray-100 pt-4">
          <Button
            onClick={handleSave}
            disabled={!selectedActionType}
            variant="primary-solid"
            className="flex-1"
          >
            Ajouter l'automatisation
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
    </Modal>
  );
}

export default AutomationConfigModal;
