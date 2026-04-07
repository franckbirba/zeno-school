/**
 * Alumni Portal - Dashboard
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Users, Award, Share2, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  StatsGrid, StatCard, Stack, Flex, Text, Muted, Badge, Button,
  LoadingSpinner, Toggle, Code,
} from '../../../components/ui';

export default function AlumniDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [referralStats, setReferralStats] = useState(null);
  const [matchingOffers, setMatchingOffers] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [p, r, o] = await Promise.all([
          apiService.get('/alumni-portal/profile').catch(() => null),
          apiService.get('/alumni-portal/referral-stats').catch(() => null),
          apiService.get('/alumni-portal/matching-offers').catch(() => ({ totalOffers: 0 })),
        ]);
        if (p) setProfile(p);
        setReferralStats(r);
        setMatchingOffers(o);
      } catch {
        // Errors handled by individual .catch() above
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleToggleJobSearch = async () => {
    try {
      const result = await apiService.put('/alumni-portal/profile', { jobSearchStatus: !profile.jobSearchStatus });
      setProfile(prev => ({ ...prev, jobSearchStatus: result.jobSearchStatus }));
    } catch (error) {
      console.error('Error toggling job search:', error);
    }
  };

  if (loading) {
    return <Page fillHeight><Flex justify="center" align="center" className="h-full"><LoadingSpinner size="lg" /></Flex></Page>;
  }

  return (
    <Page>
      <PageHeader
        title={`Bienvenue, ${profile?.firstName || user?.firstName || 'Alumni'}`}
        subtitle="Espace Alumni — Votre reseau, vos opportunites"
      />

      {/* Quick Stats */}
      <StatsGrid cols={4}>
        <StatCard label="Offres compatibles" value={matchingOffers?.totalOffers || 0} icon={Briefcase} variant="primary" />
        <StatCard label="Competences" value={(profile?.skills || []).length} icon={Award} variant="info" />
        <StatCard label="Experiences" value={(profile?.experiences || []).length} icon={Users} variant="success" />
        <StatCard label="Filleuls inscrits" value={referralStats?.totalEnrolled || 0} icon={Share2} variant="warning" />
      </StatsGrid>

      {/* Status toggles */}
      <Card>
        <CardContent>
          <Flex justify="between" align="center" gap={4}>
            <Stack gap={1} className="flex-1">
              <Flex align="center" gap={3}>
                <Stack gap={0}>
                  <Text variant="value">Recherche d'emploi</Text>
                  <Muted className="text-xs">Rend votre profil visible aux entreprises partenaires</Muted>
                </Stack>
                <Toggle checked={profile?.jobSearchStatus || false} onChange={handleToggleJobSearch} />
              </Flex>
            </Stack>
            <Stack gap={0} className="text-right">
              <Muted className="text-xs">Mentor</Muted>
              <Badge variant={profile?.isMentor ? 'success' : 'default'}>{profile?.isMentor ? 'Actif' : 'Inactif'}</Badge>
            </Stack>
          </Flex>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader><CardTitle>Actions rapides</CardTitle></CardHeader>
        <CardContent>
          <Flex gap={3} wrap>
            <Button variant="primary" icon={Briefcase} onClick={() => navigate('/alumni-portal/career')}>
              Voir les offres
            </Button>
            <Button variant="secondary" icon={Users} onClick={() => navigate('/alumni-portal/network')}>
              Reseau Alumni
            </Button>
            <Button variant="secondary" icon={ChevronRight} onClick={() => navigate('/alumni-portal/profile')}>
              Mon profil
            </Button>
          </Flex>
        </CardContent>
      </Card>

      {/* Referral Code */}
      {referralStats?.referralCode && (
        <Card>
          <CardHeader><CardTitle>Code de parrainage</CardTitle></CardHeader>
          <CardContent>
            <Flex align="center" gap={3}>
              <Code className="px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg text-lg font-bold">
                {referralStats.referralCode}
              </Code>
              <Muted className="text-sm">
                {referralStats.totalReferred} filleul{referralStats.totalReferred !== 1 ? 's' : ''} · {referralStats.totalEnrolled} inscrit{referralStats.totalEnrolled !== 1 ? 's' : ''}
              </Muted>
            </Flex>
          </CardContent>
        </Card>
      )}
    </Page>
  );
}
