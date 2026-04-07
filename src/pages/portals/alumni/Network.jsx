/**
 * Alumni Portal - Network Page (browse other alumni)
 *
 * UX-compliant:
 * - Search registered with datasetUIStore (Header renders the search field)
 * - Mentors filter synced to URL via useURLFilter
 * - No inline search form
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Linkedin, Award } from 'lucide-react';
import apiService from '../../../services/apiService';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import {
  Page, PageHeader, Card, CardContent,
  Stack, Flex, Grid, Text, Muted, Badge, Button, EmptyState,
  LoadingSpinner, ResultsCount,
} from '../../../components/ui';

export default function AlumniNetwork() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // URL-synced state
  const search = searchParams.get('q') || '';
  const mentorsOnly = searchParams.get('mentors') === 'true';

  const { register, update, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  // Toggle mentors filter via URL
  const toggleMentors = useCallback(() => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      if (mentorsOnly) {
        newParams.delete('mentors');
      } else {
        newParams.set('mentors', 'true');
      }
      return newParams;
    }, { replace: true });
  }, [mentorsOnly, setSearchParams]);

  // Register with datasetUIStore for Header search
  useEffect(() => {
    registeredRef.current = true;
    register({
      config: {
        label: 'Alumni',
        search: { placeholder: 'Rechercher par nom, entreprise, poste...' },
        views: [],
        actions: {
          header: [],
        },
      },
      filterConfigs: [],
      totalCount: 0,
      filteredCount: 0,
      headerExtra: (
        <Button
          variant={mentorsOnly ? 'primary' : 'ghost'}
          size="sm"
          icon={Award}
          onClick={toggleMentors}
        >
          Mentors
        </Button>
      ),
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []); // register on mount only

  // Update headerExtra when mentorsOnly changes
  useEffect(() => {
    if (!registeredRef.current) return;
    update({
      totalCount: alumni.length,
      filteredCount: alumni.length,
      headerExtra: (
        <Button
          variant={mentorsOnly ? 'primary' : 'ghost'}
          size="sm"
          icon={Award}
          onClick={toggleMentors}
        >
          Mentors
        </Button>
      ),
    });
  }, [mentorsOnly, alumni.length, toggleMentors, update]);

  // Fetch network data (server-side search)
  const fetchNetwork = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (mentorsOnly) params.set('isMentor', 'true');
      const data = await apiService.get(`/alumni-portal/network?${params}`);
      setAlumni(Array.isArray(data) ? data : []);
    } catch { setAlumni([]); }
    finally { setLoading(false); }
  }, [search, mentorsOnly]);

  useEffect(() => { fetchNetwork(); }, [fetchNetwork]);

  return (
    <Page>
      <PageHeader
        title="Reseau Alumni"
        subtitle={`${alumni.length} membre${alumni.length !== 1 ? 's' : ''}`}
      />

      {loading ? (
        <Flex justify="center" className="py-12"><LoadingSpinner size="lg" /></Flex>
      ) : alumni.length === 0 ? (
        <EmptyState icon={Users} title="Aucun resultat" description="Essayez une autre recherche." />
      ) : (
        <Grid cols={2}>
          {alumni.map(a => (
            <Card key={a._id}>
              <CardContent>
                <Stack gap={2}>
                  <Flex justify="between" align="start">
                    <Stack gap={0}>
                      <Flex align="center" gap={2}>
                        <Text variant="value">{a.firstName} {a.lastName}</Text>
                        {a.isMentor && <Badge variant="success">Mentor</Badge>}
                      </Flex>
                      <Muted className="text-xs">
                        {[a.currentPosition, a.company].filter(Boolean).join(' · ')}
                      </Muted>
                      <Muted className="text-xs">
                        {[a.location, a.country].filter(Boolean).join(', ')}
                        {a.graduationYear && ` · Promo ${a.graduationYear}`}
                      </Muted>
                    </Stack>
                    {a.linkedin && (
                      <a href={a.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700">
                        <Linkedin size={18} />
                      </a>
                    )}
                  </Flex>
                  {(a.skills || []).length > 0 && (
                    <Flex gap={1} wrap>
                      {a.skills.slice(0, 6).map((s, i) => <Badge key={i} variant="info" className="text-xs">{s}</Badge>)}
                      {a.skills.length > 6 && <Muted className="text-xs">+{a.skills.length - 6}</Muted>}
                    </Flex>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Grid>
      )}
    </Page>
  );
}
