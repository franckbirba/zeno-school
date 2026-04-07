/**
 * Parent Portal - Dashboard Page
 */

import React, { useState, useEffect } from 'react';
import { Users, Award, Calendar, DollarSign } from 'lucide-react';
import apiService from '../../../services/apiService';
import { useURLState } from '../../../hooks/useURLState';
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
  Badge,
  Text,
  Muted,
  Button,
  EmptyState,
  LoadingSpinner
} from '../../../components/ui';

export default function ParentDashboard() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  // URL-synced child selection
  const [selectedChildId, setSelectedChildId] = useURLState('child', '');

  useEffect(() => {
    const fetchChildren = async () => {
      setLoading(true);
      try {
        const myChildren = await apiService.get('/parent-portal/children').catch(() => []) || [];
        setChildren(myChildren);
        // Auto-select first child if none selected via URL
        if (myChildren.length > 0 && !selectedChildId) {
          setSelectedChildId(myChildren[0]._id);
        }
      } catch (error) {
        console.error('Error fetching children:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchChildren();
  }, [selectedChildId, setSelectedChildId]);

  const selectedChild = children.find(c => c._id === selectedChildId) || children[0] || null;

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  if (children.length === 0) {
    return (
      <Page fillHeight>
        <EmptyState
          icon={Users}
          title="Aucun enfant trouvé"
          description="Aucun étudiant n'est associé à votre compte parent"
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Bienvenue au Portail Parents"
        subtitle={`${children.length} enfant(s) scolarisé(s)`}
      />

      {/* Child Selector */}
      {children.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Sélectionner un enfant</CardTitle>
          </CardHeader>
          <CardContent>
            <Flex gap={2} wrap>
              {children.map(child => (
                <Button
                  key={child._id}
                  variant={selectedChild?._id === child._id ? 'primary-solid' : 'secondary'}
                  onClick={() => setSelectedChildId(child._id)}
                >
                  {child.firstName} {child.lastName}
                </Button>
              ))}
            </Flex>
          </CardContent>
        </Card>
      )}

      {/* Selected Child Info */}
      {selectedChild && (
        <>
          <Card>
            <CardContent>
              <Stack gap={2}>
                <Flex justify="between" align="start">
                  <Stack gap={1}>
                    <Text variant="value">
                      {selectedChild.firstName} {selectedChild.lastName}
                    </Text>
                    <Muted>{selectedChild.email}</Muted>
                  </Stack>
                  <Badge variant="primary">{selectedChild.promoName || 'Non assigné'}</Badge>
                </Flex>
                {selectedChild.phone && (
                  <Muted className="text-sm">{selectedChild.phone}</Muted>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Stats (placeholders) */}
          <StatsGrid cols={4}>
            <StatCard
              label="Moyenne Générale"
              value="0.00"
              suffix="/20"
              icon={Award}
              variant="primary"
            />
            <StatCard
              label="Taux de Présence"
              value="0"
              suffix="%"
              icon={Calendar}
              variant="success"
            />
            <StatCard
              label="Modules Actifs"
              value="0"
              icon={Users}
              variant="info"
            />
            <StatCard
              label="Solde Restant"
              value="0"
              suffix=" FCFA"
              icon={DollarSign}
              variant="warning"
            />
          </StatsGrid>
        </>
      )}
    </Page>
  );
}
