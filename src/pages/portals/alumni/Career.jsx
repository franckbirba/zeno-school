/**
 * Alumni Portal - Career Page (skills + matching job offers)
 * Reuses the same pattern as StudentCareer but for alumni's manual skills.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, Clock, Building2, ChevronDown, ChevronUp } from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Text, Muted, Badge, Button, EmptyState,
  LoadingSpinner, Toast, useToast,
} from '../../../components/ui';

const TYPE_LABELS = { internship: 'Stage', alternance: 'Alternance', cdi: 'CDI', cdd: 'CDD', freelance: 'Freelance' };

export default function AlumniCareer() {
  const navigate = useNavigate();
  const { toast, showToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    apiService.get('/alumni-portal/matching-offers')
      .then(data => setOffers(data.offers || []))
      .catch(() => showToast('Erreur de chargement', 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <Page fillHeight><Flex justify="center" align="center" className="h-full"><LoadingSpinner size="lg" /></Flex></Page>;
  }

  return (
    <Page>
      <PageHeader
        title="Opportunites"
        subtitle={`${offers.length} offre${offers.length !== 1 ? 's' : ''} correspondent a vos competences`}
      />

      {offers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Aucune offre correspondante"
          description="Ajoutez des competences dans votre profil pour trouver des offres correspondantes."
          action={<Button variant="primary" onClick={() => navigate('/alumni-portal/profile')}>Completer mon profil</Button>}
        />
      ) : (
        <Stack gap={2}>
          {offers.map(offer => (
            <Card
              key={offer._id}
              className="cursor-pointer hover:border-primary-200 transition-colors"
              onClick={() => setExpanded(expanded === offer._id ? null : offer._id)}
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
                      <Muted className="text-xs inline-flex items-center gap-1"><Building2 size={11} /> {offer.company}</Muted>
                      {offer.location && <Muted className="text-xs inline-flex items-center gap-1"><MapPin size={11} /> {offer.location}</Muted>}
                      {offer.duration && <Muted className="text-xs inline-flex items-center gap-1"><Clock size={11} /> {offer.duration}</Muted>}
                    </Flex>
                    <Flex gap={1} wrap className="mt-1">
                      {offer.matchedSkills.map((s, i) => <Badge key={i} variant="success" className="text-xs">{s}</Badge>)}
                    </Flex>
                  </Stack>
                  {expanded === offer._id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </Flex>
                {expanded === offer._id && (
                  <Stack gap={1} className="mt-3 pt-3 border-t border-gray-100">
                    {offer.description && <Text className="text-sm text-gray-600 whitespace-pre-line">{offer.description}</Text>}
                    {offer.salary && <Muted className="text-xs">Remuneration : {offer.salary}</Muted>}
                    {offer.deadline && <Muted className="text-xs">Date limite : {new Date(offer.deadline).toLocaleDateString('fr-FR')}</Muted>}
                  </Stack>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {toast && <Toast {...toast} />}
    </Page>
  );
}
