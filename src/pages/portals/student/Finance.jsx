/**
 * Student Portal - Finance Page
 */

import React from 'react';
import { DollarSign } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  DataTable,
  EmptyState,
  Badge
} from '../../../components/ui';

export default function StudentFinance() {
  const { user } = useAuthStore();
  const { students, payments } = useApiStore();

  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];
  const studentPayments = payments.filter(p => p.studentId === student?.id || p.studentId === student?._id);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      width: '20%',
      render: (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '-',
    },
    {
      key: 'amount',
      label: 'Montant',
      width: '20%',
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'method',
      label: 'Méthode',
      width: '20%',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '20%',
      align: 'center',
      render: (value) => {
        const variants = {
          paid: 'success',
          validated: 'success',
          pending: 'warning',
          failed: 'danger',
          rejected: 'danger',
        };
        const labels = {
          paid: 'Payé',
          validated: 'Validé',
          pending: 'En attente',
          failed: 'Échoué',
          rejected: 'Rejeté',
        };
        return <Badge variant={variants[value] || 'default'}>{labels[value] || value}</Badge>;
      },
    },
    {
      key: 'description',
      label: 'Description',
      width: '20%',
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Mes Paiements"
        subtitle="Historique de vos paiements et frais de scolarité"
      />

      <Card>
        <CardHeader>
          <CardTitle>Historique des paiements</CardTitle>
        </CardHeader>
        <CardContent>
          {studentPayments.length === 0 ? (
            <EmptyState
              icon={DollarSign}
              title="Aucun paiement"
              description="Vous n'avez pas encore de paiements enregistrés"
              compact
            />
          ) : (
            <DataTable
              data={studentPayments}
              columns={columns}
            />
          )}
        </CardContent>
      </Card>
    </Page>
  );
}
