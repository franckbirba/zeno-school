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
  Muted,
  LabelValue,
  ContentGrid,
  Divider,
  EntityLink,
  IconButton,
  Center,
  InfoRow,
} from '../../ui';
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
    const attendanceColor = data.attendanceRate >= 90
      ? 'text-emerald-600'
      : data.attendanceRate >= 70
        ? 'text-amber-600'
        : 'text-red-500';

    const tuitionConfig = {
      paid: { label: 'Solde', variant: 'success' },
      partial: { label: 'Partiel', variant: 'warning' },
      late: { label: 'En retard', variant: 'error' },
    };
    const tuition = tuitionConfig[data.tuitionStatus] || tuitionConfig.late;

    const statusConfig = {
      active: { label: 'Actif', variant: 'success' },
      inactive: { label: 'Inactif', variant: 'default' },
      suspended: { label: 'Suspendu', variant: 'error' },
    };
    const status = statusConfig[data.status] || statusConfig.inactive;

    return (
      <Card hover onClick={onClick}>
        <CardHeader>
          <Flex gap={3} align="start">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="md"
              shape="square"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.firstName} {data.lastName}</Title>
                <Badge variant={status.variant} dot>{status.label}</Badge>
              </Flex>
              <Muted>{data.matricule}</Muted>
              {data.promotionId && data.promoName ? (
                <EntityLink
                  type="promotion"
                  id={data.promotionId}
                  label={data.promoName}
                  variant="subtle"
                />
              ) : (
                <Muted>{data.promoName || '—'}</Muted>
              )}
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <ContentGrid columns={3}>
            <LabelValue
              label="GPA"
              value={data.gpa?.toFixed(2) || '—'}
            />
            <LabelValue
              label="Presence"
              value={<span className={attendanceColor}>{data.attendanceRate}%</span>}
            />
            <LabelValue
              label="Credits"
              value={`${data.credits}/${data.totalCredits}`}
            />
          </ContentGrid>
        </CardContent>

        <CardFooter>
          <Badge variant={tuition.variant} dot>{tuition.label}</Badge>
        </CardFooter>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex justify="between" align="start">
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted>Annee {data.year}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <ContentGrid columns={2}>
            <LabelValue label="Etudiants" value={data.studentsCount || 0} />
            <LabelValue label="GPA Moy." value={data.gpaAverage?.toFixed(2) || '—'} />
          </ContentGrid>
        </CardContent>

        <CardFooter>
          <Flex gap={2} justify="between" align="center" className="w-full">
            {data.cursusName && (
              <span
                className="font-medium text-sm"
                style={{ color: getCursusColor(data.cursusColor) || 'var(--text-primary)' }}
              >
                {data.cursusName}
              </span>
            )}
            <Badge variant={status.variant}>{status.label}</Badge>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex gap={3} align="start">
            <Flex
              className="p-2 rounded-lg flex-shrink-0"
              style={{ backgroundColor: cursusColor }}
            >
              <span className="text-white text-sm font-semibold">
                {data.icon ? data.icon.charAt(0) : 'C'}
              </span>
            </Flex>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <span className="font-semibold" style={{ color: cursusColor }}>
                  {data.name}
                </span>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="line-clamp-2">{data.description}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <ContentGrid columns={2}>
            <LabelValue label="Duree" value={formatDuration(data.durationMonths, data.duration)} />
            <LabelValue label="Modules" value={data.moduleCount || 0} />
          </ContentGrid>
        </CardContent>

        <CardFooter>
          <Muted className="text-xs">{data.level}</Muted>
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

    const categoryColors = {
      core: 'bg-blue-50 text-blue-700',
      technical: 'bg-purple-50 text-purple-700',
      'soft-skills': 'bg-amber-50 text-amber-700',
      project: 'bg-green-50 text-green-700',
      elective: 'bg-gray-50 text-gray-700',
    };

    // Handle hours that might be an object
    const hoursValue = typeof data.hours === 'object'
      ? (data.hours?.total || data.hours?.hours || 0)
      : (data.hours || 0);

    return (
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex justify="between" align="start">
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="font-mono">{data.code}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <ContentGrid columns={3}>
            <LabelValue label="Credits" value={data.credits} />
            <LabelValue label="Heures" value={`${hoursValue}h`} />
            <LabelValue label="Semestre" value={data.semester} />
          </ContentGrid>
        </CardContent>

        <CardFooter>
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Flex gap={2}>
              {data.category && (
                <span className={`text-xs px-2 py-0.5 rounded ${categoryColors[data.category] || categoryColors.elective}`}>
                  {data.category}
                </span>
              )}
              {data.cursusName && (
                <span
                  className="text-xs font-medium"
                  style={{ color: getCursusColor(data.cursusColor) || 'var(--text-primary)' }}
                >
                  {data.cursusName}
                </span>
              )}
            </Flex>
            <Badge variant={status.variant}>{status.label}</Badge>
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
      <Card hover onClick={onClick} className="p-3">
        <Stack gap={2}>
          <Flex justify="between" align="start">
            <Title className="text-sm">{data.firstName} {data.lastName}</Title>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex justify="between" align="start">
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Muted className="line-clamp-2">{data.description}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <ContentGrid columns={2}>
            <LabelValue label="Membres" value={data.studentsCount || 0} />
            <LabelValue
              label="Progression"
              value={`${data.progress || 0}%`}
            />
          </ContentGrid>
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

        <CardFooter>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex gap={3} align="start">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="md"
              shape="square"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.firstName} {data.lastName}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Badge variant={role.variant}>{role.label}</Badge>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <Stack gap={2}>
            <Muted>{data.email}</Muted>
            <LabelValue
              label="Spécialisation"
              value={data.specialization || '—'}
            />
            <LabelValue
              label="Modules"
              value={data.modulesCount ?? 0}
            />
          </Stack>
        </CardContent>

        <CardFooter>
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
      <Card hover onClick={onClick} className="group">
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
                <Title>{data.firstName} {data.lastName}</Title>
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

        <Divider />

        <CardContent className="pt-3">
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
          <ContentGrid columns={3}>
            <LabelValue
              label="Note"
              value={data.averageRating?.toFixed(1) || '—'}
            />
            <LabelValue
              label="Heures"
              value={`${data.totalHoursCompleted}h`}
            />
            <LabelValue
              label="Taux/h"
              value={formatCurrency(data.hourlyRate)}
            />
          </ContentGrid>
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
      other: { label: 'Autre', variant: 'default', bg: 'bg-gray-500/10', text: 'text-gray-600' },
    };
    const type = typeConfig[data.type] || typeConfig.other;

    return (
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className={`w-12 h-12 rounded-xl ${type.bg} flex-shrink-0`}>
              <DoorOpen size={24} strokeWidth={1.5} className={type.text} />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Badge variant="default">{data.code}</Badge>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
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

        <CardFooter>
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={type.variant}>{type.label}</Badge>
            <Badge variant={status.variant} dot>{status.label}</Badge>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className="w-12 h-12 rounded-xl bg-indigo-100 flex-shrink-0">
              <Building2 size={24} strokeWidth={1.5} className="text-indigo-600" />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              {data.code && <Badge variant="default">{data.code}</Badge>}
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <ContentGrid columns={2}>
            <LabelValue label="Etages" value={floorCount} />
            <LabelValue label="Salles" value={roomCount} />
          </ContentGrid>
          {data.address && (
            <Stack gap={1} className="mt-2">
              <InfoRow icon={MapPin}>
                <Muted className="text-xs line-clamp-1">{data.address}</Muted>
              </InfoRow>
            </Stack>
          )}
        </CardContent>

        <CardFooter>
          <Badge variant={data.active !== false ? 'success' : 'default'} dot>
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
      computer: { label: 'Ordinateur', icon: Monitor, variant: 'info', bg: 'bg-blue-100', text: 'text-blue-600' },
      laptop: { label: 'Portable', icon: Monitor, variant: 'purple', bg: 'bg-indigo-100', text: 'text-indigo-600' },
      printer: { label: 'Imprimante', icon: Package, variant: 'default', bg: 'bg-gray-100', text: 'text-gray-600' },
      projector: { label: 'Videoprojecteur', icon: Monitor, variant: 'purple', bg: 'bg-purple-100', text: 'text-purple-600' },
      screen: { label: 'Ecran', icon: Monitor, variant: 'info', bg: 'bg-cyan-100', text: 'text-cyan-600' },
      audiovisual: { label: 'Audiovisuel', icon: Package, variant: 'purple', bg: 'bg-pink-100', text: 'text-pink-600' },
      furniture: { label: 'Mobilier', icon: Package, variant: 'warning', bg: 'bg-amber-100', text: 'text-amber-600' },
      network: { label: 'Reseau', icon: Package, variant: 'success', bg: 'bg-emerald-100', text: 'text-emerald-600' },
      other: { label: 'Autre', icon: Package, variant: 'default', bg: 'bg-gray-100', text: 'text-gray-600' },
    };
    const category = categoryConfig[data.category] || categoryConfig.other;
    const CategoryIcon = category.icon;

    return (
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className={`w-12 h-12 rounded-xl ${category.bg} flex-shrink-0`}>
              <CategoryIcon size={24} strokeWidth={1.5} className={category.text} />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title className="line-clamp-1">{data.name}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              {data.code && <Badge variant="default">{data.code}</Badge>}
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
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

        <CardFooter>
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Badge variant={category.variant}>{category.label}</Badge>
            <Badge variant={status.variant} dot>{status.label}</Badge>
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
      meeting: { label: 'Reunion', variant: 'default', bg: 'bg-gray-100', text: 'text-gray-600' },
      seminar: { label: 'Seminaire', variant: 'info', bg: 'bg-indigo-100', text: 'text-indigo-600' },
      other: { label: 'Autre', variant: 'default', bg: 'bg-gray-100', text: 'text-gray-600' },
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
                <Title className="line-clamp-1">{data.name || data.title}</Title>
                <CardActions data={data} config={config} onAction={onAction} />
              </Flex>
              <Badge variant={type.variant}>{type.label}</Badge>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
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

        <CardFooter>
          <Flex gap={2} justify="between" align="center" className="w-full">
            <Flex gap={1} align="center">
              <Users size={14} strokeWidth={1.5} className="text-gray-400" />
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
      <Card hover onClick={onClick} className="group">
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
                <Title>{data.firstName} {data.lastName}</Title>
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
                  ⭐ Mentor
                </Badge>
              )}
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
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

        <CardFooter>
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
  gradeModuleCard: ({ data, onClick }) => (
    <Card hover onClick={onClick}>
      <CardHeader>
        <Flex justify="between" align="start">
          <Flex gap={3}>
            <BookOpen size={14} strokeWidth={1.5} className="text-primary-600 mt-0.5" />
            <Stack gap={0}>
              <Title>{data.name}</Title>
              <Muted>{data.code}</Muted>
            </Stack>
          </Flex>
          <Badge variant="info">{data.credits} ECTS</Badge>
        </Flex>
      </CardHeader>
      <CardContent>
        <Muted className="line-clamp-2">{data.description}</Muted>
      </CardContent>
      <CardFooter>
        <Flex justify="between" className="w-full">
          <Flex gap={1} align="center">
            <Users size={14} strokeWidth={1.5} className="text-gray-400" />
            <Muted>{data.gradeCount || 0} note(s)</Muted>
          </Flex>
          {data.avgGrade != null && (
            <Flex gap={2} align="center">
              <Muted>Moyenne:</Muted>
              <Badge variant={data.avgGrade >= 14 ? 'success' : data.avgGrade >= 10 ? 'warning' : 'error'}>
                {data.avgGrade.toFixed(1)}
              </Badge>
            </Flex>
          )}
        </Flex>
      </CardFooter>
    </Card>
  ),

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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Title className="line-clamp-1">{data.name}</Title>
              <CardActions data={data} config={config} onAction={onAction} />
            </Flex>
            <Badge variant={category.variant}>{category.label}</Badge>
          </Stack>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <Stack gap={2}>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Utilisations</Muted>
              <span className="text-sm font-medium">{data.usageCount || 0}</span>
            </Flex>
            {data.automation?.enabled && (
              <Flex justify="between" align="center">
                <Muted className="text-xs">Automatisation</Muted>
                <Badge variant="success" size="sm">Activée</Badge>
              </Flex>
            )}
          </Stack>
        </CardContent>

        <CardFooter>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Flex gap={2} align="center">
                <span className="text-2xl">{data.icon || '📋'}</span>
                <Title className="line-clamp-1">{data.name}</Title>
              </Flex>
              <CardActions data={data} config={config} onAction={onAction} />
            </Flex>
            {data.description && (
              <Muted className="text-sm line-clamp-2">{data.description}</Muted>
            )}
          </Stack>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <Stack gap={2}>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Durée</Muted>
              <Flex gap={1} align="center">
                <Clock size={14} className="text-gray-400" />
                <span className="text-sm font-medium">{data.duration || '—'}</span>
              </Flex>
            </Flex>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Phases</Muted>
              <Flex gap={1} align="center">
                <Layers size={14} className="text-gray-400" />
                <span className="text-sm font-medium">{categoriesCount}</span>
              </Flex>
            </Flex>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Tâches</Muted>
              <span className="text-sm font-medium">{tasksCount}</span>
            </Flex>
            <Flex justify="between" align="center">
              <Muted className="text-xs">Utilisations</Muted>
              <span className="text-sm font-medium">{data.usageCount || 0}</span>
            </Flex>
          </Stack>
        </CardContent>

        <CardFooter>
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
      <Card hover onClick={onClick} className="group">
        <CardHeader>
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Title className="line-clamp-1">{data.name}</Title>
              <CardActions data={data} config={config} onAction={onAction} />
            </Flex>
            {data.subject && (
              <Muted className="text-sm line-clamp-1">{data.subject}</Muted>
            )}
          </Stack>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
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

        <CardFooter>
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
      <Card hover onClick={onClick}>
        <CardHeader>
          <Flex gap={3} align="start">
            <Avatar
              firstName={data.firstName}
              lastName={data.lastName}
              size="md"
              shape="square"
            />
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.firstName} {data.lastName}</Title>
                <Badge variant={type.variant} size="sm">{type.label}</Badge>
              </Flex>
              {data.company && (
                <Flex gap={1} align="center">
                  <Briefcase size={12} className="text-[var(--text-muted)] flex-shrink-0" />
                  <Muted>{data.company}</Muted>
                </Flex>
              )}
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
          <Stack gap={2}>
            {data.email && (
              <Flex gap={2} align="center">
                <Mail size={13} className="text-[var(--text-muted)] flex-shrink-0" />
                <span className="text-sm text-[var(--text-secondary)] truncate">{data.email}</span>
              </Flex>
            )}
            {data.phone && (
              <Flex gap={2} align="center">
                <Phone size={13} className="text-[var(--text-muted)] flex-shrink-0" />
                <span className="text-sm text-[var(--text-secondary)]">{formatPhone(data.phone)}</span>
              </Flex>
            )}
          </Stack>
        </CardContent>

        <CardFooter>
          <Badge variant={status.variant} dot>{status.label}</Badge>
          {data.source && <Muted>{data.source}</Muted>}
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
      <Card hover onClick={onClick}>
        <CardHeader>
          <Flex gap={3} align="start">
            <Center className="w-9 h-9 bg-[var(--bg-elevated)] rounded flex-shrink-0">
              <FileText size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            </Center>
            <Stack gap={1} className="flex-1 min-w-0">
              <Flex justify="between" align="start">
                <Title>{data.docTypeName}</Title>
                <Badge variant={status.variant} dot>{status.label}</Badge>
              </Flex>
              <Muted className="truncate">{data.docName}</Muted>
            </Stack>
          </Flex>
        </CardHeader>

        <Divider />

        <CardContent className="pt-3">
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

        <CardFooter>
          <Flex justify="between" align="center" className="w-full">
            <Muted>{data.uploadedAt ? new Date(data.uploadedAt).toLocaleDateString('fr-FR') : ''}</Muted>
            {data.status === 'pending' && onAction && (
              <Flex gap={1}>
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
    const gc = config?.gridCard;
    const titleField = gc?.titleField || config?.detail?.header?.titleField || 'name';
    const subtitleField = gc?.subtitleField || config?.detail?.header?.subtitleField;
    const badgeField = gc?.badgeField;
    const badgeConfig = gc?.badgeConfig;
    const fields = gc?.fields || [];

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
      <Card hover onClick={onClick}>
        <CardHeader>
          <Stack gap={1}>
            <Flex justify="between" align="start">
              <Title className="line-clamp-1">{title || 'Sans nom'}</Title>
              {badge && <Badge variant={badge.variant}>{badge.label}</Badge>}
            </Flex>
            {subtitleField && getField(data, subtitleField) && (
              <Muted>{getField(data, subtitleField)}</Muted>
            )}
          </Stack>
        </CardHeader>
        {fields.length > 0 && (
          <>
            <Divider />
            <CardContent className="pt-3">
              <Stack gap={2}>
                {fields.map((f, i) => {
                  const value = getField(data, f.key);
                  if (!value) return null;
                  const formatted = f.format === 'date'
                    ? new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
                    : value;
                  return <Muted key={i} className="text-sm">{formatted}</Muted>;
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
