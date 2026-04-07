import React, { useEffect, useMemo, useState } from 'react';
import {
  FormField, Input, Select, Textarea, NumberInput, Toggle,
  Stack, Inline, Caption, Text, Strong, Muted,
  SearchableSelect, Alert,
} from '../../../../components/ui';
import { useApiStore } from '../../../../store/apiStore';
import { CONDITION_OPERATORS } from '../../../../services/automations';
import { Clock } from 'lucide-react';

// ── Pipeline stages for Zeno ───────────────────────────────────────────────
const PIPELINE_STAGES = [
  { value: 'lead', label: 'Lead' },
  { value: 'new', label: 'Nouveau' },
  { value: 'form-completed', label: 'Formulaire rempli' },
  { value: 'preregistered', label: 'Pre-inscrit' },
  { value: 'tests_sent', label: 'Tests envoyes' },
  { value: 'tests_passed', label: 'Tests reussis' },
  { value: 'interview', label: 'Entretien' },
  { value: 'admitted', label: 'Admis' },
  { value: 'enrolled', label: 'Inscrit' },
  { value: 'rejected', label: 'Refuse' },
];

// ── Condition fields available ─────────────────────────────────────────────
const CONDITION_FIELDS = [
  { value: 'score', label: 'Score' },
  { value: 'stage', label: 'Etape pipeline' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Telephone' },
  { value: 'program', label: 'Programme' },
  { value: 'source', label: 'Source' },
  { value: 'utm_source', label: 'UTM Source' },
  { value: 'utm_medium', label: 'UTM Medium' },
  { value: 'createdAt', label: 'Date de creation' },
  { value: 'updatedAt', label: 'Date de modification' },
];

// ── Shared hook: load message templates ────────────────────────────────────
function useMessageTemplates(type) {
  const messageTemplates = useApiStore(s => s.messageTemplates);
  const fetchMessageTemplates = useApiStore(s => s.fetchMessageTemplates);

  useEffect(() => {
    fetchMessageTemplates();
  }, [fetchMessageTemplates]);

  return useMemo(() =>
    messageTemplates
      .filter(t => t.type === type && t.active !== false)
      .map(t => ({
        value: t._id || t.id,
        label: type === 'email'
          ? `${t.name}${t.subject ? ` — ${t.subject}` : ''}`
          : t.name,
      })),
    [messageTemplates, type]
  );
}

// ── EmailConfig ────────────────────────────────────────────────────────────
function EmailConfig({ config, onChange, readOnly }) {
  const [useTemplate, setUseTemplate] = useState(config.subject ? false : true);
  const templateOptions = useMessageTemplates('email');

  return (
    <Stack gap={3}>
      <Inline gap={2} align="center">
        <Toggle
          checked={useTemplate}
          onChange={() => {
            setUseTemplate(!useTemplate);
            if (useTemplate) onChange({ ...config, templateId: '' });
            else onChange({ ...config, subject: '', body: '' });
          }}
          size="sm"
          disabled={readOnly}
        />
        <Text className="text-sm">
          {useTemplate ? 'Utiliser un template' : 'Email personnalise'}
        </Text>
      </Inline>

      {useTemplate ? (
        <FormField label="Template email">
          <SearchableSelect
            options={templateOptions}
            value={config.templateId || ''}
            onChange={(val) => onChange({ ...config, templateId: val })}
            placeholder="Rechercher un template email..."
            disabled={readOnly}
          />
        </FormField>
      ) : (
        <>
          <FormField label="Objet">
            <Input
              value={config.subject || ''}
              onChange={(e) => onChange({ ...config, subject: e.target.value })}
              placeholder="Objet de l'email..."
              disabled={readOnly}
            />
          </FormField>
          <FormField label="Contenu">
            <Textarea
              value={config.body || ''}
              onChange={(e) => onChange({ ...config, body: e.target.value })}
              placeholder="Corps de l'email... Utilisez {firstName}, {lastName}, etc."
              rows={3}
              disabled={readOnly}
            />
          </FormField>
        </>
      )}
    </Stack>
  );
}

// ── WhatsAppConfig ─────────────────────────────────────────────────────────
function WhatsAppConfig({ config, onChange, readOnly }) {
  const templateOptions = useMessageTemplates('whatsapp');

  return (
    <Stack gap={3}>
      <FormField label="Template WhatsApp">
        <SearchableSelect
          options={templateOptions}
          value={config.templateId || ''}
          onChange={(val) => onChange({ ...config, templateId: val })}
          placeholder="Rechercher un template WhatsApp..."
          disabled={readOnly}
        />
      </FormField>
      <FormField label="Langue">
        <Select
          value={config.language || 'fr'}
          onChange={(e) => onChange({ ...config, language: e.target.value })}
          disabled={readOnly}
        >
          <option value="fr">Francais</option>
          <option value="en">Anglais</option>
        </Select>
      </FormField>
    </Stack>
  );
}

// ── SmsConfig ──────────────────────────────────────────────────────────────
function SmsConfig() {
  return (
    <Alert variant="info">
      L'envoi de SMS sera disponible prochainement. Le fournisseur SMS est en cours de selection.
    </Alert>
  );
}

// ── UpdateStatusConfig ─────────────────────────────────────────────────────
function UpdateStatusConfig({ config, onChange, readOnly }) {
  return (
    <FormField label="Nouveau statut">
      <SearchableSelect
        options={PIPELINE_STAGES}
        value={config.newStatus || ''}
        onChange={(val) => onChange({ ...config, newStatus: val })}
        placeholder="Selectionner un statut..."
        disabled={readOnly}
      />
    </FormField>
  );
}

// ── AddTagConfig ───────────────────────────────────────────────────────────
function AddTagConfig({ config, onChange, readOnly }) {
  return (
    <FormField label="Tags a ajouter">
      <Input
        value={config.tags || ''}
        onChange={(e) => onChange({ ...config, tags: e.target.value })}
        placeholder="tag1, tag2, tag3..."
        disabled={readOnly}
      />
    </FormField>
  );
}

// ── NotifyTeamConfig ───────────────────────────────────────────────────────
function NotifyTeamConfig({ config, onChange, readOnly }) {
  return (
    <Stack gap={3}>
      <FormField label="Message">
        <Textarea
          value={config.message || ''}
          onChange={(e) => onChange({ ...config, message: e.target.value })}
          placeholder="Message de notification..."
          rows={2}
          disabled={readOnly}
        />
      </FormField>
      <FormField label="Canal">
        <Select
          value={config.channel || 'in_app'}
          onChange={(e) => onChange({ ...config, channel: e.target.value })}
          disabled={readOnly}
        >
          <option value="in_app">In-app</option>
          <option value="email">Email</option>
          <option value="slack">Slack</option>
          <option value="teams">Teams</option>
        </Select>
      </FormField>
    </Stack>
  );
}

// ── WebhookConfig ──────────────────────────────────────────────────────────
function WebhookConfig({ config, onChange, readOnly }) {
  return (
    <Stack gap={3}>
      <FormField label="URL">
        <Input
          value={config.url || ''}
          onChange={(e) => onChange({ ...config, url: e.target.value })}
          placeholder="https://..."
          disabled={readOnly}
        />
      </FormField>
      <Inline gap={3}>
        <FormField label="Methode">
          <Select
            value={config.method || 'POST'}
            onChange={(e) => onChange({ ...config, method: e.target.value })}
            disabled={readOnly}
          >
            <option value="POST">POST</option>
            <option value="GET">GET</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
          </Select>
        </FormField>
      </Inline>
    </Stack>
  );
}

// ── WaitConfig ─────────────────────────────────────────────────────────────
const UNIT_LABELS = {
  minutes: { singular: 'minute', plural: 'minutes' },
  hours: { singular: 'heure', plural: 'heures' },
  days: { singular: 'jour', plural: 'jours' },
  weeks: { singular: 'semaine', plural: 'semaines' },
};

function WaitConfig({ config, onChange, readOnly }) {
  const duration = config.duration || 1;
  const unit = config.unit || 'hours';
  const unitLabel = UNIT_LABELS[unit] || UNIT_LABELS.hours;
  const label = duration > 1 ? unitLabel.plural : unitLabel.singular;

  return (
    <Stack gap={3}>
      <Inline gap={3} align="end">
        <FormField label="Duree">
          <NumberInput
            value={duration}
            onChange={(val) => onChange({ ...config, duration: val })}
            min={1}
            max={999}
            disabled={readOnly}
          />
        </FormField>
        <FormField label="Unite">
          <Select
            value={unit}
            onChange={(e) => onChange({ ...config, unit: e.target.value })}
            disabled={readOnly}
          >
            <option value="minutes">Minutes</option>
            <option value="hours">Heures</option>
            <option value="days">Jours</option>
            <option value="weeks">Semaines</option>
          </Select>
        </FormField>
      </Inline>
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-default)]">
        <Clock size={18} className="text-[var(--text-muted)] flex-shrink-0" />
        <Caption>
          L'action suivante s'executera dans {duration} {label}
        </Caption>
      </div>
    </Stack>
  );
}

// ── ConditionConfig ────────────────────────────────────────────────────────
function ConditionValueInput({ field, value, onChange, readOnly }) {
  // Smart value input based on selected field
  if (field === 'stage') {
    return (
      <SearchableSelect
        options={PIPELINE_STAGES}
        value={value || ''}
        onChange={onChange}
        placeholder="Selectionner..."
        disabled={readOnly}
      />
    );
  }

  if (field === 'score') {
    return (
      <NumberInput
        value={value ? Number(value) : 0}
        onChange={(val) => onChange(String(val))}
        min={0}
        max={100}
        disabled={readOnly}
      />
    );
  }

  return (
    <Input
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Valeur..."
      disabled={readOnly}
    />
  );
}

function ConditionConfig({ config, onChange, readOnly }) {
  const operatorOptions = Object.values(CONDITION_OPERATORS).map(op => ({
    value: op.id,
    label: `${op.symbol} ${op.label}`,
  }));

  return (
    <Stack gap={3}>
      <FormField label="Champ">
        <SearchableSelect
          options={CONDITION_FIELDS}
          value={config.field || ''}
          onChange={(val) => onChange({ ...config, field: val })}
          placeholder="Selectionner un champ..."
          disabled={readOnly}
        />
      </FormField>
      <Inline gap={3}>
        <FormField label="Operateur">
          <Select
            value={config.operator || 'equals'}
            onChange={(e) => onChange({ ...config, operator: e.target.value })}
            disabled={readOnly}
          >
            {operatorOptions.map(op => (
              <option key={op.value} value={op.value}>{op.label}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Valeur">
          <ConditionValueInput
            field={config.field}
            value={config.value || ''}
            onChange={(val) => onChange({ ...config, value: val })}
            readOnly={readOnly}
          />
        </FormField>
      </Inline>
    </Stack>
  );
}

// ── CreateTaskConfig ───────────────────────────────────────────────────────
function CreateTaskConfig({ config, onChange, readOnly }) {
  return (
    <Stack gap={3}>
      <FormField label="Titre de la tache">
        <Input
          value={config.title || ''}
          onChange={(e) => onChange({ ...config, title: e.target.value })}
          placeholder="Titre..."
          disabled={readOnly}
        />
      </FormField>
      <FormField label="Priorite">
        <Select
          value={config.priority || 'medium'}
          onChange={(e) => onChange({ ...config, priority: e.target.value })}
          disabled={readOnly}
        >
          <option value="low">Basse</option>
          <option value="medium">Moyenne</option>
          <option value="high">Haute</option>
          <option value="urgent">Urgente</option>
        </Select>
      </FormField>
    </Stack>
  );
}

// ── SendDocumentConfig ─────────────────────────────────────────────────────
function SendDocumentConfig({ config, onChange, readOnly }) {
  return (
    <Stack gap={3}>
      <FormField
        label="Template document"
        hint="L'ID du template provient de votre plateforme de signature (DocuSeal, DocuSign, etc.)"
      >
        <Input
          value={config.documentTemplateId || ''}
          onChange={(e) => onChange({ ...config, documentTemplateId: e.target.value })}
          placeholder="ID du template sur la plateforme..."
          disabled={readOnly}
        />
      </FormField>
      <FormField label="Plateforme">
        <Select
          value={config.platform || 'docuseal'}
          onChange={(e) => onChange({ ...config, platform: e.target.value })}
          disabled={readOnly}
        >
          <option value="docuseal">DocuSeal</option>
          <option value="docusign">DocuSign</option>
          <option value="pandadoc">PandaDoc</option>
        </Select>
      </FormField>
    </Stack>
  );
}

// ── ScheduleMeetingConfig ──────────────────────────────────────────────────
function ScheduleMeetingConfig() {
  return (
    <Alert variant="info">
      La planification de rendez-vous sera disponible prochainement. Integration Google Calendar / Outlook en cours.
    </Alert>
  );
}

// ── Map action types to config components ──────────────────────────────────
const ACTION_CONFIG_COMPONENTS = {
  send_email: EmailConfig,
  send_whatsapp: WhatsAppConfig,
  send_sms: SmsConfig,
  send_document: SendDocumentConfig,
  create_task: CreateTaskConfig,
  schedule_meeting: ScheduleMeetingConfig,
  update_status: UpdateStatusConfig,
  add_tag: AddTagConfig,
  notify_team: NotifyTeamConfig,
  webhook: WebhookConfig,
  wait: WaitConfig,
  conditional: ConditionConfig,
};

export default function ActionConfig({ actionType, config, onChange, readOnly = false }) {
  const ConfigComponent = ACTION_CONFIG_COMPONENTS[actionType];

  if (!ConfigComponent) {
    return <Caption>Aucune configuration disponible pour ce type d'action.</Caption>;
  }

  return <ConfigComponent config={config} onChange={onChange} readOnly={readOnly} />;
}
