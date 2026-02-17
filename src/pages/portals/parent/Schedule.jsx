/**
 * Parent Portal - Schedule Page
 */

import React from 'react';
import { CalendarCheck } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function ParentSchedule() {
  return (
    <Page>
      <PageHeader
        title="Emploi du temps"
        subtitle="Planning hebdomadaire de votre enfant"
      />

      <EmptyState
        icon={CalendarCheck}
        title="Sélectionnez un enfant"
        description="Veuillez d'abord sélectionner un enfant depuis le tableau de bord"
      />
    </Page>
  );
}
