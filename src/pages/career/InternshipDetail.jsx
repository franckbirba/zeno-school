import { useEntityDetail } from '../../hooks';
import { useURLTab } from '../../hooks/useURLState';
import { useApiStore } from '../../store/apiStore';
import {
  Briefcase,
  Edit2,
  Send,
  FileCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  User,
  Building2,
  Calendar,
  ArrowLeft,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Card,
  CardContent,
  Tabs,
  Tab,
  TabPanel,
  Title,
  Text,
  Muted,
  Badge,
  Button,
  EntityLink,
  EmptyState,
  Toast,
  useToast,
} from '../../components/ui';
import { useNavigate } from 'react-router-dom';

const STATUS_LABELS = {
  draft: 'Brouillon', submitted: 'Soumis', school_review: 'Examen école',
  approved: 'Approuvé', convention_sent: 'Convention envoyée',
  student_signed: 'Signé étudiant', company_signed: 'Signé entreprise',
  director_signed: 'Signé directeur', active: 'En cours', completed: 'Terminé',
  evaluation_pending: 'Évaluation en attente', evaluated: 'Évalué',
  cancelled: 'Annulé', rejected: 'Refusé',
};

const STATUS_COLORS = {
  draft: 'gray', submitted: 'blue', school_review: 'violet', approved: 'cyan',
  convention_sent: 'amber', student_signed: 'amber', company_signed: 'amber',
  director_signed: 'emerald', active: 'green', completed: 'teal',
  evaluation_pending: 'orange', evaluated: 'emerald', cancelled: 'red', rejected: 'red',
};

const ALERT_ICONS = { green: CheckCircle, orange: AlertTriangle, red: XCircle };

function InfoRow({ icon, label, value }) {
  const InfoIcon = icon;
  if (!value) return null;
  return (
    <Flex align="start" gap="sm" className="py-1">
      <InfoIcon size={18} className="text-gray-400 mt-0.5 shrink-0" />
      <div>
        <Muted className="text-xs">{label}</Muted>
        <Text className="text-sm">{value}</Text>
      </div>
    </Flex>
  );
}

function SignerProgress({ signers }) {
  if (!signers?.length) return <Muted>Aucune convention envoyée</Muted>;

  return (
    <Stack gap="sm">
      {signers.map((signer, i) => (
        <Card key={i} className="p-3">
          <Flex align="center" justify="between">
            <Flex align="center" gap="sm">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                signer.status === 'completed' ? 'bg-emerald-100 text-emerald-700'
                : signer.status === 'declined' ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-500'
              }`}>
                {signer.order || i + 1}
              </div>
              <div>
                <Text className="text-sm font-medium">{signer.role}</Text>
                <Muted className="text-xs">{signer.name || signer.email}</Muted>
              </div>
            </Flex>
            <Badge color={signer.status === 'completed' ? 'emerald' : signer.status === 'declined' ? 'red' : 'gray'}>
              {signer.status === 'completed' ? 'Signé' : signer.status === 'declined' ? 'Refusé' : 'En attente'}
            </Badge>
          </Flex>
        </Card>
      ))}
    </Stack>
  );
}

export default function InternshipDetail() {
  const { entity: internship, loading, error } = useEntityDetail('internships', 'fetchInternships');
  const [activeTab, setActiveTab] = useURLTab('info');
  const navigate = useNavigate();
  const { toast, showToast } = useToast();

  const apiStore = useApiStore();

  if (loading) return <Page><Muted>Chargement...</Muted></Page>;
  if (error || !internship) return <Page><EmptyState icon={Briefcase} title="Stage non trouvé" /></Page>;

  const AlertIcon = ALERT_ICONS[internship.alertLevel] || null;

  const handleSendConvention = async () => {
    try {
      const res = await fetch(`/api/internships/${internship._id}/send-convention`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erreur');
      }
      showToast('Convention envoyée avec succès', 'success');
      // Refetch
      apiStore.fetchInternships?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTransition = async (newStatus, reason) => {
    try {
      const res = await fetch(`/api/internships/${internship._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify({ status: newStatus, reason }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erreur');
      }
      showToast(`Statut mis à jour : ${STATUS_LABELS[newStatus]}`, 'success');
      apiStore.fetchInternships?.();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const student = internship.studentId;
  const studentName = student ? `${student.firstName} ${student.lastName}` : '—';

  return (
    <Page>
      <PageHeader
        icon={Briefcase}
        title={internship.title}
        subtitle={`${studentName} · ${internship.company?.name || '—'}`}
        backPath="/internships"
        backIcon={ArrowLeft}
        actions={
          <Flex gap="sm">
            {internship.status === 'approved' && (
              <Button icon={Send} variant="primary" onClick={handleSendConvention}>
                Envoyer Convention
              </Button>
            )}
            {['draft', 'submitted'].includes(internship.status) && (
              <Button icon={Edit2} variant="secondary" onClick={() => navigate(`/internships/${internship._id}/edit`)}>
                Modifier
              </Button>
            )}
          </Flex>
        }
      >
        <Flex gap="sm" align="center">
          <Badge color={STATUS_COLORS[internship.status]}>{STATUS_LABELS[internship.status]}</Badge>
          {internship.alertLevel && internship.alertLevel !== 'none' && AlertIcon && (
            <Badge color={internship.alertLevel === 'red' ? 'red' : 'orange'} icon={AlertIcon}>
              {internship.alertLevel === 'red' ? 'URGENT' : 'Alerte'}
            </Badge>
          )}
          <Muted>An {internship.yearLevel} · {internship.duration} sem.</Muted>
        </Flex>
      </PageHeader>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="info">Informations</Tab>
        <Tab value="convention">Convention</Tab>
        <Tab value="evaluation">Évaluation</Tab>
        <Tab value="history">Historique</Tab>
      </Tabs>

      <TabPanel value="info" activeTab={activeTab}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <Card>
            <CardContent>
              <Title size="sm" className="mb-3">Étudiant</Title>
              {student && (
                <Stack gap="xs">
                  <EntityLink entityType="student" entityId={student._id}>
                    {studentName}
                  </EntityLink>
                  <InfoRow icon={User} label="Matricule" value={student.matricule} />
                  <InfoRow icon={User} label="Email" value={student.email} />
                </Stack>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Title size="sm" className="mb-3">Entreprise</Title>
              <Stack gap="xs">
                <InfoRow icon={Building2} label="Nom" value={internship.company?.name} />
                <InfoRow icon={User} label="Tuteur" value={internship.company?.supervisorName} />
                <InfoRow icon={User} label="Email tuteur" value={internship.company?.supervisorEmail} />
                <InfoRow icon={User} label="Fonction" value={internship.company?.supervisorTitle} />
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Title size="sm" className="mb-3">Détails du stage</Title>
              <Stack gap="xs">
                <InfoRow icon={Briefcase} label="Poste" value={internship.title} />
                <InfoRow icon={Calendar} label="Début" value={internship.startDate ? new Date(internship.startDate).toLocaleDateString('fr-FR') : '—'} />
                <InfoRow icon={Calendar} label="Fin" value={internship.endDate ? new Date(internship.endDate).toLocaleDateString('fr-FR') : '—'} />
                <InfoRow icon={Clock} label="Durée" value={internship.duration ? `${internship.duration} semaines` : '—'} />
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Title size="sm" className="mb-3">Actions</Title>
              <Stack gap="sm">
                {internship.status === 'draft' && (
                  <Button size="sm" onClick={() => handleTransition('submitted')}>Soumettre</Button>
                )}
                {internship.status === 'submitted' && (
                  <Button size="sm" onClick={() => handleTransition('school_review')}>Passer en examen</Button>
                )}
                {internship.status === 'school_review' && (
                  <Flex gap="sm">
                    <Button size="sm" variant="primary" onClick={() => handleTransition('approved')}>Approuver</Button>
                    <Button size="sm" variant="danger" onClick={() => handleTransition('rejected', 'Refusé')}>Refuser</Button>
                  </Flex>
                )}
                {internship.status === 'director_signed' && (
                  <Button size="sm" onClick={() => handleTransition('active')}>Marquer actif</Button>
                )}
                {internship.status === 'active' && (
                  <Button size="sm" onClick={() => handleTransition('completed')}>Marquer terminé</Button>
                )}
                {internship.status === 'completed' && (
                  <Button size="sm" onClick={() => handleTransition('evaluation_pending')}>Lancer évaluation</Button>
                )}
                {!['draft', 'submitted', 'school_review', 'director_signed', 'active', 'completed', 'cancelled', 'rejected', 'evaluated'].includes(internship.status) && (
                  <Muted className="text-xs italic">Aucune action disponible pour ce statut</Muted>
                )}
              </Stack>
            </CardContent>
          </Card>
        </div>
      </TabPanel>

      <TabPanel value="convention" activeTab={activeTab}>
        <div className="mt-4">
          <Card>
            <CardContent>
              <Title size="sm" className="mb-3">Signatures de la convention</Title>
              {internship.convention?.contractSubmissionId ? (
                <SignerProgress signers={
                  typeof internship.convention.contractSubmissionId === 'object'
                    ? internship.convention.contractSubmissionId.signers
                    : []
                } />
              ) : (
                <EmptyState
                  icon={FileCheck}
                  title="Pas de convention envoyée"
                  description={internship.status === 'approved' ? 'Cliquez sur "Envoyer Convention" pour lancer le processus de signature.' : 'La convention sera disponible une fois le stage approuvé.'}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </TabPanel>

      <TabPanel value="evaluation" activeTab={activeTab}>
        <div className="mt-4">
          <Card>
            <CardContent>
              {internship.evaluation?.companyRating ? (
                <Stack gap="sm">
                  <Title size="sm">Évaluation entreprise</Title>
                  <Text>Note : {internship.evaluation.companyRating}/5</Text>
                  {internship.evaluation.companyComments && <Text>{internship.evaluation.companyComments}</Text>}
                </Stack>
              ) : (
                <EmptyState icon={FileCheck} title="Pas encore d'évaluation" description="L'évaluation sera disponible après la fin du stage." />
              )}
            </CardContent>
          </Card>
        </div>
      </TabPanel>

      <TabPanel value="history" activeTab={activeTab}>
        <div className="mt-4">
          <Card>
            <CardContent>
              <Title size="sm" className="mb-3">Historique des transitions</Title>
              {internship.statusHistory?.length > 0 ? (
                <Stack gap="xs">
                  {[...internship.statusHistory].reverse().map((entry, i) => (
                    <Flex key={i} align="center" gap="sm" className="py-2 border-b border-gray-100 last:border-0">
                      <Badge color={STATUS_COLORS[entry.to]} size="sm">{STATUS_LABELS[entry.to]}</Badge>
                      <Muted className="text-xs">
                        {entry.changedBy?.name || 'Système'} · {entry.date ? new Date(entry.date).toLocaleString('fr-FR') : '—'}
                      </Muted>
                      {entry.reason && <Muted className="text-xs italic">— {entry.reason}</Muted>}
                    </Flex>
                  ))}
                </Stack>
              ) : (
                <Muted>Aucun historique</Muted>
              )}
            </CardContent>
          </Card>
        </div>
      </TabPanel>

      <Toast {...toast} />
    </Page>
  );
}
