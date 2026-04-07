/**
 * Partner Portal - Dashboard Page
 */

import React, { useState, useEffect } from 'react';
import { Building2, Calendar, Briefcase, ArrowRight, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  StatsGrid,
  StatCard,
  Stack,
  Flex,
  Grid,
  Badge,
  Text,
  Muted,
  Button,
  LoadingSpinner,
} from '../../../components/ui';

const STATUS_VARIANTS = {
  active: { label: 'Actif', variant: 'success' },
  pending: { label: 'En attente', variant: 'warning' },
  inactive: { label: 'Inactif', variant: 'default' },
  suspended: { label: 'Suspendu', variant: 'danger' },
};

const TYPE_LABELS = {
  enterprise: 'Entreprise',
  academic: 'Académique',
  institutional: 'Institutionnel',
  ngo: 'ONG',
  other: 'Autre',
};

export default function PartnerDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [jobOffers, setJobOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [profileData, meetingsData, offersData] = await Promise.all([
          apiService.get('/partner-portal/profile').catch(() => null),
          apiService.get('/partner-portal/meetings').catch(() => []),
          apiService.get('/partner-portal/job-offers').catch(() => []),
        ]);
        if (profileData) setProfile(profileData);
        setMeetings(Array.isArray(meetingsData) ? meetingsData : meetingsData?.meetings || []);
        setJobOffers(Array.isArray(offersData) ? offersData : []);
      } catch {
        // Errors handled by individual .catch() above
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  const statusConfig = STATUS_VARIANTS[profile?.status] || STATUS_VARIANTS.pending;
  const upcomingMeetings = meetings.filter(m => new Date(m.date || m.startDate) >= new Date());
  const partnershipType = TYPE_LABELS[profile?.partnershipType] || profile?.partnershipType || 'Non defini';
  const activeOffers = jobOffers.filter(o => o.status === 'published').length;
  const pendingOffers = jobOffers.filter(o => o.status === 'pending_review').length;

  return (
    <Page>
      <PageHeader
        title={`Bienvenue, ${profile?.companyName || user?.companyName || 'Partenaire'}`}
        subtitle="Espace partenaire - Tableau de bord"
      />

      {/* Partnership Status */}
      <Card>
        <CardContent>
          <Flex justify="between" align="center">
            <Stack gap={1}>
              <Text variant="value">{profile?.companyName || 'Entreprise'}</Text>
              <Muted>{partnershipType}</Muted>
            </Stack>
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
          </Flex>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <StatsGrid cols={4}>
        <StatCard
          label="Rendez-vous a venir"
          value={upcomingMeetings.length}
          icon={Calendar}
          variant="primary"
        />
        <StatCard
          label="Offres publiees"
          value={activeOffers}
          icon={Briefcase}
          variant="success"
        />
        <StatCard
          label="Offres en attente"
          value={pendingOffers}
          icon={Briefcase}
          variant="warning"
        />
        <StatCard
          label="Statut"
          value={statusConfig.label}
          icon={Building2}
          variant={statusConfig.variant === 'success' ? 'success' : 'warning'}
        />
      </StatsGrid>

      {/* Quick Action */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={3} wrap>
            <Button
              variant="primary"
              icon={Calendar}
              onClick={() => navigate('/partner-portal/meetings')}
            >
              Voir les rendez-vous
            </Button>
            <Button
              variant="secondary"
              icon={Briefcase}
              onClick={() => navigate('/partner-portal/job-offers')}
            >
              Mes offres d'emploi
            </Button>
            <Button
              variant="secondary"
              icon={Plus}
              onClick={() => navigate('/partner-portal/job-offers/new')}
            >
              Nouvelle offre
            </Button>
            <Button
              variant="ghost"
              icon={ArrowRight}
              onClick={() => navigate('/partner-portal/profile')}
            >
              Mon profil
            </Button>
          </Flex>
        </CardContent>
      </Card>

      {/* Contact Info */}
      {profile && (
        <Card>
          <CardHeader>
            <CardTitle>Informations de contact</CardTitle>
          </CardHeader>
          <CardContent>
            <Grid cols={2}>
              {(profile.contactFirstName || profile.contactLastName) && (
                <Stack gap={0}>
                  <Muted>Nom du contact</Muted>
                  <Text variant="value">
                    {[profile.contactFirstName, profile.contactLastName].filter(Boolean).join(' ')}
                  </Text>
                </Stack>
              )}
              {(profile.contactEmail || profile.email) && (
                <Stack gap={0}>
                  <Muted>Email</Muted>
                  <Text variant="value">{profile.contactEmail || profile.email}</Text>
                </Stack>
              )}
              {profile.contactPhone && (
                <Stack gap={0}>
                  <Muted>Telephone</Muted>
                  <Text variant="value">{profile.contactPhone}</Text>
                </Stack>
              )}
              {profile.contactRole && (
                <Stack gap={0}>
                  <Muted>Fonction</Muted>
                  <Text variant="value">{profile.contactRole}</Text>
                </Stack>
              )}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Page>
  );
}
