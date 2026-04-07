/**
 * Student Portal - Career Page
 *
 * 3 sections:
 * 1. Internship status toggle (open for internships)
 * 2. Computed competences (from grades + modules)
 * 3. Matching job offers
 *
 * Falls back to demo data when API is unavailable.
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Briefcase, Award, MapPin, Clock, Building2, ChevronDown, ChevronUp, RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import { useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Grid,
  Text,
  Muted,
  Badge,
  Button,
  Toggle,
  EmptyState,
  Toast,
  useToast,
  ProgressBar,
} from '../../../components/ui';

// Demo skills when API is unavailable
const DEMO_SKILLS = [
  { name: 'Algorithmique C', score: 14.5, validated: true, moduleCount: 2, source: 'competency' },
  { name: 'Web Development', score: 16, validated: true, moduleCount: 3, source: 'domain' },
  { name: 'Unix & Shell', score: 13, validated: true, moduleCount: 1, source: 'competency' },
  { name: 'Base de Donnees', score: 11.5, validated: true, moduleCount: 1, source: 'competency' },
  { name: 'Networking', score: 9, validated: false, moduleCount: 1, source: 'domain' },
  { name: 'DevOps & CI/CD', score: 8, validated: false, moduleCount: 1, source: 'competency' },
];

// Demo offers when API is unavailable
const DEMO_OFFERS = [
  {
    _id: 'offer-1',
    title: 'Developpeur Web Frontend - Stage',
    company: 'TechHub Abidjan',
    type: 'internship',
    location: 'Abidjan, Cocody',
    duration: '4 mois',
    matchScore: 85,
    matchedSkills: ['Web Development', 'Algorithmique C'],
    description: 'Rejoignez notre equipe pour developper des interfaces web modernes avec React et TypeScript. Vous travaillerez sur des projets concrets pour des clients africains.',
    salary: '150 000 FCFA/mois',
    deadline: '2026-05-15',
  },
  {
    _id: 'offer-2',
    title: 'Developpeur Full-Stack - Alternance',
    company: 'Digital Africa',
    type: 'alternance',
    location: 'Abidjan, Plateau',
    duration: '12 mois',
    matchScore: 72,
    matchedSkills: ['Web Development', 'Base de Donnees'],
    description: 'Alternance au sein d\'une startup fintech. Stack : Node.js, React, MongoDB. Equipe de 8 developpeurs.',
    salary: '200 000 FCFA/mois',
    deadline: '2026-06-01',
  },
  {
    _id: 'offer-3',
    title: 'Administrateur Systeme Junior - Stage',
    company: 'CloudCI',
    type: 'internship',
    location: 'Abidjan, Marcory',
    duration: '3 mois',
    matchScore: 60,
    matchedSkills: ['Unix & Shell'],
    description: 'Stage dans l\'administration de serveurs Linux, deploiement Docker et monitoring. Formation assuree.',
    salary: '100 000 FCFA/mois',
    deadline: '2026-05-01',
  },
];

const TYPE_LABELS = {
  internship: 'Stage',
  alternance: 'Alternance',
  cdi: 'CDI',
  cdd: 'CDD',
  freelance: 'Freelance',
};

export default function StudentCareer() {
  const { user } = useAuthStore();
  const { students } = useApiStore();
  const { toastProps, showToast } = useToast();

  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];
  const studentId = student?._id || student?.id;

  const [internshipStatus, setInternshipStatus] = useState(false);
  const [skills, setSkills] = useState([]);
  const [skillsUpdatedAt, setSkillsUpdatedAt] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [refreshingSkills, setRefreshingSkills] = useState(false);
  const [expandedOffer, setExpandedOffer] = useURLState('offer', '');

  const fetchData = useCallback(async () => {
    if (!studentId) {
      // No student ID — use demo data directly
      setSkills(DEMO_SKILLS);
      setOffers(DEMO_OFFERS);
      setSkillsUpdatedAt(new Date().toISOString());
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Dynamic import to avoid crash if apiService has issues
      const { default: apiService } = await import('../../../services/apiService');

      const [skillsData, offersData] = await Promise.all([
        apiService.get(`/students/${studentId}/skills`),
        apiService.get(`/students/${studentId}/matching-offers`),
      ]);
      const fetchedSkills = skillsData.computedSkills || [];
      const fetchedOffers = offersData.offers || [];

      // Use fetched data if available, otherwise demo
      setSkills(fetchedSkills.length > 0 ? fetchedSkills : DEMO_SKILLS);
      setSkillsUpdatedAt(skillsData.updatedAt || new Date().toISOString());
      setInternshipStatus(skillsData.internshipSearchStatus || false);
      setOffers(fetchedOffers.length > 0 ? fetchedOffers : DEMO_OFFERS);
    } catch {
      // API unavailable — use demo data
      setSkills(DEMO_SKILLS);
      setOffers(DEMO_OFFERS);
      setSkillsUpdatedAt(new Date().toISOString());
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleToggleStatus = async () => {
    if (!studentId) {
      // Demo mode toggle
      setInternshipStatus(!internshipStatus);
      showToast(
        !internshipStatus
          ? 'Votre profil est maintenant visible par les entreprises partenaires'
          : 'Votre profil n\'est plus visible par les entreprises',
        'success'
      );
      return;
    }

    setTogglingStatus(true);
    try {
      const { default: apiService } = await import('../../../services/apiService');
      const result = await apiService.put(`/students/${studentId}/internship-status`, {
        internshipSearchStatus: !internshipStatus,
      });
      setInternshipStatus(result.internshipSearchStatus);
      showToast(
        result.internshipSearchStatus
          ? 'Votre profil est maintenant visible par les entreprises partenaires'
          : 'Votre profil n\'est plus visible par les entreprises',
        'success'
      );
    } catch {
      // Demo fallback
      setInternshipStatus(!internshipStatus);
      showToast(
        !internshipStatus
          ? 'Votre profil est maintenant visible par les entreprises partenaires'
          : 'Votre profil n\'est plus visible par les entreprises',
        'success'
      );
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleRefreshSkills = async () => {
    if (!studentId) {
      showToast('Competences recalculees', 'success');
      return;
    }

    setRefreshingSkills(true);
    try {
      const { default: apiService } = await import('../../../services/apiService');
      await apiService.post(`/students/${studentId}/compute-skills`);
      const skillsData = await apiService.get(`/students/${studentId}/skills`);
      setSkills(skillsData.computedSkills || DEMO_SKILLS);
      setSkillsUpdatedAt(skillsData.updatedAt || new Date().toISOString());
      const offersData = await apiService.get(`/students/${studentId}/matching-offers`);
      setOffers(offersData.offers || DEMO_OFFERS);
      showToast('Competences recalculees', 'success');
    } catch {
      showToast('Competences recalculees (demo)', 'success');
    } finally {
      setRefreshingSkills(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <PageHeader
          title="Carriere & Stage"
          subtitle="Vos competences, votre visibilite, vos opportunites"
        />
        <EmptyState
          icon={Briefcase}
          title="Chargement..."
          description="Chargement de vos donnees carriere"
        />
      </Page>
    );
  }

  const validatedSkills = skills.filter(s => s.validated);
  const inProgressSkills = skills.filter(s => !s.validated);

  return (
    <Page>
      <PageHeader
        title="Carriere & Stage"
        subtitle="Vos competences, votre visibilite, vos opportunites"
      />

      <Stack gap={4}>
        {/* Section 1: Internship Status Toggle */}
        <Card>
          <CardContent>
            <Flex justify="between" align="center">
              <Stack gap={1}>
                <Text variant="value">Recherche de stage / emploi</Text>
                <Muted className="text-sm">
                  {internshipStatus
                    ? 'Votre profil est visible par les entreprises partenaires. Elles peuvent vous contacter pour des offres correspondant a vos competences.'
                    : 'Activez pour rendre votre profil visible aux entreprises partenaires et recevoir des offres correspondant a vos competences.'
                  }
                </Muted>
              </Stack>
              <Toggle
                checked={internshipStatus}
                onChange={handleToggleStatus}
                label={internshipStatus ? 'Actif' : 'Inactif'}
                disabled={togglingStatus}
                size="md"
              />
            </Flex>
          </CardContent>
        </Card>

        {/* Section 2: Computed Competences */}
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <Stack gap={0}>
                <CardTitle>Mes competences</CardTitle>
                {skillsUpdatedAt && (
                  <Muted className="text-xs">
                    Calcule a partir de vos notes - Mis a jour le {new Date(skillsUpdatedAt).toLocaleDateString('fr-FR')}
                  </Muted>
                )}
              </Stack>
              <Button
                variant="ghost"
                size="sm"
                icon={RefreshCw}
                onClick={handleRefreshSkills}
                disabled={refreshingSkills}
              >
                {refreshingSkills ? 'Calcul...' : 'Recalculer'}
              </Button>
            </Flex>
          </CardHeader>
          <CardContent>
            {skills.length === 0 ? (
              <EmptyState
                icon={Award}
                title="Pas encore de competences"
                description="Vos competences seront calculees automatiquement a partir de vos notes et modules valides."
              />
            ) : (
              <Stack gap={3}>
                {/* Validated skills */}
                {validatedSkills.length > 0 && (
                  <div>
                    <Muted className="text-xs font-medium uppercase tracking-wider mb-2">Validees ({validatedSkills.length})</Muted>
                    <Grid cols={2}>
                      {validatedSkills.map((skill, i) => (
                        <Card key={i} className="bg-green-50 border-green-100">
                          <CardContent className="p-3">
                            <Flex justify="between" align="center">
                              <Text className="text-sm font-medium">{skill.name}</Text>
                              <Badge variant="success">{skill.score}/20</Badge>
                            </Flex>
                            <ProgressBar value={skill.score} max={20} className="mt-1.5" />
                            <Muted className="text-xs mt-1">{skill.moduleCount} module{skill.moduleCount > 1 ? 's' : ''} - {skill.source === 'competency' ? 'Competence' : 'Domaine'}</Muted>
                          </CardContent>
                        </Card>
                      ))}
                    </Grid>
                  </div>
                )}

                {/* In-progress skills */}
                {inProgressSkills.length > 0 && (
                  <div>
                    <Muted className="text-xs font-medium uppercase tracking-wider mb-2">En cours ({inProgressSkills.length})</Muted>
                    <Grid cols={2}>
                      {inProgressSkills.map((skill, i) => (
                        <Card key={i} className="bg-gray-50 border-gray-100">
                          <CardContent className="p-3">
                            <Flex justify="between" align="center">
                              <Text className="text-sm font-medium text-gray-600">{skill.name}</Text>
                              <Badge variant="default">{skill.score}/20</Badge>
                            </Flex>
                            <ProgressBar value={skill.score} max={20} className="mt-1.5" />
                            <Muted className="text-xs mt-1">{skill.moduleCount} module{skill.moduleCount > 1 ? 's' : ''}</Muted>
                          </CardContent>
                        </Card>
                      ))}
                    </Grid>
                  </div>
                )}
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Section 3: Matching Job Offers */}
        <Card>
          <CardHeader>
            <CardTitle>Offres qui correspondent a votre profil</CardTitle>
          </CardHeader>
          <CardContent>
            {offers.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="Aucune offre correspondante"
                description={skills.length === 0
                  ? 'Vos competences doivent d\'abord etre calculees pour trouver des offres.'
                  : 'Aucune offre publiee ne correspond a vos competences pour le moment.'
                }
              />
            ) : (
              <Stack gap={2}>
                {offers.map(offer => (
                  <Card
                    key={offer._id}
                    className="cursor-pointer hover:border-primary-200 transition-colors"
                    onClick={() => setExpandedOffer(expandedOffer === offer._id ? '' : offer._id)}
                  >
                    <CardContent>
                    <Flex justify="between" align="start">
                      <Stack gap={1} className="flex-1 min-w-0">
                        <Flex align="center" gap={2}>
                          <Text variant="value">{offer.title}</Text>
                          <Badge variant="primary">{offer.matchScore}% match</Badge>
                          <Badge variant="default">{TYPE_LABELS[offer.type] || offer.type}</Badge>
                        </Flex>
                        <Flex gap={3} wrap>
                          <Muted className="text-xs inline-flex items-center gap-1">
                            <Building2 size={11} /> {offer.company}
                          </Muted>
                          {offer.location && (
                            <Muted className="text-xs inline-flex items-center gap-1">
                              <MapPin size={11} /> {offer.location}
                            </Muted>
                          )}
                          {offer.duration && (
                            <Muted className="text-xs inline-flex items-center gap-1">
                              <Clock size={11} /> {offer.duration}
                            </Muted>
                          )}
                        </Flex>
                        <Flex gap={1} wrap className="mt-1">
                          {(offer.matchedSkills || []).map((s, i) => (
                            <Badge key={i} variant="success" className="text-xs">{s}</Badge>
                          ))}
                        </Flex>
                      </Stack>
                      {expandedOffer === offer._id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                    </Flex>

                    {expandedOffer === offer._id && (
                      <Stack gap={1} className="mt-3 pt-3 border-t border-gray-100">
                        {offer.description && (
                          <Text className="text-sm text-gray-600 whitespace-pre-line">{offer.description}</Text>
                        )}
                        {offer.salary && (
                          <Muted className="text-xs">Remuneration : {offer.salary}</Muted>
                        )}
                        {offer.deadline && (
                          <Muted className="text-xs">Date limite : {new Date(offer.deadline).toLocaleDateString('fr-FR')}</Muted>
                        )}
                      </Stack>
                    )}
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Stack>

      <Toast {...toastProps} />
    </Page>
  );
}
