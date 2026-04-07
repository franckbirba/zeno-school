/**
 * Student Portal - Documents Page
 *
 * Shows student documents: contracts, certificates, course materials.
 * Displays demo data when no API data is available.
 */

import React, { useMemo } from 'react';
import { FileText, File, FolderOpen, Calendar } from 'lucide-react';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  DataTable,
  Badge,
  EmptyState,
  StatsGrid,
  StatCard,
} from '../../../components/ui';

// Demo documents when no API data is available
const DEMO_DOCUMENTS = [
  { id: 1, name: 'Contrat de scolarite 2025-2026',      category: 'administratif', type: 'PDF', size: '245 Ko', date: '2025-09-01', status: 'signe' },
  { id: 2, name: 'Reglement interieur',                  category: 'administratif', type: 'PDF', size: '180 Ko', date: '2025-09-01', status: 'lu' },
  { id: 3, name: 'Attestation de scolarite',             category: 'administratif', type: 'PDF', size: '95 Ko',  date: '2025-10-15', status: 'disponible' },
  { id: 4, name: 'Bulletin S1 - Tek1',                   category: 'academique',    type: 'PDF', size: '320 Ko', date: '2026-01-20', status: 'disponible' },
  { id: 5, name: 'Support - Algorithmique C',            category: 'cours',         type: 'PDF', size: '1.2 Mo', date: '2025-09-15', status: 'disponible' },
  { id: 6, name: 'Support - Introduction Unix & Shell',  category: 'cours',         type: 'PDF', size: '890 Ko', date: '2025-09-20', status: 'disponible' },
  { id: 7, name: 'Guide du projet Hub',                  category: 'cours',         type: 'PDF', size: '450 Ko', date: '2025-10-01', status: 'disponible' },
  { id: 8, name: 'Convention de stage (modele)',          category: 'stage',         type: 'DOCX', size: '78 Ko', date: '2026-02-01', status: 'disponible' },
  { id: 9, name: 'Certificat de reussite - Module C',    category: 'academique',    type: 'PDF', size: '110 Ko', date: '2026-01-15', status: 'disponible' },
  { id: 10, name: 'Planning examens S2',                 category: 'academique',    type: 'PDF', size: '56 Ko',  date: '2026-03-01', status: 'disponible' },
];

const CATEGORY_CONFIG = {
  administratif: { label: 'Administratif', variant: 'primary' },
  academique:    { label: 'Academique',    variant: 'info' },
  cours:         { label: 'Cours',         variant: 'success' },
  stage:         { label: 'Stage',         variant: 'warning' },
};

const STATUS_CONFIG = {
  disponible: { label: 'Disponible', variant: 'success' },
  signe:      { label: 'Signe',      variant: 'primary' },
  lu:         { label: 'Lu',         variant: 'default' },
  nouveau:    { label: 'Nouveau',    variant: 'info' },
};

export default function StudentDocuments() {
  // Demo documents — will be replaced by API data when documents endpoint is available
  const documents = DEMO_DOCUMENTS;

  const stats = useMemo(() => {
    const cats = {};
    documents.forEach(d => {
      const cat = d.category || 'autre';
      cats[cat] = (cats[cat] || 0) + 1;
    });
    return cats;
  }, [documents]);

  const columns = [
    {
      key: 'name',
      label: 'Document',
      width: '40%',
      render: (value, row) => (
        <span className="flex items-center gap-2">
          <FileText size={14} className="text-[var(--text-tertiary)] shrink-0" />
          <span className="font-medium text-sm">{value}</span>
        </span>
      ),
    },
    {
      key: 'category',
      label: 'Categorie',
      width: '15%',
      render: (value) => {
        const config = CATEGORY_CONFIG[value] || { label: value, variant: 'default' };
        return <Badge variant={config.variant}>{config.label}</Badge>;
      },
    },
    {
      key: 'type',
      label: 'Type',
      width: '10%',
      align: 'center',
    },
    {
      key: 'size',
      label: 'Taille',
      width: '10%',
      align: 'right',
    },
    {
      key: 'date',
      label: 'Date',
      width: '15%',
      render: (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '-',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      align: 'center',
      render: (value) => {
        const config = STATUS_CONFIG[value] || { label: value || 'N/A', variant: 'default' };
        return <Badge variant={config.variant}>{config.label}</Badge>;
      },
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Mes Documents"
        subtitle={`${documents.length} document(s) disponible(s)`}
      />

      <StatsGrid cols={4}>
        <StatCard
          label="Total Documents"
          value={documents.length}
          icon={FileText}
          variant="primary"
        />
        <StatCard
          label="Administratif"
          value={stats.administratif || 0}
          icon={FolderOpen}
          variant="info"
        />
        <StatCard
          label="Cours"
          value={stats.cours || 0}
          icon={File}
          variant="success"
        />
        <StatCard
          label="Academique"
          value={stats.academique || 0}
          icon={Calendar}
          variant="warning"
        />
      </StatsGrid>

      <Card>
        <CardHeader>
          <CardTitle>Tous les documents</CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Aucun document"
              description="Vous n'avez pas encore de documents disponibles"
              compact
            />
          ) : (
            <DataTable
              data={documents}
              columns={columns}
            />
          )}
        </CardContent>
      </Card>
    </Page>
  );
}
