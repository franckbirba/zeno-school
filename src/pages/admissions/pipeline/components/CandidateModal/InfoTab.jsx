import { useTranslation } from '../../../../../i18n';
import { PROGRAMS, SOURCES } from '../../../../../constants/admissionsConstants';
import { ADMISSION_STATUS } from '../../../../../constants/admissionStatus';
import {
  Stack,
  Grid,
  Inline,
  ContentGrid,
  LabelValue,
  ActionBar,
  Button,
  Label,
  Text,
  Caption,
} from '../../../../../components/ui';
import {
  Mail,
  Phone,
  MessageCircle,
} from 'lucide-react';

/**
 * Configuration du pipeline d'admission
 * Les labels, descriptions et icones viennent des traductions
 */
const getPipelineConfig = (getStatusInfo) => [
  {
    id: ADMISSION_STATUS.LEAD,
    ...getStatusInfo(ADMISSION_STATUS.LEAD),
    color: 'bg-blue-500',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    actions: ['send_tests', 'whatsapp', 'email']
  },
  {
    id: ADMISSION_STATUS.PREREGISTERED,
    ...getStatusInfo(ADMISSION_STATUS.PREREGISTERED),
    color: 'bg-indigo-500',
    lightColor: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    description: 'Tests passes, en attente d\'entretien',
    actions: ['invite_interview', 'whatsapp', 'email']
  },
  {
    id: 'tests_failed',
    label: 'Tests echoues',
    icon: 'X',
    description: 'Candidats ayant echoue aux tests',
    color: 'bg-orange-500',
    lightColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    actions: ['retry', 'reject']
  },
  {
    id: ADMISSION_STATUS.INTERVIEW,
    ...getStatusInfo(ADMISSION_STATUS.INTERVIEW),
    color: 'bg-amber-500',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    actions: ['admit', 'reject', 'reschedule']
  },
  {
    id: ADMISSION_STATUS.ADMITTED,
    ...getStatusInfo(ADMISSION_STATUS.ADMITTED),
    color: 'bg-emerald-500',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    actions: ['start_enrollment', 'whatsapp']
  },
  {
    id: 'rejected',
    label: 'Refuses',
    icon: 'ban',
    description: 'Candidats refuses ou perdus',
    color: 'bg-red-500',
    lightColor: 'bg-red-50',
    textColor: 'text-red-700',
    actions: ['view']
  },
];

function InfoTab({ candidate, isEditing, onChange, onSave, onCancel, onSendWhatsApp, programs = PROGRAMS }) {
  const { getStatusInfo } = useTranslation();
  const allStatuses = getPipelineConfig(getStatusInfo);

  if (isEditing) {
    return (
      <Stack gap={4}>
        <Grid columns={2} gap={4}>
          <Stack gap={1}>
            <Label className="block">Prenom</Label>
            <input
              type="text"
              value={candidate.firstName}
              onChange={(e) => onChange({ ...candidate, firstName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </Stack>
          <Stack gap={1}>
            <Label className="block">Nom</Label>
            <input
              type="text"
              value={candidate.lastName}
              onChange={(e) => onChange({ ...candidate, lastName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </Stack>
        </Grid>
        <Stack gap={1}>
          <Label className="block">Email</Label>
          <input
            type="email"
            value={candidate.email}
            onChange={(e) => onChange({ ...candidate, email: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </Stack>
        <Stack gap={1}>
          <Label className="block">Telephone</Label>
          <input
            type="tel"
            value={candidate.phone}
            onChange={(e) => onChange({ ...candidate, phone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </Stack>
        <Grid columns={2} gap={4}>
          <Stack gap={1}>
            <Label className="block">Programme</Label>
            <select
              value={candidate.program}
              onChange={(e) => onChange({ ...candidate, program: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              {programs.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </Stack>
          <Stack gap={1}>
            <Label className="block">Source</Label>
            <select
              value={candidate.source}
              onChange={(e) => onChange({ ...candidate, source: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              {SOURCES.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </Stack>
        </Grid>
        <Stack gap={1}>
          <Label className="block">Statut</Label>
          <select
            value={candidate.stage || candidate.status}
            onChange={(e) => {
              const updatedCandidate = { ...candidate };
              if (candidate._id) {
                updatedCandidate.stage = e.target.value;
              } else {
                updatedCandidate.status = e.target.value;
              }
              onChange(updatedCandidate);
            }}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          >
            {allStatuses.map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </Stack>
        <Stack gap={1}>
          <Label className="block">Notes</Label>
          <textarea
            value={
              Array.isArray(candidate.notes)
                ? candidate.notes.map(n => n.content).join('\n\n')
                : (candidate.notes || '')
            }
            onChange={(e) => onChange({ ...candidate, notes: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </Stack>
        <ActionBar align="left">
          <Button variant="primary-solid" onClick={onSave}>Enregistrer</Button>
          <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        </ActionBar>
      </Stack>
    );
  }

  return (
    <Stack gap={4}>
      <ContentGrid columns={2}>
        <Stack gap={3}>
          <LabelValue
            label="Contact"
            value={
              <Stack gap={1}>
                <Inline gap={2}>
                  <Mail size={14} strokeWidth={1.5} />
                  <a href={`mailto:${candidate.email}`} className="text-sm text-gray-700 hover:text-primary-600 transition-colors">
                    {candidate.email}
                  </a>
                </Inline>
                <Inline gap={2}>
                  <Phone size={14} strokeWidth={1.5} />
                  <a href={`tel:${candidate.phone}`} className="text-sm text-gray-700 hover:text-primary-600 transition-colors">
                    {candidate.phone}
                  </a>
                </Inline>
                {candidate.phone && onSendWhatsApp && (
                  <Button variant="ghost" size="sm" icon={MessageCircle} onClick={() => onSendWhatsApp(candidate)}>
                    WhatsApp
                  </Button>
                )}
              </Stack>
            }
          />
          <LabelValue
            label="Programme souhaite"
            value={programs.find(p => p.id === candidate.program)?.label || candidate.program || 'Non specifie'}
          />
        </Stack>
        <Stack gap={3}>
          <LabelValue
            label="Source"
            value={SOURCES.find(s => s.id === candidate.source)?.label}
          />
          <LabelValue
            label="Date de candidature"
            value={new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          />
          {candidate.testScore && (
            <LabelValue
              label="Score du test"
              value={<span className="font-medium text-primary-600">{candidate.testScore}%</span>}
            />
          )}
        </Stack>
      </ContentGrid>

      {candidate.notes && (
        <Stack gap={2}>
          <LabelValue
            label="Notes"
            value={
              Array.isArray(candidate.notes) ? (
                <Stack gap={2}>
                  {candidate.notes.map((note, idx) => (
                    <Stack key={note._id || idx} gap={1} className="py-2 border-b border-gray-100">
                      <Text variant="body">{note.content}</Text>
                      <Caption>
                        {note.author} - {new Date(note.createdAt).toLocaleDateString()}
                      </Caption>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Text variant="body">{candidate.notes}</Text>
              )
            }
          />
        </Stack>
      )}
    </Stack>
  );
}

export default InfoTab;
