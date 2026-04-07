import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, TrendingUp, Building2, GraduationCap, ChevronRight } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Button,
  Text,
  Small,
  Caption,
  ProgressBar,
  EntityLink,
  EmptyState,
  LoadingState,
  Badge,
  Grid,
} from '../../components/ui';
import { MyTasksWidget } from '../../components/planning';

export default function CareerDashboard() {
  const navigate = useNavigate();
  const jobOffers = useApiStore(s => s.jobOffers) || [];
  const partners = useApiStore(s => s.partners) || [];
  const alumni = useApiStore(s => s.alumni) || [];
  const fetchJobOffers = useApiStore(s => s.fetchJobOffers);
  const fetchPartners = useApiStore(s => s.fetchPartners);
  const fetchAlumni = useApiStore(s => s.fetchAlumni);
  const loading = useApiStore(s => s.loading);

  useEffect(() => {
    fetchJobOffers();
    fetchPartners();
    fetchAlumni();
  }, [fetchJobOffers, fetchPartners, fetchAlumni]);

  const allJobOffers = Array.isArray(jobOffers) ? jobOffers : [];
  const allPartners = Array.isArray(partners) ? partners : [];
  const allAlumni = Array.isArray(alumni) ? alumni : [];

  if (loading.jobOffers || loading.partners || loading.alumni) {
    return (
      <Page>
        <PageHeader title="Carriere" />
        <LoadingState message="Chargement des donnees carriere..." />
      </Page>
    );
  }

  const activeOffers = allJobOffers.filter(
    (o) => o.status === 'active' || o.status === 'published'
  );

  const recentOffers = [...allJobOffers]
    .sort((a, b) => new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0))
    .slice(0, 5);

  const first5Partners = allPartners.slice(0, 5);

  const stats = [
    { icon: Briefcase, label: "Offres d'emploi", value: allJobOffers.length, color: 'blue' },
    { icon: TrendingUp, label: 'Offres actives', value: activeOffers.length, color: 'emerald' },
    { icon: Building2, label: 'Partenaires', value: allPartners.length, color: 'coral' },
    { icon: GraduationCap, label: 'Alumni', value: allAlumni.length, color: 'violet' },
  ];

  return (
    <Page>
      <PageHeader title="Carriere" />

      <StatsGrid columns={4}>
        {stats.map((s) => (
          <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} color={s.color} />
        ))}
      </StatsGrid>

      <MyTasksWidget teamId="career" />

      <Grid columns={2} className="mt-6">
        <Card>
          <CardContent>
            <Text variant="heading" className="mb-4">Offres recentes</Text>
            {recentOffers.length === 0 ? (
              <EmptyState title="Aucune offre d'emploi" />
            ) : (
              <Stack gap={0}>
                {recentOffers.map((offer) => (
                  <Flex
                    key={offer._id || offer.id}
                    justify="between"
                    align="center"
                    className="py-3 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-all duration-200 cursor-pointer group"
                    onClick={() => navigate(`/job-offers/${offer.id}`)}
                  >
                    <Stack gap={0}>
                      <Text variant="body">{offer.title}</Text>
                      <Caption>
                        {offer.company || offer.companyName}
                        {offer.location ? ` — ${offer.location}` : ''}
                      </Caption>
                    </Stack>
                    <Inline gap={3}>
                      {offer.type && <Badge>{offer.type}</Badge>}
                      <ChevronRight
                        size={18}
                        strokeWidth={1.5}
                        className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </Inline>
                  </Flex>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Text variant="heading" className="mb-4">Partenaires actifs</Text>
            {first5Partners.length === 0 ? (
              <EmptyState title="Aucun partenaire" />
            ) : (
              <Stack gap={0}>
                {first5Partners.map((partner) => (
                  <Flex
                    key={partner._id || partner.id}
                    justify="between"
                    align="center"
                    className="py-3 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-all duration-200 cursor-pointer group"
                    onClick={() => navigate(`/partners/${partner._id || partner.id}`)}
                  >
                    <Stack gap={0}>
                      <Text variant="body">{partner.name}</Text>
                      <Caption>
                        {partner.sector || partner.industry || 'Secteur non renseigne'}
                      </Caption>
                    </Stack>
                    <Inline gap={3}>
                      {(partner.contactCount != null || partner.contacts) && (
                        <Small className="text-[var(--text-secondary)]">
                          {partner.contactCount ?? (partner.contacts?.length || 0)} contacts
                        </Small>
                      )}
                      <ChevronRight
                        size={18}
                        strokeWidth={1.5}
                        className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </Inline>
                  </Flex>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Page>
  );
}
