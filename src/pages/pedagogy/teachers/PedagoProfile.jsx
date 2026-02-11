import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mail, Phone, Edit2, BookOpen, Briefcase, ChevronLeft
} from 'lucide-react';
import { useAppStore } from '../../../store/appStore';
import { useApiStore } from '../../../store/apiStore';
import { formatPhone } from '../../../utils/format';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  ContentGrid,
  InfoRow,
  Muted,
  Badge,
  Button,
  Avatar,
  LoadingState,
  Inline,
} from '../../../components/ui';

const ROLE_CONFIG = {
  coordinator: { label: 'Coordinateur', variant: 'purple' },
  teacher: { label: 'Enseignant', variant: 'info' },
  tutor: { label: 'Tuteur', variant: 'success' },
  supervisor: { label: 'Superviseur', variant: 'warning' },
  counselor: { label: 'Conseiller pedagogique', variant: 'error' },
};

const STATUS_CONFIG = {
  active: { label: 'Actif', variant: 'success' },
  inactive: { label: 'Inactif', variant: 'default' },
};

/**
 * PedagoProfile - Detail page for pedagogical team members
 */
export default function PedagoProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pedagogicalTeam, getPedagoById } = useAppStore();
  const { modules, fetchModules } = useApiStore();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load modules if not already loaded
  useEffect(() => {
    if (modules.length === 0) {
      fetchModules();
    }
  }, [modules.length, fetchModules]);

  useEffect(() => {
    if (id) {
      const found = getPedagoById(id);
      setMember(found);
      setLoading(false);
    }
  }, [pedagogicalTeam, id, getPedagoById]);

  if (loading || !member) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const roleConfig = ROLE_CONFIG[member.role] || ROLE_CONFIG.teacher;
  const statusConfig = STATUS_CONFIG[member.status] || STATUS_CONFIG.inactive;

  // Get assigned modules
  const moduleIds = member.moduleIds || [];
  const assignedModules = modules.filter(m =>
    moduleIds.includes(m._id || m.id)
  );

  // Get specializations array (handle both array and string formats)
  const getSpecializations = () => {
    if (member.specializations && Array.isArray(member.specializations)) {
      return member.specializations;
    }
    if (member.specialization && typeof member.specialization === 'string') {
      return member.specialization.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [];
  };
  const specializations = getSpecializations();

  return (
    <Page className="w-[90%] mx-auto">
      {/* Header with avatar, name, badges and action */}
      <Flex gap={4} align="start" justify="between" className="mb-6">
        <Flex gap={4} align="center">
          <button
            onClick={() => navigate('/pedagogical-team')}
            className="text-[var(--accent-primary)] hover:opacity-70 transition-opacity"
          >
            <ChevronLeft size={24} strokeWidth={2} />
          </button>
          <Avatar
            firstName={member.firstName}
            lastName={member.lastName}
            size="lg"
            shape="square"
          />
          <Stack gap={2}>
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">
              {member.firstName} {member.lastName}
            </h1>
            <Flex gap={2}>
              <Badge variant={roleConfig.variant} dot>{roleConfig.label}</Badge>
              <Badge variant={statusConfig.variant} dot>{statusConfig.label}</Badge>
            </Flex>
          </Stack>
        </Flex>
        <Button
          variant="secondary"
          icon={Edit2}
          onClick={() => navigate(`/pedagogical-team/${id}/edit`)}
        >
          Modifier
        </Button>
      </Flex>

      {/* Content Grid - 2 columns */}
      <ContentGrid columns={2}>
        {/* Left Column - Info */}
        <Stack gap={4}>
          {/* Contact & Specializations */}
          <Card>
            <CardContent>
              <Stack gap={4}>
                {/* Contact */}
                <Stack gap={2}>
                  <InfoRow icon={Mail}>{member.email}</InfoRow>
                  <InfoRow icon={Phone}>
                    {member.phone ? formatPhone(member.phone) : '—'}
                  </InfoRow>
                </Stack>

                {/* Specializations */}
                {specializations.length > 0 && (
                  <Stack gap={2}>
                    <Muted className="text-xs uppercase tracking-wide">Specialisations</Muted>
                    <Inline gap={1} className="flex-wrap">
                      {specializations.map((spec, idx) => (
                        <Badge key={idx} variant="info" size="sm">{spec}</Badge>
                      ))}
                    </Inline>
                  </Stack>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Bio */}
          {member.bio && (
            <Card>
              <CardHeader>
                <CardTitle icon={Briefcase}>Biographie</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line">
                  {member.bio}
                </p>
              </CardContent>
            </Card>
          )}
        </Stack>

        {/* Right Column - Modules */}
        <Card>
          <CardHeader>
            <CardTitle icon={BookOpen}>
              Modules assignes ({assignedModules.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {assignedModules.length > 0 ? (
              <Stack gap={0}>
                {assignedModules.map(module => (
                  <Flex
                    key={module._id || module.id}
                    justify="between"
                    align="center"
                    className="py-3 border-b border-[var(--border-subtle)] last:border-0"
                  >
                    <Stack gap={0}>
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {module.name}
                      </span>
                      {module.code && (
                        <Muted className="text-xs font-mono">{module.code}</Muted>
                      )}
                    </Stack>
                    <Badge variant="default">{module.credits || 0} ECTS</Badge>
                  </Flex>
                ))}
              </Stack>
            ) : (
              <Muted>Aucun module assigne</Muted>
            )}
          </CardContent>
        </Card>
      </ContentGrid>
    </Page>
  );
}
