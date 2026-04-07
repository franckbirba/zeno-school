import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Avatar,
  Badge,
  Flex,
  Stack,
  Title,
  Text,
  Muted,
  EntityLink,
  IconButton,
  Center,
  InfoRow,
} from '../../ui';
import * as Icons from 'lucide-react';
import {
  Eye,
  Edit2,
  Trash2,
  DoorOpen,
  Building2,
  Users,
  Layers,
  MapPin,
  Calendar,
  Clock,
  Monitor,
  Package,
  CheckCircle,
  XCircle,
  Wrench,
  AlertCircle,
  BookOpen,
  Mail,
  Phone,
  Briefcase,
  FileText,
} from 'lucide-react';
import { formatDuration } from '../../../utils/format';
import { getColorHex } from '../../../config/colors';

/**
 * Get hex color from Tailwind class (uses centralized color palette)
 */
function getCursusColor(colorClass) {
  const hex = getColorHex(colorClass);
  // getColorHex returns var(--text-primary) as fallback, convert to null for card logic
  return hex.startsWith('var(') ? null : hex;
}

/**
 * Format phone number (handles numbers and scientific notation strings)
 */
function formatPhone(phone) {
  if (!phone) return '';
  if (typeof phone === 'number') {
    return phone.toLocaleString('en-US', { useGrouping: false });
  }
  const str = String(phone);
  // Check if it's a string in scientific notation (e.g., "2.29E+13", "2,29E+13")
  if (/[eE][+-]?\d+/.test(str)) {
    const normalized = str.replace(',', '.');
    const num = parseFloat(normalized);
    if (!isNaN(num)) {
      return num.toLocaleString('en-US', { useGrouping: false });
    }
  }
  return str;
}

/**
 * Card action buttons component
 */
function CardActions({ data, config, onAction }) {
  const navigate = useNavigate();
  const id = data._id || data.id;

  const handleView = (e) => {
    e.stopPropagation();
    if (config?.detailPath) {
      navigate(config.detailPath.replace(':id', id));
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    if (config?.editPath) {
      navigate(config.editPath.replace(':id', id));
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm('Etes-vous sur de vouloir supprimer cet element ?')) {
      onAction?.('delete', { data });
    }
  };

  return (
    <Flex gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
      <IconButton icon={Eye} size="sm" onClick={handleView} title="Voir" />
      <IconButton icon={Edit2} size="sm" onClick={handleEdit} title="Modifier" />
      <IconButton icon={Trash2} size="sm" variant="danger-ghost" onClick={handleDelete} title="Supprimer" />
    </Flex>
  );
}

/**
 * Registry of card renderer components
 * Each renderer is a React component that takes { data, config, onClick }
 */
export const CARD_RENDERERS = {
  /**
   * Student card for grid view
   */
  studentCard: ({ data, onClick }) => {
    const gpaColor = (data.gpa || 0) >= 3
      ? 'text-[var(--accent-success)]'
      : (data.gpa || 0) >= 2
        ? 'text-[var(--accent-warning)]'
        : 'text-[var(--accent-error)]';

    const attendanceColor = (data.attendanceRate || 0) >= 80
      ? 'text-[var(--accent-success)]'
      : (data.attendanceRate || 0) >= 60
        ? 'text-[var(--accent-warning)]'
        : 'text-[var(--accent-error)]';

    const tuitionConfig = {
      paid: { label: 'Solde', variant: 'success' },
      partial: { label: 'Partiel', variant: 'warning' },
      late: { label: 'En retard', variant: 'error' },
    };
    const tuition = tuitionConfig[data.tuitionStatus] || tuitionConfig.late;

    const avatarSrc = data.avatarUrl || data.avatar || data.photo;

    return (
      <Card hover onClick={onClick} className="group overflow-hidden">
        <CardContent className="p-6">
          <Stack gap={5}>
            {/* Identity row */}
            <Flex gap={4} align="center">
              <Avatar
                firstName={data.firstName}
                lastName={data.lastName}
                src={avatarSrc}
                size="xl"
                shape="circle"
                generated
              />
              <Stack gap={0.5} className="flex-1 min-w-0">
                <Text className="text-lg font-bold truncate">{data.firstName} {data.lastName}</Text>
                <Muted className="text-sm truncate">{data.email || data.matricule}</Muted>
                {data.promoName && (
                  <Text className="text-sm font-medium text-[var(--accent-primary)]">{data.promoName}</Text>
                )}
              </Stack>
            </Flex>

            {/* Stats row */}
            <Flex gap={3}>
              <Stack gap={0.5} className="flex-1 text-center py-3 rounded-xl bg-[var(--bg-base)]">
                <Text className={`text-xl font-bold tabular-nums font-display ${gpaColor}`}>
                  {data.gpa?.toFixed(2) || '—'}
                </Text>
                <Muted className="text-xs uppercase tracking-wider">GPA</Muted>
              </Stack>
              <Stack gap={0.5} className="flex-1 text-center py-3 rounded-xl bg-[var(--bg-base)]">
                <Text className={`text-xl font-bold tabular-nums font-display ${attendanceColor}`}>
                  {data.attendanceRate || 0}%
                </Text>
                <Muted className="text-xs uppercase tracking-wider">Presence</Muted>
              </Stack>
              <Stack gap={0.5} className="flex-1 text-center py-3 rounded-xl bg-[var(--bg-base)]">
                <Text className="text-xl font-bold tabular-nums font-display">
                  {data.credits || 0}<Muted className="text-sm font-normal">/{data.totalCredits || 180}</Muted>
                </Text>
                <Muted className="text-xs uppercase tracking-wider">Credits</Muted>
              </Stack>
            </Flex>

            {/* Footer badge */}
            <Badge variant={tuition.variant} size="lg">{tuition.label}</Badge>
          </Stack>
        </CardContent>
      </Card>
    );
  },

  /**
   * Promotion card for grid view
   */
  promotionCard: ({ data, config, onClick, onAction }) => {
    const statusConfig = {
      active: { label: 'Active', variant: 'success' },
      upcoming: { label: 'A venir', variant: 'info' },
      completed: { label: 'Terminee', variant: 'default' },
      archived: { label: 'Archivee', variant: 'muted' },
    };
    const status = statusConfig[data.status] || statusConfig.active;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex justify="between" align="start">
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted>Annee {data.year}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.studentsCount || 0}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Etudiants</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.gpaAverage?.toFixed(2) || '—'}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">GPA Moy.</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            {data.cursusName && (
              <span
                className="font-medium text-base"
                style={{ color: getCursusColor(data.cursusColor) || 'var(--text-primary)' }}
              >
                {data.cursusName}
              </span>
            )}
            <Badge variant={status.variant} size="lg">{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Cursus card for grid view
   */
  cursusCard: ({ data, config, onClick, onAction }) => {
    const cursusColor = getCursusColor(data.color) || '#3b82f6';

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={4} align="start">
            <Flex
              className="w-12 h-12 rounded-xl flex-shrink-0 items-center justify-center"
              style={{ backgroundColor: cursusColor }}
            >
              <span className="text-white text-lg font-bold">
                {data.icon ? data.icon.charAt(0) : 'C'}
              </span>
            </Flex>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <span className="text-xl font-bold tracking-tight" style={{ color: cursusColor }}>
                  {data.name}
                </span>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="line-clamp-1 text-base">{data.description}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{formatDuration(data.durationMonths, data.duration)}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Duree</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.moduleCount || 0}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Modules</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-6">
          <Badge variant="default" size="lg">{data.level}</Badge>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Module card for grid view
   */
  moduleCard: ({ data, config, onClick, onAction }) => {
    const statusConfig = {
      active: { label: 'Actif', variant: 'success' },
      draft: { label: 'Brouillon', variant: 'warning' },
      archived: { label: 'Archive', variant: 'default' },
    };
    const status = statusConfig[data.status] || statusConfig.active;

    const categoryVariants = {
      core: 'info',
      technical: 'purple',
      'soft-skills': 'warning',
      project: 'success',
      elective: 'default',
    };

    // Handle hours that might be an object
    const hoursValue = typeof data.hours === 'object'
      ? (data.hours?.total || data.hours?.hours || 0)
      : (data.hours || 0);

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex justify="between" align="start">
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="font-mono">{data.code}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.credits}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Credits</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{hoursValue}h</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Heures</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.semester}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Semestre</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Flex gap={2}>
              {data.category && (
                <Badge variant={categoryVariants[data.category] || 'default'} size="lg">{data.category}</Badge>
              )}
              {data.cursusName && (
                <span
                  className="text-base font-medium"
                  style={{ color: getCursusColor(data.cursusColor) || 'var(--text-primary)' }}
                >
                  {data.cursusName}
                </span>
              )}
            </Flex>
            <Badge variant={status.variant} size="lg">{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Candidate card for Kanban view
   */
  candidateCard: ({ data, onClick }) => {
    const cursusColor = getCursusColor(data.cursusColor);

    return (
      <Card hover onClick={onClick} className="group p-3">
        <Stack gap={2}>
          <Flex justify="between" align="start">
            <Title className="text-sm font-semibold tracking-tight">{data.firstName} {data.lastName}</Title>
          </Flex>
          <Muted className="text-xs">{data.email}</Muted>
          {data.phone && (
            <Muted className="text-xs">{formatPhone(data.phone)}</Muted>
          )}
          {data.cursusName && (
            <span
              className="text-xs font-medium"
              style={{ color: cursusColor || 'var(--accent-purple)' }}
            >
              {data.cursusName}
            </span>
          )}
        </Stack>
      </Card>
    );
  },

  /**
   * Project card for grid view
   */
  projectCard: ({ data, config, onClick, onAction }) => {
    const statusConfig = {
      planning: { label: 'Planification', variant: 'info' },
      in_progress: { label: 'En cours', variant: 'warning' },
      review: { label: 'En révision', variant: 'purple' },
      completed: { label: 'Terminé', variant: 'success' },
      archived: { label: 'Archivé', variant: 'default' },
    };
    const status = statusConfig[data.status] || statusConfig.planning;

    const typeConfig = {
      individual: { label: 'Individuel', variant: 'default' },
      team: { label: 'Équipe', variant: 'info' },
      hackathon: { label: 'Hackathon', variant: 'purple' },
      thesis: { label: 'Mémoire', variant: 'warning' },
      internship: { label: 'Stage', variant: 'success' },
    };
    const type = typeConfig[data.type] || typeConfig.team;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex justify="between" align="start">
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="line-clamp-2">{data.description}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.studentsCount || 0}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Membres</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.progress || 0}%</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Progression</p>
            </div>
          </div>
          {data.technologies && data.technologies.length > 0 && (
            <Flex gap={1} className="mt-2 flex-wrap">
              {data.technologies.slice(0, 3).map((tech, i) => (
                <Badge key={i} variant="default" className="text-xs">{tech}</Badge>
              ))}
              {data.technologies.length > 3 && (
                <Badge variant="default" className="text-xs">+{data.technologies.length - 3}</Badge>
              )}
            </Flex>
          )}
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={type.variant}>{type.label}</Badge>
            <Badge variant={status.variant}>{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Pedagogical team member card for grid view
   */
  pedagogoCard: ({ data, config, onClick, onAction }) => {
    const roleConfig = {
      coordinator: { label: 'Coordinateur', variant: 'purple' },
      teacher: { label: 'Enseignant', variant: 'info' },
      tutor: { label: 'Tuteur', variant: 'success' },
      supervisor: { label: 'Superviseur', variant: 'warning' },
      counselor: { label: 'Conseiller', variant: 'error' },
    };
    const role = roleConfig[data.role] || roleConfig.teacher;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.firstName} {data.lastName}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Badge variant={role.variant}>{role.label}</Badge>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            <Muted>{data.email}</Muted>
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center">
                <p className="text-xl font-bold tabular-nums text-[var(--text-primary)]">{data.specialization || '—'}</p>
                <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Specialisation</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.modulesCount ?? 0}</p>
                <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Modules</p>
              </div>
            </div>
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Badge variant={data.status === 'active' ? 'success' : 'default'}>
            {data.status === 'active' ? 'Actif' : 'Inactif'}
          </Badge>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Teacher card for grid view
   */
  teacherCard: ({ data, config, onClick, onAction }) => {
    const contractConfig = {
      vacation: { label: 'Vacation', variant: 'info' },
      cdi: { label: 'CDI', variant: 'purple' },
      cdd: { label: 'CDD', variant: 'info' },
      freelance: { label: 'Freelance', variant: 'purple' },
    };
    const contract = contractConfig[data.contractType] || contractConfig.vacation;

    const availabilityConfig = {
      available: { label: 'Disponible', variant: 'success' },
      busy: { label: 'Occupé', variant: 'warning' },
      unavailable: { label: 'Indisponible', variant: 'error' },
    };
    const availability = availabilityConfig[data.availability] || availabilityConfig.available;

    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
    };

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.firstName} {data.lastName}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted>{data.email}</Muted>
              <Flex gap={2}>
                <Badge variant={contract.variant}>{contract.label}</Badge>
                <Badge variant={availability.variant}>{availability.label}</Badge>
              </Flex>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          {data.specialties && data.specialties.length > 0 && (
            <Flex gap={1} className="mb-3 flex-wrap">
              {data.specialties.slice(0, 3).map((spec, i) => (
                <Badge key={i} variant="info" className="text-xs">{spec}</Badge>
              ))}
              {data.specialties.length > 3 && (
                <Badge variant="default" className="text-xs">+{data.specialties.length - 3}</Badge>
              )}
            </Flex>
          )}
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.averageRating?.toFixed(1) || '—'}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Note</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.totalHoursCompleted}h</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Heures</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold tabular-nums text-[var(--text-primary)]">{formatCurrency(data.hourlyRate)}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Taux/h</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  },

  /**
   * Room card for grid view
   */
  roomCard: ({ data, config, onClick, onAction }) => {
    const statusConfig = {
      available: { label: 'Disponible', variant: 'success' },
      occupied: { label: 'Occupee', variant: 'warning' },
      maintenance: { label: 'Maintenance', variant: 'error' },
      reserved: { label: 'Reservee', variant: 'info' },
    };
    const status = statusConfig[data.status] || statusConfig.available;

    const typeConfig = {
      classroom: { label: 'Salle de cours', variant: 'info', bg: 'bg-blue-500/10', text: 'text-blue-600' },
      amphitheater: { label: 'Amphitheatre', variant: 'purple', bg: 'bg-purple-500/10', text: 'text-purple-600' },
      lab: { label: 'Laboratoire', variant: 'success', bg: 'bg-emerald-500/10', text: 'text-emerald-600' },
      meeting: { label: 'Reunion', variant: 'warning', bg: 'bg-amber-500/10', text: 'text-amber-600' },
      coworking: { label: 'Coworking', variant: 'info', bg: 'bg-cyan-500/10', text: 'text-cyan-600' },
      other: { label: 'Autre', variant: 'default', bg: 'bg-[var(--bg-elevated)]', text: 'text-[var(--text-muted)]' },
    };
    const type = typeConfig[data.type] || typeConfig.other;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className={`w-12 h-12 rounded-xl ${type.bg} flex-shrink-0`}>
              <DoorOpen size={24} strokeWidth={1.5} className={type.text} />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Badge variant="default">{data.code}</Badge>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            <InfoRow icon={Building2}>
              {data.buildingName || data.building || '—'}
            </InfoRow>
            <InfoRow icon={Layers}>
              {data.floor || 'RDC'}
            </InfoRow>
            <InfoRow icon={Users}>
              {data.capacity} places
            </InfoRow>
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={type.variant}>{type.label}</Badge>
            <Badge variant={status.variant}>{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Building card for grid view
   */
  buildingCard: ({ data, config, onClick, onAction }) => {
    const roomCount = data.roomsCount || 0;
    const floorCount = data.floors?.length || 0;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className="w-12 h-12 rounded-xl bg-violet-500/10 flex-shrink-0">
              <Building2 size={24} strokeWidth={1.5} className="text-violet-600" />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              {data.code && <Badge variant="default">{data.code}</Badge>}
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{floorCount}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Etages</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{roomCount}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Salles</p>
            </div>
          </div>
          {data.address && (
            <Stack gap={1} className="mt-2">
              <InfoRow icon={MapPin}>
                <Muted className="text-xs line-clamp-1">{data.address}</Muted>
              </InfoRow>
            </Stack>
          )}
        </CardContent>

        <CardFooter className="pt-6">
          <Badge variant={data.active !== false ? 'success' : 'default'}>
            {data.active !== false ? 'Actif' : 'Inactif'}
          </Badge>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Inventory card for grid view
   */
  inventoryCard: ({ data, config, onClick, onAction }) => {
    const statusConfig = {
      operational: { label: 'Operationnel', variant: 'success' },
      in_use: { label: 'En utilisation', variant: 'info' },
      maintenance: { label: 'Maintenance', variant: 'warning' },
      repair: { label: 'En reparation', variant: 'warning' },
      broken: { label: 'Hors service', variant: 'error' },
      disposed: { label: 'Rebut', variant: 'default' },
    };
    const status = statusConfig[data.status] || statusConfig.operational;

    const categoryConfig = {
      computer: { label: 'Ordinateur', icon: Monitor, variant: 'info', bg: 'bg-sky-500/10', text: 'text-sky-600' },
      laptop: { label: 'Portable', icon: Monitor, variant: 'purple', bg: 'bg-violet-500/10', text: 'text-violet-600' },
      printer: { label: 'Imprimante', icon: Package, variant: 'default', bg: 'bg-[var(--bg-elevated)]', text: 'text-[var(--text-muted)]' },
      projector: { label: 'Videoprojecteur', icon: Monitor, variant: 'purple', bg: 'bg-purple-500/10', text: 'text-purple-600' },
      screen: { label: 'Ecran', icon: Monitor, variant: 'info', bg: 'bg-cyan-500/10', text: 'text-cyan-600' },
      audiovisual: { label: 'Audiovisuel', icon: Package, variant: 'purple', bg: 'bg-pink-500/10', text: 'text-pink-600' },
      furniture: { label: 'Mobilier', icon: Package, variant: 'warning', bg: 'bg-amber-500/10', text: 'text-amber-600' },
      network: { label: 'Reseau', icon: Package, variant: 'success', bg: 'bg-emerald-500/10', text: 'text-emerald-600' },
      other: { label: 'Autre', icon: Package, variant: 'default', bg: 'bg-[var(--bg-elevated)]', text: 'text-[var(--text-muted)]' },
    };
    const category = categoryConfig[data.category] || categoryConfig.other;
    const CategoryIcon = category.icon;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className={`w-12 h-12 rounded-xl ${category.bg} flex-shrink-0`}>
              <CategoryIcon size={24} strokeWidth={1.5} className={category.text} />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight line-clamp-1">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              {data.code && <Badge variant="default">{data.code}</Badge>}
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            {data.brand && (
              <Muted className="text-sm">{data.brand} {data.model}</Muted>
            )}
            {data.serialNumber && (
              <Muted className="text-xs font-mono">S/N: {data.serialNumber}</Muted>
            )}
            {data.roomName && (
              <InfoRow icon={MapPin}>
                <Muted className="text-xs">{data.roomName}</Muted>
              </InfoRow>
            )}
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={category.variant}>{category.label}</Badge>
            <Badge variant={status.variant}>{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Event card for grid view
   */
  eventCard: ({ data, config, onClick, onAction }) => {
    const typeConfig = {
      conference: { label: 'Conference', variant: 'info', bg: 'bg-blue-100', text: 'text-blue-600' },
      workshop: { label: 'Workshop', variant: 'purple', bg: 'bg-purple-100', text: 'text-purple-600' },
      hackathon: { label: 'Hackathon', variant: 'warning', bg: 'bg-amber-100', text: 'text-amber-600' },
      career: { label: 'Career Fair', variant: 'success', bg: 'bg-emerald-100', text: 'text-emerald-600' },
      social: { label: 'Social', variant: 'purple', bg: 'bg-pink-100', text: 'text-pink-600' },
      meeting: { label: 'Reunion', variant: 'default', bg: 'bg-[var(--bg-elevated)]', text: 'text-[var(--text-muted)]' },
      seminar: { label: 'Seminaire', variant: 'info', bg: 'bg-violet-500/10', text: 'text-violet-600' },
      other: { label: 'Autre', variant: 'default', bg: 'bg-[var(--bg-elevated)]', text: 'text-[var(--text-muted)]' },
    };
    const type = typeConfig[data.type] || typeConfig.other;

    const statusConfig = {
      draft: { label: 'Brouillon', variant: 'default' },
      published: { label: 'Publie', variant: 'info' },
      ongoing: { label: 'En cours', variant: 'warning' },
      completed: { label: 'Termine', variant: 'success' },
      cancelled: { label: 'Annule', variant: 'error' },
    };
    const status = statusConfig[data.status] || statusConfig.draft;

    const eventDate = new Date(data.startDate || data.date);
    const isPast = eventDate < new Date();

    return (
      <Card hover onClick={onClick} className={`group ${isPast ? 'opacity-75' : ''}`}>
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className={`w-12 h-12 rounded-xl ${type.bg} flex-shrink-0`}>
              <Calendar size={24} strokeWidth={1.5} className={type.text} />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight line-clamp-1">{data.name || data.title}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Badge variant={type.variant}>{type.label}</Badge>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            <InfoRow icon={Calendar}>
              {eventDate.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
            </InfoRow>
            <InfoRow icon={Clock}>
              {data.startTime} - {data.endTime}
            </InfoRow>
            {(data.roomName || data.location) && (
              <InfoRow icon={MapPin}>
                <Muted className="text-xs line-clamp-1">{data.roomName || data.location}</Muted>
              </InfoRow>
            )}
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Flex gap={1} align="center">
              <Users size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
              <Muted className="text-xs">{data.registered || data.attendees || 0}</Muted>
            </Flex>
            <Badge variant={status.variant}>{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Alumni card for grid view
   */
  alumniCard: ({ data, config, onClick, onAction }) => {
    const countryConfig = {
      CI: { label: 'Cote d\'Ivoire', flag: '🇨🇮' },
      FR: { label: 'France', flag: '🇫🇷' },
      SN: { label: 'Senegal', flag: '🇸🇳' },
      MA: { label: 'Maroc', flag: '🇲🇦' },
      US: { label: 'USA', flag: '🇺🇸' },
      CA: { label: 'Canada', flag: '🇨🇦' },
      GB: { label: 'UK', flag: '🇬🇧' },
      AE: { label: 'EAU', flag: '🇦🇪' },
      BJ: { label: 'Benin', flag: '🇧🇯' },
      TG: { label: 'Togo', flag: '🇹🇬' },
      BF: { label: 'Burkina Faso', flag: '🇧🇫' },
      ML: { label: 'Mali', flag: '🇲🇱' },
      CM: { label: 'Cameroun', flag: '🇨🇲' },
      GA: { label: 'Gabon', flag: '🇬🇦' },
      CG: { label: 'Congo', flag: '🇨🇬' },
      GN: { label: 'Guinee', flag: '🇬🇳' },
      NE: { label: 'Niger', flag: '🇳🇪' },
      TD: { label: 'Tchad', flag: '🇹🇩' },
    };
    const country = countryConfig[data.country] || { label: data.country || '—', flag: '🌍' };

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.firstName} {data.lastName}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="line-clamp-1">
                {data.promotionId ? (
                  <EntityLink
                    type="promotion"
                    id={data.promotionId}
                    label={data.promotion || data.promoName}
                    variant="subtle"
                  />
                ) : (
                  data.promotion || data.promoName || '—'
                )}
              </Muted>
              {data.isMentor && (
                <Badge variant="warning" className="w-fit">
                  Mentor
                </Badge>
              )}
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            {data.currentPosition && (
              <Flex gap={2} align="start">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  {data.currentPosition}
                </span>
              </Flex>
            )}
            {data.company && (
              <InfoRow icon={Building2}>
                <span className="text-sm">{data.company}</span>
              </InfoRow>
            )}
            <InfoRow icon={MapPin}>
              <span className="text-sm">{data.location || '—'}, {country.flag} {country.label}</span>
            </InfoRow>
            {data.skills && data.skills.length > 0 && (
              <Flex gap={1} className="flex-wrap mt-1">
                {data.skills.slice(0, 4).map((skill, i) => (
                  <Badge key={i} variant="info" className="text-xs">{skill}</Badge>
                ))}
                {data.skills.length > 4 && (
                  <Badge variant="default" className="text-xs">+{data.skills.length - 4}</Badge>
                )}
              </Flex>
            )}
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            {data.cursusName ? (
              <span
                className="text-xs font-medium"
                style={{ color: getCursusColor(data.cursusColor) || 'var(--text-primary)' }}
              >
                {data.cursusName}
              </span>
            ) : (
              <Badge variant="default">{data.sector || 'Tech / Startups'}</Badge>
            )}
            {data.promotionId ? (
              <EntityLink
                type="promotion"
                id={data.promotionId}
                label={`Promo ${data.graduationYear}`}
                variant="subtle"
                className="text-xs"
              />
            ) : (
              <Muted className="text-xs">Promo {data.graduationYear}</Muted>
            )}
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Grade module card — module card enriched with grade count and average
   */
  gradeModuleCard: ({ data, onClick, onAction }) => {
    const avgColor = data.avgGrade >= 14
      ? 'text-emerald-600'
      : data.avgGrade >= 10
        ? 'text-amber-600'
        : 'text-red-500';

    const letterColors = {
      A: 'bg-emerald-100 text-emerald-700',
      B: 'bg-blue-100 text-blue-700',
      C: 'bg-amber-100 text-amber-700',
      D: 'bg-orange-100 text-orange-700',
      Echec: 'bg-red-100 text-red-700',
    };

    const dist = data.letterDistribution;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Title className="font-semibold tracking-tight">{data.name}</Title>
              <Flex gap={1.5}>
                {data.ghostCount > 0 && (
                  <Badge variant="danger" size="sm" title="Étudiants ghost">
                    <Icons.Ghost size={12} className="mr-0.5" />{data.ghostCount}
                  </Badge>
                )}
                <Badge variant="info" size="lg">{data.credits} ECTS</Badge>
              </Flex>
            </Flex>
            <Muted className="font-mono">{data.code}</Muted>
          </Stack>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          {dist ? (
            <div className="flex items-center justify-center gap-2">
              {['A', 'B', 'C', 'D', 'Echec'].map(letter => (
                <div key={letter} className={`flex flex-col items-center px-3 py-1.5 rounded-lg ${letterColors[letter]}`}>
                  <span className="text-lg font-bold tabular-nums">{dist[letter] || 0}</span>
                  <span className="text-[10px] font-medium uppercase tracking-wider">{letter}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.gradeCount || 0}</p>
                <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Notes</p>
              </div>
              <div className="text-center">
                <p className={`text-3xl font-bold tabular-nums ${data.avgGrade != null ? avgColor : 'text-[var(--text-muted)]'}`}>
                  {data.avgGrade != null ? data.avgGrade.toFixed(1) : '—'}
                </p>
                <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Moyenne</p>
              </div>
              <div className="text-center">
                <p className={`text-3xl font-bold tabular-nums ${data.passRate != null ? (data.passRate >= 50 ? 'text-emerald-600' : 'text-red-500') : 'text-[var(--text-muted)]'}`}>
                  {data.passRate != null ? `${data.passRate}%` : '—'}
                </p>
                <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Reussite</p>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-6">
          <Flex justify="between" align="center">
            <Muted className="line-clamp-1 text-sm">{data.description || data.cursusName || ''}</Muted>
            <Flex gap={2} align="center">
              {data.isTesseract && (
                <Badge variant="default" size="sm">Tesseract</Badge>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAction?.('enter-grades', data);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-[var(--accent-primary)] text-white hover:opacity-90 transition-opacity opacity-0 group-hover:opacity-100"
              >
                <Icons.ClipboardEdit size={12} />
                Saisir
              </button>
            </Flex>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Document Template card for grid view (DocuSeal templates)
   */
  documentTemplateCard: ({ data, config, onClick, onAction }) => {
    const categoryConfig = {
      contract: { label: 'Contrat', variant: 'info' },
      convention: { label: 'Convention', variant: 'purple' },
      certificate: { label: 'Certificat', variant: 'success' },
      invoice: { label: 'Facture', variant: 'warning' },
      other: { label: 'Autre', variant: 'default' },
    };
    const category = categoryConfig[data.category] || categoryConfig.other;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Title className="font-semibold tracking-tight line-clamp-1">{data.name}</Title>
              <CardActions data={data} config={config} onAction={onAction} />
            </Flex>
            <Badge variant={category.variant}>{category.label}</Badge>
          </Stack>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{data.usageCount || 0}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Utilisations</p>
            </div>
            <div className="text-center">
              {data.automation?.enabled ? (
                <Badge variant="success" size="sm">Activee</Badge>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">—</p>
              )}
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Automation</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={data.isActive ? 'success' : 'default'}>
              {data.isActive ? 'Actif' : 'Inactif'}
            </Badge>
            {data.createdAt && (
              <Muted className="text-xs">
                {new Date(data.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
              </Muted>
            )}
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Planning Template card for grid view
   */
  planningTemplateCard: ({ data, config, onClick, onAction }) => {
    const categoriesCount = (data.categories || []).length;
    const tasksCount = (data.categories || []).reduce((sum, cat) => sum + (cat.tasks || []).length, 0);

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Flex gap={2} align="center">
                <span className="text-2xl">{data.icon || ''}</span>
                <Title className="font-semibold tracking-tight line-clamp-1">{data.name}</Title>
              </Flex>
              <CardActions data={data} config={config} onAction={onAction} />
            </Flex>
            {data.description && (
              <Muted className="text-sm line-clamp-2">{data.description}</Muted>
            )}
          </Stack>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{categoriesCount}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Phases</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{tasksCount}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Taches</p>
            </div>
          </div>
          <Stack gap={2}>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Duree</Muted>
              <Flex gap={1} align="center">
                <Clock size={14} className="text-[var(--text-muted)]" />
                <span className="text-sm font-medium">{data.duration || '—'}</span>
              </Flex>
            </Flex>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Utilisations</Muted>
              <span className="text-sm font-medium">{data.usageCount || 0}</span>
            </Flex>
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={data.isActive ? 'success' : 'default'}>
              {data.isActive ? 'Actif' : 'Inactif'}
            </Badge>
            {data.color && (
              <div
                className="w-6 h-6 rounded"
                style={{ backgroundColor: data.color }}
                title={data.color}
              />
            )}
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Message Template card for grid view
   */
  messageTemplateCard: ({ data, config, onClick, onAction }) => {
    const typeConfig = {
      email: { label: 'Email', variant: 'info' },
      sms: { label: 'SMS', variant: 'warning' },
      whatsapp: { label: 'WhatsApp', variant: 'success' },
    };
    const type = typeConfig[data.type] || typeConfig.email;

    const variableCount = (data.variables || []).length;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Title className="font-semibold tracking-tight line-clamp-1">{data.name}</Title>
              <CardActions data={data} config={config} onAction={onAction} />
            </Flex>
            {data.subject && (
              <Muted className="text-sm line-clamp-1">{data.subject}</Muted>
            )}
          </Stack>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            {/* Message preview */}
            <Muted className="text-sm line-clamp-3">
              {data.body || data.message || 'Aucun contenu'}
            </Muted>

            {/* Categories */}
            {data.categories && data.categories.length > 0 && (
              <Flex gap={1} className="flex-wrap">
                {data.categories.map((cat, idx) => (
                  <Badge key={idx} variant="default" size="sm">
                    {cat}
                  </Badge>
                ))}
              </Flex>
            )}
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Flex gap={2}>
              <Badge variant={type.variant}>{type.label}</Badge>
              {variableCount > 0 && (
                <Muted className="text-xs">{variableCount} variable{variableCount > 1 ? 's' : ''}</Muted>
              )}
            </Flex>
            {data.updatedAt && (
              <Muted className="text-xs">
                {new Date(data.updatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
              </Muted>
            )}
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Contact card for CRM grid view
   */
  contactCard: ({ data, onClick }) => {
    const typeConfig = {
      student: { label: 'Etudiant', variant: 'info' },
      parent: { label: 'Parent', variant: 'purple' },
      candidate: { label: 'Candidat', variant: 'warning' },
      lead: { label: 'Lead', variant: 'default' },
      partner: { label: 'Partenaire', variant: 'success' },
      alumni: { label: 'Alumni', variant: 'info' },
      staff: { label: 'Staff', variant: 'primary' },
      company: { label: 'Entreprise', variant: 'default' },
      contact: { label: 'Contact', variant: 'default' },
    };
    const type = typeConfig[data.type] || typeConfig.contact;

    const statusConfig = {
      active: { label: 'Actif', variant: 'success' },
      inactive: { label: 'Inactif', variant: 'default' },
      archived: { label: 'Archive', variant: 'error' },
    };
    const status = statusConfig[data.status] || statusConfig.active;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={5} align="center">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="2xl"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <span className="text-2xl font-bold text-[var(--text-primary)]">{data.firstName} {data.lastName}</span>
              <span className="text-base text-slate-600">{data.email || ''}</span>
              {data.company && (
                <span className="text-base text-[var(--accent-primary)] font-medium mt-1">{data.company}</span>
              )}
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <p className="text-base font-bold text-[var(--text-primary)]">{formatPhone(data.phone) || '—'}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Telephone</p>
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-[var(--text-primary)]">{data.source || '—'}</p>
              <p className="text-sm text-slate-500 uppercase tracking-wider mt-1">Source</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={type.variant} size="lg">{type.label}</Badge>
            <Badge variant={status.variant} size="lg">{status.label}</Badge>
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Document validation card for grid view
   */
  documentValidationCard: ({ data, config, onClick, onAction }) => {
    const statusConfig = {
      pending: { label: 'En attente', variant: 'warning' },
      approved: { label: 'Approuve', variant: 'success' },
      rejected: { label: 'Rejete', variant: 'error' },
    };
    const status = statusConfig[data.status] || statusConfig.pending;

    const entityTypeConfig = {
      candidate: { label: 'Candidat', variant: 'warning' },
      student: { label: 'Etudiant', variant: 'info' },
    };
    const entityType = entityTypeConfig[data.entityType] || entityTypeConfig.candidate;

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className="w-9 h-9 bg-[var(--bg-elevated)] rounded flex-shrink-0">
              <FileText size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="font-semibold tracking-tight">{data.docTypeName}</Title>
                <Badge variant={status.variant}>{status.label}</Badge>
              </Flex>
              <Muted className="truncate">{data.docName}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <div className="border-t border-slate-100 my-6" />

        <CardContent>
          <Stack gap={2}>
            <Flex gap={2} align="center">
              <Users size={13} className="text-[var(--text-muted)] flex-shrink-0" />
              <span className="text-sm text-[var(--text-primary)] font-medium truncate">{data.entityName}</span>
              <Badge variant={entityType.variant} size="sm">{entityType.label}</Badge>
            </Flex>
            {data.entityEmail && (
              <Flex gap={2} align="center">
                <Mail size={13} className="text-[var(--text-muted)] flex-shrink-0" />
                <span className="text-sm text-[var(--text-secondary)] truncate">{data.entityEmail}</span>
              </Flex>
            )}
            {data.rejectionReason && data.status === 'rejected' && (
              <Muted className="text-[var(--accent-error)] text-xs">Rejet: {data.rejectionReason}</Muted>
            )}
          </Stack>
        </CardContent>

        <CardFooter className="pt-6">
          <Flex justify="between" align="center" className="w-full">
            <Muted>{data.uploadedAt ? new Date(data.uploadedAt).toLocaleDateString('fr-FR') : ''}</Muted>
            {data.status === 'pending' && onAction && (
              <Flex gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
                <IconButton
                  icon={CheckCircle}
                  size="sm"
                  title="Approuver"
                  className="text-emerald-600 hover:bg-emerald-50"
                  onClick={(e) => { e.stopPropagation(); onAction('approve', { data }); }}
                />
                <IconButton
                  icon={XCircle}
                  size="sm"
                  title="Rejeter"
                  className="text-red-500 hover:bg-red-50"
                  onClick={(e) => { e.stopPropagation(); onAction('reject', { data }); }}
                />
              </Flex>
            )}
          </Flex>
        </CardFooter>
      </Card>
    );
  },

  /**
   * Generic card - fallback for unconfigured datasets
   * Reads gridCard config (titleField, subtitleField, badgeField, badgeConfig, fields)
   */
  genericCard: ({ data, config, onClick }) => {
    const gc = config?.gridCard || config?.cardConfig;
    const titleField = gc?.titleField || gc?.titleFields || config?.detail?.header?.titleField || 'name';
    const subtitleField = gc?.subtitleField || config?.detail?.header?.subtitleField;
    const badgeField = gc?.badgeField || gc?.statusField;
    const badgeConfig = gc?.badgeConfig || gc?.statusConfig;
    const fields = gc?.fields || gc?.metaFields || [];

    // Resolve nested field (e.g. 'associations.studentName')
    const getField = (obj, path) => {
      if (!path) return undefined;
      return path.split('.').reduce((o, k) => o?.[k], obj);
    };

    const title = typeof titleField === 'function'
      ? titleField(data)
      : Array.isArray(titleField)
        ? titleField.map(f => data[f]).filter(Boolean).join(' ')
        : getField(data, titleField);

    const badgeValue = badgeField ? getField(data, badgeField) : null;
    const badge = badgeValue && badgeConfig?.[badgeValue];

    return (
      <Card hover onClick={onClick} className="group p-8">
        <CardHeader>
          <Stack gap={1}>
            <Flex justify="between" align="start">
              <Title className="font-semibold tracking-tight line-clamp-1">{title || 'Sans nom'}</Title>
              {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
            </Flex>
            {subtitleField && getField(data, subtitleField) && (
              <Muted>{getField(data, subtitleField)}</Muted>
            )}
          </Stack>
        </CardHeader>
        {fields.length > 0 && (
          <>
            <div className="border-t border-slate-100 my-6" />
            <CardContent>
              <Stack gap={2}>
                {fields.map((f, i) => {
                  const fieldKey = f.key || f.field;
                  const value = getField(data, fieldKey);
                  if (!value) return null;
                  const formatted = f.format === 'date'
                    ? new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
                    : value;
                  const FieldIcon = f.icon ? Icons[f.icon] : null;
                  return (
                    <Flex key={i} gap={2} align="center">
                      {FieldIcon && <FieldIcon size={16} className="text-[var(--text-muted)]" />}
                      <Muted>{formatted}</Muted>
                    </Flex>
                  );
                })}
              </Stack>
            </CardContent>
          </>
        )}
      </Card>
    );
  },
};

/**
 * Get a card renderer component by name
 * @param {string} name - Renderer name
 * @returns {React.Component} Card renderer component
 */
export function getCardRenderer(name) {
  return CARD_RENDERERS[name] || CARD_RENDERERS.genericCard;
}

/**
 * Resolve card renderer from config
 * @param {string} template - Template name from config
 * @returns {React.Component} Card renderer component
 */
export function resolveCardRenderer(template) {
  if (!template) return CARD_RENDERERS.genericCard;
  return CARD_RENDERERS[template] || CARD_RENDERERS.genericCard;
}
