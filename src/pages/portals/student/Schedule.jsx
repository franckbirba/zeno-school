/**
 * Student Portal - Schedule Page
 */

import React from 'react';
import { CalendarCheck } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function StudentSchedule() {
  return (
    <Page>
      <PageHeader
        title="Mon Emploi du Temps"
        subtitle="Planning hebdomadaire de vos cours"
      />

      <EmptyState
        icon={CalendarCheck}
        title="Emploi du temps non disponible"
        description="La fonctionnalité d'emploi du temps sera bientôt disponible"
      />
    </Page>
  );
}
