import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mail, Phone, MapPin, Calendar, AlertTriangle,
  GraduationCap, TrendingUp, Award, Target, BookOpen, Eye,
  CheckCircle, DollarSign, Edit2, FileText, Users, Clock,
  ExternalLink, ArrowLeft
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useAppStore } from '../../../store/appStore';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  StatsGrid,
  StatCard,
  Tabs,
  Tab,
  TabPanel,
  Stack,
  Flex,
  Inline,
  Grid,
  ContentGrid,
  LabelValue,
  InfoRow,
  Title,
  Description,
  Muted,
  Badge,
  Button,
  Avatar,
  ProgressBar,
  EmptyState,
  LoadingSpinner,
  Center,
  Divider
} from '../../../components/ui';
import PedagogicalRecord from '../analytics/PedagogicalRecord';

const TABS = [
  { id: 'overview', label: 'Vue d\'ensemble', icon: Eye },
  { id: 'pedagogical', label: 'Carnet Pedagogique', icon: BookOpen },
  { id: 'projects', label: 'Projets', icon: Target },
  { id: 'finance', label: 'Finance', icon: DollarSign },
  { id: 'documents', label: 'Documents', icon: FileText },
];

export default function StudentProfile() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { students, promotions, fetchStudents, fetchPromotions } = useApiStore();
  const { getProjectsByStudent } = useAppStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Navigate back to students list
  const handleBack = () => navigate('/students');

  useEffect(() => {
    if (students.length === 0) {
      fetchStudents();
    }
    if (promotions.length === 0) {
      fetchPromotions();
    }
  }, [fetchStudents, fetchPromotions, students.length, promotions.length]);

  useEffect(() => {
    if (students.length > 0 && studentId) {
      const found = students.find(s =>
        (s._id === studentId) || (s.id === studentId) || (String(s._id) === String(studentId))
      );
      setStudent(found);
      setLoading(false);
    }
  }, [students, studentId]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  const getStatusVariant = (status) => {
    const variants = {
      active: 'success',
      inactive: 'default',
      suspended: 'error',
    };
    return variants[status] || 'default';
  };

  const getStatusLabel = (status) => {
    const labels = {
      active: 'Actif',
      inactive: 'Inactif',
      suspended: 'Suspendu',
    };
    return labels[status] || status;
  };

  const getTuitionVariant = (status) => {
    const variants = {
      paid: 'success',
      partial: 'warning',
      late: 'error',
    };
    return variants[status] || 'default';
  };

  const getTuitionLabel = (status) => {
    const labels = {
      paid: 'Solde',
      partial: 'Partiel',
      late: 'En retard',
    };
    return labels[status] || status;
  };

  const getAttendanceColor = (rate) => {
    if (rate >= 90) return 'emerald';
    if (rate >= 70) return 'amber';
    return 'red';
  };

  const getPaymentColor = (paid, total) => {
    const percentage = (paid / total) * 100;
    if (percentage >= 100) return 'success';
    if (percentage >= 50) return 'warning';
    return 'danger';
  };

  if (loading || !student) {
    return (
      <Page>
        <Center className="h-96">
          <Stack gap={4} className="items-center">
            <LoadingSpinner size="lg" />
            <Muted>Chargement du profil etudiant...</Muted>
          </Stack>
        </Center>
      </Page>
    );
  }

  const studentProjects = getProjectsByStudent(student.id || student._id);

  return (
    <Page>
      <PageHeader
        title="Profil Etudiant"
        subtitle="Gestion complete de l'etudiant"
        backAction={handleBack}
      />

      {/* Student Header Card */}
      <Card bordered>
        {/* Banner */}
        <Flex justify="start" align="end" gap={4} className="h-32 bg-gradient-to-r from-primary-500 to-violet-500 relative rounded-t-lg -m-4 mb-0 px-6 pb-0">
          <Avatar
            firstName={student.firstName}
            lastName={student.lastName}
            size="xl"
            shape="square"
            className="translate-y-12 shadow-xl border-4 border-white"
          />
        </Flex>

        {/* Student Info */}
        <Stack gap={4} className="pt-16">
          <Flex justify="between" align="start">
            <Stack gap={1}>
              <Title className="text-2xl font-bold">{student.firstName} {student.lastName}</Title>
              <Inline gap={2}>
                <Muted className="font-mono">{student.matricule}</Muted>
                <Muted>-</Muted>
                <Inline gap={1}>
                  <GraduationCap size={14} strokeWidth={1.5} className="text-gray-400" />
                  <Muted>{student.promoName}</Muted>
                </Inline>
              </Inline>
            </Stack>
            <Inline gap={2}>
              <Badge variant={getStatusVariant(student.status)} dot>
                {getStatusLabel(student.status)}
              </Badge>
              <Badge variant={getTuitionVariant(student.tuitionStatus)} dot>
                {getTuitionLabel(student.tuitionStatus)}
              </Badge>
              <Button variant="primary-solid" icon={Edit2}>
                Modifier
              </Button>
            </Inline>
          </Flex>

          {/* Quick Stats */}
          <StatsGrid columns={4}>
            <StatCard
              label="GPA"
              value={student.gpa?.toFixed(2) || '0.00'}
              color="primary"
            />
            <StatCard
              label="Presence"
              value={`${student.attendanceRate}%`}
              color={getAttendanceColor(student.attendanceRate)}
            />
            <StatCard
              label="Credits ECTS"
              value={student.credits || 0}
              color="violet"
            />
            <StatCard
              label="Progression"
              value={`${student.totalCredits > 0 ? Math.round((student.credits / student.totalCredits) * 100) : 0}%`}
              color="amber"
            />
          </StatsGrid>

          <Divider />

          {/* Tabs */}
          <Tabs value={activeTab} onChange={setActiveTab}>
            {TABS.map(tab => (
              <Tab
                key={tab.id}
                value={tab.id}
                icon={tab.icon}
                count={tab.id === 'projects' ? studentProjects.length : undefined}
              >
                {tab.label}
              </Tab>
            ))}
          </Tabs>
        </Stack>
      </Card>

      {/* Tab Content */}
      <Card bordered>
        <CardHeader>
          <CardTitle>{TABS.find(t => t.id === activeTab)?.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <TabPanel value="overview" activeValue={activeTab}>
            <Stack gap={6}>
              {/* Personal Info & Financial in columns */}
              <Grid columns={2} gap={6}>
                {/* Personal Information */}
                <Card>
                  <Inline gap={2} className="mb-4">
                    <Users size={14} strokeWidth={1.5} className="text-gray-500" />
                    <Title>Informations personnelles</Title>
                  </Inline>
                  <Stack gap={3}>
                    <InfoRow icon={Mail}>{student.email}</InfoRow>
                    <InfoRow icon={Phone}>{student.phone}</InfoRow>
                    <InfoRow icon={MapPin}>{student.address}</InfoRow>
                    <InfoRow icon={Calendar}>
                      Ne(e) le {new Date(student.birthDate).toLocaleDateString('fr-FR')}
                    </InfoRow>
                  </Stack>
                </Card>

                {/* Financial Info */}
                <Card>
                  <Inline gap={2} className="mb-4">
                    <DollarSign size={14} strokeWidth={1.5} className="text-gray-500" />
                    <Title>Situation financiere</Title>
                  </Inline>
                  <Stack gap={3}>
                    <LabelValue
                      horizontal
                      label="Scolarite totale"
                      value={formatCurrency(student.tuitionTotal)}
                    />
                    <LabelValue
                      horizontal
                      label="Montant paye"
                      value={<Badge variant="success">{formatCurrency(student.tuitionPaid)}</Badge>}
                    />
                    <LabelValue
                      horizontal
                      label="Reste a payer"
                      value={
                        <Badge variant={student.tuitionTotal - student.tuitionPaid > 0 ? 'error' : 'success'}>
                          {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                        </Badge>
                      }
                    />
                    <ProgressBar
                      value={student.tuitionPaid}
                      max={student.tuitionTotal}
                      color={getPaymentColor(student.tuitionPaid, student.tuitionTotal)}
                      showLabel
                      label="Progression paiement"
                    />
                  </Stack>
                </Card>
              </Grid>

              {/* Credits Progress */}
              <Card>
                <Inline gap={2} className="mb-4">
                  <TrendingUp size={14} strokeWidth={1.5} className="text-gray-500" />
                  <Title>Progression academique</Title>
                </Inline>
                <Flex gap={4} align="center">
                  <Stack gap={2} className="flex-1">
                    <Flex justify="between">
                      <Muted>Credits ECTS valides</Muted>
                      <Description className="font-medium">{student.credits} / {student.totalCredits}</Description>
                    </Flex>
                    <ProgressBar
                      value={student.credits}
                      max={student.totalCredits}
                      size="lg"
                      color="info"
                    />
                  </Stack>
                  <Stack gap={1} className="text-right">
                    <Title className="text-3xl font-bold text-primary-500">{student.totalCredits - student.credits}</Title>
                    <Muted className="uppercase tracking-wide">credits restants</Muted>
                  </Stack>
                </Flex>
              </Card>

              {/* Emergency Contact */}
              <Card>
                <Inline gap={2} className="mb-2">
                  <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500" />
                  <Title>Contact d'urgence</Title>
                </Inline>
                <Description>{student.emergencyContact}</Description>
              </Card>

              {/* CRM Link */}
              {student.candidateId && (
                <Card>
                  <Inline gap={2} className="mb-2">
                    <ExternalLink size={14} strokeWidth={1.5} className="text-violet-500" />
                    <Title>Lien CRM</Title>
                  </Inline>
                  <Description className="mb-3">Cet etudiant a une fiche candidat associee dans le CRM.</Description>
                  <Button variant="primary" icon={ExternalLink}>
                    Voir la fiche CRM
                  </Button>
                </Card>
              )}
            </Stack>
          </TabPanel>

          <TabPanel value="pedagogical" activeValue={activeTab}>
            <PedagogicalRecord
              studentId={student._id || student.id}
              studentName={`${student.firstName} ${student.lastName}`}
            />
          </TabPanel>

          <TabPanel value="projects" activeValue={activeTab}>
            <Stack gap={4}>
              <Inline gap={2}>
                <Target size={14} strokeWidth={1.5} className="text-gray-500" />
                <Title>Projets de {student.firstName} ({studentProjects.length})</Title>
              </Inline>

              {studentProjects.length > 0 ? (
                <Stack gap={4}>
                  {studentProjects.map(project => (
                    <Card key={project.id} hover bordered>
                      <Flex justify="between" align="start" className="mb-3">
                        <Stack gap={1} className="flex-1">
                          <Title className="font-semibold">{project.name}</Title>
                          <Description>{project.description}</Description>
                        </Stack>
                        <Inline gap={2}>
                          {project.status === 'completed' && (
                            <Badge variant="success">
                              <Inline gap={1}>
                                <CheckCircle size={14} strokeWidth={1.5} />
                                Termine
                              </Inline>
                            </Badge>
                          )}
                          {project.status === 'in_progress' && (
                            <Badge variant="warning">
                              <Inline gap={1}>
                                <Clock size={14} strokeWidth={1.5} />
                                En cours
                              </Inline>
                            </Badge>
                          )}
                        </Inline>
                      </Flex>

                      <Inline gap={4} className="mb-3">
                        <Inline gap={1}>
                          <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
                          <Muted>
                            {new Date(project.startDate).toLocaleDateString('fr-FR')} - {new Date(project.endDate).toLocaleDateString('fr-FR')}
                          </Muted>
                        </Inline>
                        {project.team && (
                          <Badge variant="info">{project.team}</Badge>
                        )}
                      </Inline>

                      {project.technologies && project.technologies.length > 0 && (
                        <Inline gap={2} wrap className="mb-3">
                          {project.technologies.slice(0, 5).map(tech => (
                            <Badge key={tech} variant="default">{tech}</Badge>
                          ))}
                          {project.technologies.length > 5 && (
                            <Muted>+{project.technologies.length - 5}</Muted>
                          )}
                        </Inline>
                      )}

                      {project.milestones && project.milestones.length > 0 && (
                        <ProgressBar
                          value={project.milestones.filter(m => m.completed).length}
                          max={project.milestones.length}
                          showLabel
                          label="Progression"
                          color="primary"
                        />
                      )}

                      {project.evaluations && project.evaluations.length > 0 && (
                        <Flex gap={2} className="mt-3 pt-3 border-t border-gray-100">
                          <Award size={14} strokeWidth={1.5} className="text-amber-500" />
                          <Title className="font-semibold">
                            Moyenne: {(project.evaluations.reduce((acc, e) => acc + parseFloat(e.score), 0) / project.evaluations.length).toFixed(2)}/20
                          </Title>
                          <Muted>
                            ({project.evaluations.length} evaluation{project.evaluations.length > 1 ? 's' : ''})
                          </Muted>
                        </Flex>
                      )}
                    </Card>
                  ))}
                </Stack>
              ) : (
                <EmptyState
                  icon={Target}
                  title="Aucun projet assigne"
                  description="Cet etudiant n'a pas encore de projets enregistres."
                />
              )}
            </Stack>
          </TabPanel>

          <TabPanel value="finance" activeValue={activeTab}>
            <Stack gap={6}>
              <Inline gap={2}>
                <DollarSign size={14} strokeWidth={1.5} className="text-gray-500" />
                <Title>Details financiers</Title>
              </Inline>

              {/* Payment Summary */}
              <StatsGrid columns={3}>
                <StatCard
                  label="Scolarite totale"
                  value={formatCurrency(student.tuitionTotal)}
                  color="gray"
                />
                <StatCard
                  label="Montant paye"
                  value={formatCurrency(student.tuitionPaid)}
                  color="emerald"
                />
                <StatCard
                  label="Reste a payer"
                  value={formatCurrency(student.tuitionTotal - student.tuitionPaid)}
                  color={student.tuitionTotal - student.tuitionPaid > 0 ? 'red' : 'emerald'}
                />
              </StatsGrid>

              {/* Payment Progress */}
              <Card>
                <ProgressBar
                  value={student.tuitionPaid}
                  max={student.tuitionTotal}
                  size="lg"
                  color={getPaymentColor(student.tuitionPaid, student.tuitionTotal)}
                  showLabel
                  label="Progression du paiement"
                />
              </Card>

              {/* Payment Status */}
              <Card>
                <Flex gap={3} align="center">
                  <Center className={`p-2 rounded-lg ${
                    student.tuitionStatus === 'paid' ? 'bg-emerald-500/10' :
                    student.tuitionStatus === 'partial' ? 'bg-amber-500/10' :
                    'bg-red-500/10'
                  }`}>
                    {student.tuitionStatus === 'paid' ? (
                      <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                    ) : student.tuitionStatus === 'partial' ? (
                      <Clock size={14} strokeWidth={1.5} className="text-amber-600" />
                    ) : (
                      <AlertTriangle size={14} strokeWidth={1.5} className="text-red-600" />
                    )}
                  </Center>
                  <Stack gap={1}>
                    <Title className={
                      student.tuitionStatus === 'paid' ? 'text-emerald-600' :
                      student.tuitionStatus === 'partial' ? 'text-amber-600' :
                      'text-red-600'
                    }>
                      {student.tuitionStatus === 'paid' ? 'Scolarite soldee' :
                       student.tuitionStatus === 'partial' ? 'Paiement partiel' :
                       'Paiement en retard'}
                    </Title>
                    <Description className={
                      student.tuitionStatus === 'paid' ? 'text-emerald-600' :
                      student.tuitionStatus === 'partial' ? 'text-amber-600' :
                      'text-red-600'
                    }>
                      {student.tuitionStatus === 'paid'
                        ? 'L\'etudiant est a jour de ses paiements.'
                        : student.tuitionStatus === 'partial'
                          ? 'L\'etudiant a effectue des paiements mais n\'est pas encore a jour.'
                          : 'L\'etudiant a des paiements en retard a regulariser.'
                      }
                    </Description>
                  </Stack>
                </Flex>
              </Card>
            </Stack>
          </TabPanel>

          <TabPanel value="documents" activeValue={activeTab}>
            <Stack gap={6}>
              <Inline gap={2}>
                <FileText size={14} strokeWidth={1.5} className="text-gray-500" />
                <Title>Documents de l'etudiant</Title>
              </Inline>
              <EmptyState
                icon={FileText}
                title="Fonctionnalite a venir"
                description="La gestion des documents sera bientot disponible."
              />
            </Stack>
          </TabPanel>
        </CardContent>
      </Card>
    </Page>
  );
}
