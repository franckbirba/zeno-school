import React from 'react';
import {
  FormField, Select, Input, NumberInput,
  Stack, Inline, Text, Caption,
} from '../../../../components/ui';
import { apiUrl } from '../../../../config/api';
import { TRIGGER_TYPES } from '../../../../services/automations';

// Status options (shared across entities)
const STATUS_OPTIONS = [
  { value: 'new', label: 'Nouveau' },
  { value: 'contacted', label: 'Contacte' },
  { value: 'qualified', label: 'Qualifie' },
  { value: 'interview', label: 'Entretien' },
  { value: 'test', label: 'Test' },
  { value: 'admitted', label: 'Admis' },
  { value: 'enrolled', label: 'Inscrit' },
  { value: 'rejected', label: 'Refuse' },
  { value: 'active', label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
];

function StatusChangeConfig({ config, onChange, readOnly }) {
  return (
    <Inline gap={3}>
      <FormField label="De">
        <Select
          value={config.fromStatus || ''}
          onChange={(e) => onChange({ ...config, fromStatus: e.target.value })}
          disabled={readOnly}
        >
          <option value="">Tout statut</option>
          {STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </Select>
      </FormField>
      <FormField label="Vers">
        <Select
          value={config.toStatus || ''}
          onChange={(e) => onChange({ ...config, toStatus: e.target.value })}
          disabled={readOnly}
        >
          <option value="">Tout statut</option>
          {STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </Select>
      </FormField>
    </Inline>
  );
}

function DateReachedConfig({ config, onChange, readOnly }) {
  return (
    <Inline gap={3}>
      <FormField label="Champ date">
        <Select
          value={config.dateField || ''}
          onChange={(e) => onChange({ ...config, dateField: e.target.value })}
          disabled={readOnly}
        >
          <option value="">Selectionner...</option>
          <option value="createdAt">Date de creation</option>
          <option value="dueDate">Date d echeance</option>
          <option value="startDate">Date de debut</option>
          <option value="endDate">Date de fin</option>
          <option value="birthDate">Date de naissance</option>
        </Select>
      </FormField>
      <FormField label="Delai (jours)">
        <NumberInput
          value={config.offsetDays || 0}
          onChange={(val) => onChange({ ...config, offsetDays: val })}
          min={-365}
          max={365}
          disabled={readOnly}
        />
      </FormField>
    </Inline>
  );
}

function FieldUpdatedConfig({ config, onChange, readOnly }) {
  return (
    <Stack gap={3}>
      <FormField label="Champ (laisser vide = tout changement)">
        <Input
          value={config.fieldName || ''}
          onChange={(e) => onChange({ ...config, fieldName: e.target.value })}
          placeholder="Tout champ modifie"
          disabled={readOnly}
        />
      </FormField>
      <Caption>Si aucun champ n'est specifie, l'automation se declenchera a chaque modification du contact.</Caption>
    </Stack>
  );
}

function FormSubmittedConfig({ config, onChange, readOnly }) {
  const [forms, setForms] = React.useState([]);

  React.useEffect(() => {
    fetch(apiUrl('forms?status=published'))
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setForms(list);
      })
      .catch(() => {});
  }, []);

  return (
    <FormField label="Formulaire">
      <Select
        value={config.formId || ''}
        onChange={(e) => onChange({ ...config, formId: e.target.value })}
        disabled={readOnly}
      >
        <option value="">Selectionner un formulaire...</option>
        {forms.map(f => (
          <option key={f._id} value={f._id}>
            {f.title} {f.mode === 'quiz' ? '(Quiz)' : f.mode === 'survey' ? '(Enquete)' : ''}
          </option>
        ))}
      </Select>
    </FormField>
  );
}

function TimeElapsedConfig({ config, onChange, readOnly }) {
  return (
    <Inline gap={3}>
      <FormField label="Duree">
        <NumberInput
          value={config.duration || 1}
          onChange={(val) => onChange({ ...config, duration: val })}
          min={1}
          max={999}
          disabled={readOnly}
        />
      </FormField>
      <FormField label="Unite">
        <Select
          value={config.unit || 'days'}
          onChange={(e) => onChange({ ...config, unit: e.target.value })}
          disabled={readOnly}
        >
          <option value="minutes">Minutes</option>
          <option value="hours">Heures</option>
          <option value="days">Jours</option>
          <option value="weeks">Semaines</option>
        </Select>
      </FormField>
      <FormField label="Depuis">
        <Select
          value={config.since || 'createdAt'}
          onChange={(e) => onChange({ ...config, since: e.target.value })}
          disabled={readOnly}
        >
          <option value="createdAt">Creation</option>
          <option value="updatedAt">Derniere modification</option>
          <option value="lastActivity">Derniere activite</option>
        </Select>
      </FormField>
    </Inline>
  );
}

function PaymentReceivedConfig({ config, onChange, readOnly }) {
  return (
    <Inline gap={3}>
      <FormField label="Type de paiement">
        <Select
          value={config.paymentType || ''}
          onChange={(e) => onChange({ ...config, paymentType: e.target.value })}
          disabled={readOnly}
        >
          <option value="">Tous</option>
          <option value="inscription">Inscription</option>
          <option value="scolarite">Scolarite</option>
          <option value="other">Autre</option>
        </Select>
      </FormField>
    </Inline>
  );
}

// Trigger type → config component mapping
const TRIGGER_CONFIG_COMPONENTS = {
  status_change: StatusChangeConfig,
  date_reached: DateReachedConfig,
  field_updated: FieldUpdatedConfig,
  form_submitted: FormSubmittedConfig,
  time_elapsed: TimeElapsedConfig,
  payment_received: PaymentReceivedConfig,
  document_signed: () => <Caption>Se declenche automatiquement a la signature.</Caption>,
  manual: () => <Caption>Declenchement manuel depuis la fiche ou la liste.</Caption>,
};

export default function TriggerConfig({ trigger, onChange, readOnly = false }) {
  const triggerType = trigger?.type || 'status_change';
  const triggerConfig = trigger?.config || {};
  const ConfigComponent = TRIGGER_CONFIG_COMPONENTS[triggerType];

  const handleTypeChange = (e) => {
    onChange({ type: e.target.value, config: {} });
  };

  const handleConfigChange = (newConfig) => {
    onChange({ ...trigger, config: newConfig });
  };

  return (
    <Stack gap={3}>
      <FormField label="Type de declencheur">
        <Select
          value={triggerType}
          onChange={handleTypeChange}
          disabled={readOnly}
        >
          {Object.values(TRIGGER_TYPES).map(type => (
            <option key={type.id} value={type.id}>{type.label}</option>
          ))}
        </Select>
      </FormField>

      {ConfigComponent && (
        <ConfigComponent
          config={triggerConfig}
          onChange={handleConfigChange}
          readOnly={readOnly}
        />
      )}
    </Stack>
  );
}
