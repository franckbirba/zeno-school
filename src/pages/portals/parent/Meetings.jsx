/**
 * Parent Portal - Meetings Page
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus } from 'lucide-react';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  EmptyState,
  Flex
} from '../../../components/ui';

export default function ParentMeetings() {
  const navigate = useNavigate();

  return (
    <Page>
      <PageHeader
        title="Rendez-vous"
        subtitle="Demandes de rendez-vous avec le staff pédagogique"
        action={
          <Button
            variant="primary-solid"
            icon={Plus}
            onClick={() => navigate('/parent-portal/meetings/new')}
          >
            Nouvelle demande
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Mes demandes de rendez-vous</CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={Calendar}
            title="Aucune demande"
            description="Vous n'avez pas encore de demandes de rendez-vous"
            compact
          />
        </CardContent>
      </Card>
    </Page>
  );
}
