import React from 'react';
import { Route, ArrowRightLeft, Users, Shield } from 'lucide-react';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardDescription, CardContent,
  Grid, Stack, Flex, Divider,
  Tabs, Tab, TabPanel,
  DataTable, VerticalStepper,
  Badge, StatusBadge, Text, Strong, Caption
} from '../../components/ui';
import { useURLTab } from '../../hooks/useURLState';

// --- Journey Stages ---

const JOURNEY_STEPS = [
  {
    label: '1. Inconnu — Visiteur anonyme',
    description: 'Proprietaire : Marketing. Outils : GA4, GTM, site web. Le visiteur navigue sur le site sans etre identifie. Tracking via cookies et UTM. CRM : inactif. ERP : inactif.',
  },
  {
    label: '2. Lead — Premier contact',
    description: 'Proprietaire : Marketing. Outils : Formulaire, Sarbacane, CRM Zeno. Le visiteur remplit un formulaire ou s\'inscrit a un evenement. Creation du lead dans le CRM avec attribution source. CRM : actif. ERP : inactif.',
  },
  {
    label: '3. Prospect — Lead qualifie',
    description: 'Proprietaire : Marketing + Admissions. Outils : CRM Zeno, Lead Scoring. Le lead est qualifie par scoring automatique (profil + engagement + source). Sequences de nurturing activees. CRM : actif. ERP : inactif.',
  },
  {
    label: '4. Candidat — Dossier soumis',
    description: 'Proprietaire : Admissions. Outils : CRM Zeno, Fillout. Le prospect soumet sa candidature complete. Dossier en cours d\'evaluation par l\'equipe admissions. CRM : actif. ERP : inactif.',
  },
  {
    label: '5. Admis — Decision favorable',
    description: 'Proprietaire : Admissions. Outils : CRM Zeno, Email. Decision d\'admission communiquee. Lettre d\'admission envoyee. Debut du processus d\'inscription. CRM : actif. ERP : pre-creation.',
  },
  {
    label: '6. Inscrit — Paiement et contrat',
    description: 'Proprietaire : Admissions + Campus. Outils : ERP Zeno, CRM Zeno. Paiement des frais de scolarite et signature du contrat. Handoff CRM → ERP. Dossier etudiant cree dans l\'ERP. CRM : archive. ERP : actif.',
  },
  {
    label: '7. Etudiant — En formation',
    description: 'Proprietaire : Campus (Pedagogie). Outils : ERP Zeno, Portail etudiant. Suivi pedagogique, notes, assiduite, stages. L\'etudiant accede a son portail. CRM : archive. ERP : actif.',
  },
  {
    label: '8. Alumni — Diplome',
    description: 'Proprietaire : Campus + Marketing. Outils : ERP Zeno, CRM Alumni. Suivi post-diplome, reseau alumni, mentorat, evenements. Donnees consolidees pour le reporting et les temoignages. CRM : reactif (alumni). ERP : archive.',
  },
];

// --- Ownership Table ---

const OWNERSHIP_DATA = [
  { id: 1, phase: 'Inconnu', owner: 'Marketing', tool: 'GA4 / GTM', crm: false, erp: false },
  { id: 2, phase: 'Lead', owner: 'Marketing', tool: 'CRM Zeno + Sarbacane', crm: true, erp: false },
  { id: 3, phase: 'Prospect', owner: 'Marketing + Admissions', tool: 'CRM Zeno + Scoring', crm: true, erp: false },
  { id: 4, phase: 'Candidat', owner: 'Admissions', tool: 'CRM Zeno + Fillout', crm: true, erp: false },
  { id: 5, phase: 'Admis', owner: 'Admissions', tool: 'CRM Zeno + Email', crm: true, erp: false },
  { id: 6, phase: 'Inscrit', owner: 'Admissions + Campus', tool: 'ERP Zeno', crm: false, erp: true },
  { id: 7, phase: 'Etudiant', owner: 'Campus', tool: 'ERP Zeno + Portail', crm: false, erp: true },
  { id: 8, phase: 'Alumni', owner: 'Campus + Marketing', tool: 'CRM Alumni + ERP', crm: true, erp: true },
];

const OWNERSHIP_COLUMNS = [
  { key: 'phase', label: 'Phase', render: (v) => <Strong>{v}</Strong> },
  {
    key: 'owner', label: 'Proprietaire',
    render: (v) => {
      const variant = (v || '').includes('Marketing') ? 'info' :
        (v || '').includes('Admissions') ? 'warning' : 'success';
      return <Badge variant={variant}>{v}</Badge>;
    }
  },
  { key: 'tool', label: 'Outil principal', render: (v) => <Text>{v}</Text> },
  {
    key: 'crm', label: 'CRM actif',
    render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Oui' : 'Non'}</Badge>
  },
  {
    key: 'erp', label: 'ERP actif',
    render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Oui' : 'Non'}</Badge>
  },
];

// --- Handoff Points ---

const HANDOFFS = [
  {
    title: 'Marketing CRM → Admissions CRM',
    trigger: 'Le lead atteint un score de qualification >= 70 ou soumet une candidature',
    from: 'Marketing',
    to: 'Admissions',
    actions: [
      'Notification automatique a l\'equipe Admissions',
      'Changement de proprietaire dans le CRM',
      'Historique marketing (source, engagement, interactions) transfere',
      'Sequences de nurturing marketing desactivees',
      'Sequences admissions activees (relances candidature, preparation entretien)',
    ],
    fields: 'Nom, email, telephone, source UTM, score, historique interactions, date premier contact',
  },
  {
    title: 'Admissions CRM → ERP Zeno',
    trigger: 'Le candidat est admis et confirme son inscription (paiement initial recu)',
    from: 'Admissions',
    to: 'Campus',
    actions: [
      'Webhook CRM → ERP declenche',
      'Creation du dossier etudiant dans l\'ERP',
      'Attribution promotion et groupe',
      'Generation du contrat d\'inscription',
      'Activation du suivi financier (echeancier)',
      'Lead archive dans le CRM (statut : converti)',
    ],
    fields: 'Identite complete, promotion, programme, modalite de paiement, documents, decision d\'admission',
  },
  {
    title: 'ERP Zeno → CRM Alumni',
    trigger: 'L\'etudiant est diplome ou termine son parcours',
    from: 'Campus',
    to: 'Marketing + Campus',
    actions: [
      'Statut etudiant → Alumni dans l\'ERP',
      'Creation / mise a jour du profil dans le CRM Alumni',
      'Invitation au reseau Alumni',
      'Ajout aux listes de diffusion temoignages et evenements',
      'Activation du suivi post-diplome (emploi, mentorat)',
    ],
    fields: 'Diplome obtenu, specialisation, promotion, entreprise actuelle, coordonnees, consentement communication',
  },
];

// --- Shared Data Fields ---

const SHARED_FIELDS = [
  { id: 1, field: 'Nom complet', crm: true, erp: true, notes: 'Synchronise dans les deux sens' },
  { id: 2, field: 'Email', crm: true, erp: true, notes: 'Cle de deduplication' },
  { id: 3, field: 'Telephone', crm: true, erp: true, notes: 'Synchronise CRM → ERP' },
  { id: 4, field: 'Source UTM', crm: true, erp: false, notes: 'CRM uniquement, pour attribution' },
  { id: 5, field: 'Lead Score', crm: true, erp: false, notes: 'CRM uniquement, calcule automatiquement' },
  { id: 6, field: 'Statut pipeline', crm: true, erp: false, notes: 'CRM uniquement (Lead → Admis)' },
  { id: 7, field: 'Historique interactions', crm: true, erp: false, notes: 'Emails, appels, evenements dans le CRM' },
  { id: 8, field: 'Promotion', crm: false, erp: true, notes: 'ERP uniquement, attribue a l\'inscription' },
  { id: 9, field: 'Programme', crm: false, erp: true, notes: 'ERP uniquement' },
  { id: 10, field: 'Notes et resultats', crm: false, erp: true, notes: 'ERP uniquement, donnees pedagogiques' },
  { id: 11, field: 'Assiduite', crm: false, erp: true, notes: 'ERP uniquement, suivi quotidien' },
  { id: 12, field: 'Paiements', crm: false, erp: true, notes: 'ERP uniquement, echeancier et encaissements' },
  { id: 13, field: 'Decision admission', crm: true, erp: true, notes: 'Generee dans CRM, copiee dans ERP' },
  { id: 14, field: 'Documents (CNI, diplome)', crm: true, erp: true, notes: 'Uploades dans CRM, transferes a l\'ERP' },
];

const SHARED_FIELDS_COLUMNS = [
  { key: 'field', label: 'Champ', render: (v) => <Strong>{v}</Strong> },
  {
    key: 'crm', label: 'CRM',
    render: (v) => <Badge variant={v ? 'info' : 'default'}>{v ? '✓' : '—'}</Badge>
  },
  {
    key: 'erp', label: 'ERP',
    render: (v) => <Badge variant={v ? 'success' : 'default'}>{v ? '✓' : '—'}</Badge>
  },
  { key: 'notes', label: 'Notes', render: (v) => <Caption>{v}</Caption> },
];

// --- Sync Flow Steps ---

const SYNC_STEPS = [
  { label: '1. Declencheur', description: 'Un evenement dans le CRM declenche le webhook (ex: statut passe a "Admis + paiement recu").' },
  { label: '2. Validation', description: 'Le webhook verifie les champs obligatoires : identite, email, promotion, programme, decision.' },
  { label: '3. Deduplication', description: 'Recherche dans l\'ERP par email. Si le dossier existe deja, mise a jour. Sinon, creation.' },
  { label: '4. Transfert des donnees', description: 'Les champs mappes sont copies du CRM vers l\'ERP : identite, contact, documents, decision, promotion.' },
  { label: '5. Confirmation', description: 'L\'ERP renvoie un accusé de reception au CRM. Le statut CRM passe a "Converti". Log de synchronisation cree.' },
  { label: '6. Notification', description: 'Email de confirmation envoye a l\'etudiant. Notification a l\'equipe campus. Tableau de bord mis a jour.' },
];

export default function MarketingUnifiedJourney() {
  const [tab, setTab] = useURLTab('parcours');

  return (
    <Page>
      <PageHeader
        title="Parcours unifie"
        subtitle="Du visiteur anonyme a l'alumni : le parcours complet avec proprietaires et points de handoff"
      />

      <Tabs value={tab} onChange={setTab}>
        <Tab value="parcours" icon={Route}>Parcours</Tab>
        <Tab value="ownership" icon={Users}>Ownership</Tab>
        <Tab value="handoff" icon={ArrowRightLeft}>Handoff</Tab>
      </Tabs>

      {/* Parcours Tab */}
      <TabPanel value="parcours" activeValue={tab}>
        <Stack gap={6}>
          <Card>
            <CardHeader>
              <CardTitle>Les 8 etapes du parcours Prospect → Alumni</CardTitle>
              <CardDescription>
                Chaque etape indique le proprietaire, les outils utilises et l'etat des systemes CRM/ERP
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VerticalStepper
                steps={JOURNEY_STEPS}
                currentStep={8}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Legende des systemes</CardTitle>
            </CardHeader>
            <CardContent>
              <Flex gap={4} wrap>
                <Flex gap={2}>
                  <Badge variant="info">Marketing</Badge>
                  <Text>Acquisition et nurturing</Text>
                </Flex>
                <Flex gap={2}>
                  <Badge variant="warning">Admissions</Badge>
                  <Text>Evaluation et decision</Text>
                </Flex>
                <Flex gap={2}>
                  <Badge variant="success">Campus</Badge>
                  <Text>Pedagogie et suivi</Text>
                </Flex>
              </Flex>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>

      {/* Ownership Tab */}
      <TabPanel value="ownership" activeValue={tab}>
        <Stack gap={6}>
          <Card>
            <CardHeader>
              <CardTitle>Matrice de responsabilite par phase</CardTitle>
              <CardDescription>
                Qui est proprietaire de la relation a chaque etape du parcours
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={OWNERSHIP_COLUMNS}
                data={OWNERSHIP_DATA}
                pageSize={10}
              />
            </CardContent>
          </Card>

          <Grid columns={3} gap={4}>
            <Card>
              <CardHeader>
                <CardTitle>Marketing</CardTitle>
                <CardDescription>Phases 1 a 3</CardDescription>
              </CardHeader>
              <CardContent>
                <Stack gap={2}>
                  <Text>Responsable de l'acquisition et de la qualification initiale des leads.</Text>
                  <Divider />
                  <Flex gap={2} wrap>
                    <Badge variant="info">GA4</Badge>
                    <Badge variant="info">GTM</Badge>
                    <Badge variant="info">Sarbacane</Badge>
                    <Badge variant="info">Metricool</Badge>
                    <Badge variant="info">CRM Zeno</Badge>
                  </Flex>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Admissions</CardTitle>
                <CardDescription>Phases 3 a 6</CardDescription>
              </CardHeader>
              <CardContent>
                <Stack gap={2}>
                  <Text>Responsable de l'evaluation des candidatures et du processus d'inscription.</Text>
                  <Divider />
                  <Flex gap={2} wrap>
                    <Badge variant="warning">CRM Zeno</Badge>
                    <Badge variant="warning">Fillout</Badge>
                    <Badge variant="warning">Email</Badge>
                    <Badge variant="warning">Entretiens</Badge>
                  </Flex>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Campus</CardTitle>
                <CardDescription>Phases 6 a 8</CardDescription>
              </CardHeader>
              <CardContent>
                <Stack gap={2}>
                  <Text>Responsable du suivi pedagogique, de la vie etudiante et du reseau alumni.</Text>
                  <Divider />
                  <Flex gap={2} wrap>
                    <Badge variant="success">ERP Zeno</Badge>
                    <Badge variant="success">Planning</Badge>
                    <Badge variant="success">Portail</Badge>
                    <Badge variant="success">CRM Alumni</Badge>
                  </Flex>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Stack>
      </TabPanel>

      {/* Handoff Tab */}
      <TabPanel value="handoff" activeValue={tab}>
        <Stack gap={6}>
          {/* Handoff Cards */}
          <Grid columns={1} gap={4}>
            {HANDOFFS.map((handoff, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <Flex justify="between" align="start">
                    <Stack gap={1}>
                      <CardTitle>{handoff.title}</CardTitle>
                      <CardDescription>Declencheur : {handoff.trigger}</CardDescription>
                    </Stack>
                    <Flex gap={2}>
                      <Badge variant="info">{handoff.from}</Badge>
                      <Text>→</Text>
                      <Badge variant="success">{handoff.to}</Badge>
                    </Flex>
                  </Flex>
                </CardHeader>
                <CardContent>
                  <Stack gap={3}>
                    <Stack gap={1}>
                      <Strong>Actions declenchees :</Strong>
                      <Stack gap={1}>
                        {handoff.actions.map((action, i) => (
                          <Flex key={i} gap={2} align="start">
                            <Text>•</Text>
                            <Text>{action}</Text>
                          </Flex>
                        ))}
                      </Stack>
                    </Stack>
                    <Divider />
                    <Stack gap={1}>
                      <Strong>Donnees transferees :</Strong>
                      <Caption>{handoff.fields}</Caption>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Grid>

          {/* Shared Fields */}
          <Card>
            <CardHeader>
              <CardTitle>Comparaison des champs CRM vs ERP</CardTitle>
              <CardDescription>
                Quels champs sont disponibles dans chaque systeme et comment ils sont synchronises
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={SHARED_FIELDS_COLUMNS}
                data={SHARED_FIELDS}
                pageSize={14}
              />
            </CardContent>
          </Card>

          {/* Sync Flow */}
          <Card>
            <CardHeader>
              <CardTitle>Flux de synchronisation CRM → ERP</CardTitle>
              <CardDescription>
                Les 6 etapes du webhook de synchronisation lors du handoff Admissions → Campus
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VerticalStepper
                steps={SYNC_STEPS}
                currentStep={6}
              />
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>
    </Page>
  );
}
