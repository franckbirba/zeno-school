import React, { useState } from 'react';
import { useURLTab } from '../../hooks';
import {
  Briefcase,
  Plus,
  MapPin,
  Clock,
  Building2,
  Users,
  X,
  Edit,
  Trash2,
  Eye,
  DollarSign,
  FileText,
  Send,
  TrendingUp,
  Award
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  EmptyState,
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Card,
  ContentGrid,
  LabelValue,
  ActionBar,
  Badge,
  DataTable,
  DataList,
  TabList,
  TabItem,
  TabPanel,
  Title,
  Description,
  InfoRow
} from '../../components/ui';
import { Button, IconButton } from '../../components/ui/Button';
import { FormField, Input, Select, Textarea } from '../../components/ui/Form';

const JOB_TYPES = [
  { id: 'internship', label: 'Stage', color: 'info' },
  { id: 'alternance', label: 'Alternance', color: 'purple' },
  { id: 'cdi', label: 'CDI', color: 'success' },
  { id: 'cdd', label: 'CDD', color: 'warning' },
  { id: 'freelance', label: 'Freelance', color: 'error' },
];

const SECTORS = [
  'Tech / IT',
  'Finance',
  'Conseil',
  'E-commerce',
  'Sante',
  'Education',
  'Industrie',
  'Autre',
];

// TODO: Load job offers and applications from API
// Job offers should come from: GET /api/job-offers
// Applications should come from: GET /api/job-applications
const initialApplications = [];

const APPLICATION_STATUS = {
  pending: { label: 'En attente', variant: 'default' },
  interview: { label: 'Entretien', variant: 'info' },
  accepted: { label: 'Accepte', variant: 'success' },
  rejected: { label: 'Refuse', variant: 'error' },
};

function JobCard({ offer, onView, onEdit, onDelete }) {
  const type = JOB_TYPES.find(t => t.id === offer.type);
  const daysLeft = Math.ceil((new Date(offer.deadline) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <Card className="p-4">
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Inline gap={3}>
            <Flex
              align="center"
              justify="center"
              className="w-12 h-12 bg-primary-500 rounded-lg text-white font-semibold"
            >
              {offer.company.substring(0, 2).toUpperCase()}
            </Flex>
            <Stack gap={0}>
              <Title>{offer.title}</Title>
              <Description>{offer.company}</Description>
            </Stack>
          </Inline>
          <Badge variant={type?.color}>{type?.label}</Badge>
        </Flex>

        <Description className="line-clamp-2">{offer.description}</Description>

        <Stack gap={2}>
          <InfoRow icon={MapPin}>{offer.location}</InfoRow>
          <InfoRow icon={Clock}>{offer.duration}</InfoRow>
          <InfoRow icon={DollarSign}>{offer.salary}</InfoRow>
        </Stack>

        <Inline gap={1} className="flex-wrap">
          {offer.requirements.slice(0, 3).map((req, i) => (
            <Badge key={i} variant="default">{req}</Badge>
          ))}
          {offer.requirements.length > 3 && (
            <Badge variant="default">+{offer.requirements.length - 3}</Badge>
          )}
        </Inline>

        <Flex justify="between" align="center" className="pt-3 border-t border-gray-100">
          <Inline gap={4}>
            <Inline gap={1}>
              <Users size={14} strokeWidth={1.5} className="text-gray-400" />
              <Description>{offer.applications} candidatures</Description>
            </Inline>
            {daysLeft > 0 && (
              <Badge variant={daysLeft <= 7 ? 'warning' : 'default'}>
                {daysLeft}j restants
              </Badge>
            )}
          </Inline>
          <Inline gap={1}>
            <IconButton icon={Eye} size="sm" variant="ghost" onClick={() => onView(offer)} />
            <IconButton icon={Edit} size="sm" variant="ghost" onClick={() => onEdit(offer)} />
            <IconButton icon={Trash2} size="sm" variant="ghost" onClick={() => onDelete(offer.id)} className="text-red-500 hover:text-red-600" />
          </Inline>
        </Flex>
      </Stack>
    </Card>
  );
}

function JobDetailModal({ offer, onClose }) {
  const type = JOB_TYPES.find(t => t.id === offer.type);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={offer.title}
      subtitle={offer.company}
      size="lg"
      footer={
        <ActionBar>
          <Button variant="secondary" icon={Send}>
            Diffuser aux etudiants
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Fermer
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={6}>
        <Flex gap={4} align="start">
          <Flex
            align="center"
            justify="center"
            className="w-16 h-16 bg-primary-500 rounded-lg text-white text-xl font-semibold flex-shrink-0"
          >
            {offer.company.substring(0, 2).toUpperCase()}
          </Flex>
          <Stack gap={1}>
            <Title className="text-xl">{offer.title}</Title>
            <Description>{offer.company}</Description>
            <Badge variant={type?.color}>{type?.label}</Badge>
          </Stack>
        </Flex>

        <ContentGrid columns={2}>
          <LabelValue
            label="Localisation"
            value={
              <Inline gap={2}>
                <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
                {offer.location}
              </Inline>
            }
          />
          <LabelValue
            label="Duree"
            value={
              <Inline gap={2}>
                <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
                {offer.duration}
              </Inline>
            }
          />
          <LabelValue
            label="Remuneration"
            value={
              <Inline gap={2}>
                <DollarSign size={14} strokeWidth={1.5} className="text-gray-400" />
                {offer.salary}
              </Inline>
            }
          />
          <LabelValue
            label="Secteur"
            value={
              <Inline gap={2}>
                <Building2 size={14} strokeWidth={1.5} className="text-gray-400" />
                {offer.sector}
              </Inline>
            }
          />
        </ContentGrid>

        <Stack gap={2}>
          <Title>Description</Title>
          <Description>{offer.description}</Description>
        </Stack>

        <Stack gap={2}>
          <Title>Competences requises</Title>
          <Inline gap={2} className="flex-wrap">
            {offer.requirements.map((req, i) => (
              <Badge key={i} variant="info">{req}</Badge>
            ))}
          </Inline>
        </Stack>

        <Stack gap={2}>
          <LabelValue
            horizontal
            label="Date limite"
            value={new Date(offer.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          />
          <LabelValue
            horizontal
            label="Contact"
            value={<a href={`mailto:${offer.contact}`} className="text-primary-600 hover:text-primary-700">{offer.contact}</a>}
          />
        </Stack>
      </Stack>
    </Modal>
  );
}

function AddJobModal({ onClose, onAdd, editJob }) {
  const [formData, setFormData] = useState(editJob || {
    title: '',
    company: '',
    location: 'Abidjan',
    type: 'internship',
    sector: 'Tech / IT',
    description: '',
    requirements: [],
    salary: '',
    duration: '',
    deadline: '',
    contact: '',
  });
  const [newRequirement, setNewRequirement] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      ...formData,
      id: editJob?.id || `JOB-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      postedAt: editJob?.postedAt || new Date().toISOString().split('T')[0],
      applications: editJob?.applications || 0,
      isActive: true,
    });
    onClose();
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setFormData({...formData, requirements: [...formData.requirements, newRequirement.trim()]});
      setNewRequirement('');
    }
  };

  const removeRequirement = (index) => {
    setFormData({
      ...formData,
      requirements: formData.requirements.filter((_, i) => i !== index)
    });
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={editJob ? 'Modifier l\'offre' : 'Nouvelle offre'}
      size="md"
      footer={
        <ActionBar>
          <Button type="submit" form="job-form">
            {editJob ? 'Enregistrer' : 'Publier l\'offre'}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
      }
    >
      <form id="job-form" onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Titre du poste" required>
            <Input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Ex: Developpeur Full Stack - Stage"
            />
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Entreprise" required>
              <Input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                placeholder="Nom de l'entreprise"
              />
            </FormField>
            <FormField label="Localisation" required>
              <Input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Ex: Abidjan, Plateau"
              />
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Type" required>
              <Select
                required
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                fullWidth
              >
                {JOB_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Secteur" required>
              <Select
                required
                value={formData.sector}
                onChange={(e) => setFormData({...formData, sector: e.target.value})}
                fullWidth
              >
                {SECTORS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </FormField>
          </ContentGrid>

          <FormField label="Description" required>
            <Textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Decrivez le poste et les missions..."
            />
          </FormField>

          <FormField label="Competences requises">
            <Stack gap={2}>
              <Flex gap={2}>
                <Input
                  type="text"
                  value={newRequirement}
                  onChange={(e) => setNewRequirement(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                  placeholder="Ex: React, Python..."
                  className="flex-1"
                />
                <IconButton icon={Plus} onClick={addRequirement} />
              </Flex>
              <Inline gap={2} className="flex-wrap">
                {formData.requirements.map((req, i) => (
                  <Badge key={i} variant="info" className="inline-flex items-center gap-1">
                    {req}
                    <button type="button" onClick={() => removeRequirement(i)} className="text-primary-600 hover:text-primary-700">
                      <X size={12} strokeWidth={1.5} />
                    </button>
                  </Badge>
                ))}
              </Inline>
            </Stack>
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Remuneration">
              <Input
                type="text"
                value={formData.salary}
                onChange={(e) => setFormData({...formData, salary: e.target.value})}
                placeholder="Ex: 200 000 FCFA"
              />
            </FormField>
            <FormField label="Duree">
              <Input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Ex: 6 mois"
              />
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Date limite" required>
              <Input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({...formData, deadline: e.target.value})}
              />
            </FormField>
            <FormField label="Email de contact" required>
              <Input
                type="email"
                required
                value={formData.contact}
                onChange={(e) => setFormData({...formData, contact: e.target.value})}
                placeholder="rh@entreprise.com"
              />
            </FormField>
          </ContentGrid>
        </Stack>
      </form>
    </Modal>
  );
}

export default function Career() {
  const { jobOffers, addJobOffer, updateJobOffer, deleteJobOffer } = useAppStore();
  const [applications] = useState(initialApplications);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [editOffer, setEditOffer] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [activeTab, setActiveTab] = useURLTab('offers');

  const filteredOffers = jobOffers.filter(o => {
    const matchesSearch = searchQuery === '' ||
      o.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || o.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleAddOrUpdate = (offer) => {
    if (editOffer) {
      updateJobOffer(offer.id, offer);
    } else {
      addJobOffer(offer);
    }
    setEditOffer(null);
    setShowAddModal(false);
  };

  const handleDelete = (id) => {
    if (confirm('Etes-vous sur de vouloir supprimer cette offre ?')) {
      deleteJobOffer(id);
    }
  };

  const stats = {
    activeOffers: jobOffers.filter(o => o.isActive).length,
    totalApplications: applications.length,
    placedStudents: applications.filter(a => a.status === 'accepted').length,
    placementRate: applications.length > 0
      ? Math.round((applications.filter(a => a.status === 'accepted').length / applications.length) * 100)
      : 0,
  };

  const applicationColumns = [
    {
      key: 'studentName',
      label: 'Etudiant',
      render: (value) => <span className="font-medium text-gray-900">{value}</span>
    },
    { key: 'offerTitle', label: 'Offre' },
    { key: 'company', label: 'Entreprise' },
    {
      key: 'appliedAt',
      label: 'Date',
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (value) => (
        <Badge variant={APPLICATION_STATUS[value]?.variant}>
          {APPLICATION_STATUS[value]?.label}
        </Badge>
      )
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Centre de carrieres"
        subtitle="Gestion des offres d'emploi et suivi des candidatures"
      />

      <StatsGrid columns={4}>
        <StatCard
          icon={Briefcase}
          label="Offres actives"
          value={stats.activeOffers}
          color="blue"
        />
        <StatCard
          icon={FileText}
          label="Candidatures"
          value={stats.totalApplications}
          color="purple"
        />
        <StatCard
          icon={Award}
          label="Etudiants places"
          value={stats.placedStudents}
          color="green"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de placement"
          value={`${stats.placementRate}%`}
          color="orange"
        />
      </StatsGrid>

      <Card className="p-6">
        <Stack gap={6}>
          <TabList value={activeTab} onChange={setActiveTab}>
            <TabItem value="offers">Offres d'emploi</TabItem>
            <TabItem value="applications">Candidatures</TabItem>
            <TabItem value="partners">Partenaires</TabItem>
          </TabList>

          <TabPanel value="offers" activeValue={activeTab}>
            <Stack gap={4}>
              <FilterBar
                search={searchQuery}
                onSearchChange={setSearchQuery}
                searchPlaceholder="Rechercher une offre..."
                actions={
                  <Button
                    icon={Plus}
                    onClick={() => { setEditOffer(null); setShowAddModal(true); }}
                  >
                    Nouvelle offre
                  </Button>
                }
              >
                <FilterSelect
                  value={filterType}
                  onChange={setFilterType}
                  options={[
                    { value: 'all', label: 'Tous les types' },
                    ...JOB_TYPES.map(t => ({ value: t.id, label: t.label }))
                  ]}
                />
              </FilterBar>

              {filteredOffers.length > 0 ? (
                <Grid columns={3}>
                  {filteredOffers.map(offer => (
                    <JobCard
                      key={offer.id}
                      offer={offer}
                      onView={setSelectedOffer}
                      onEdit={(offer) => { setEditOffer(offer); setShowAddModal(true); }}
                      onDelete={handleDelete}
                    />
                  ))}
                </Grid>
              ) : (
                <EmptyState
                  icon={Briefcase}
                  title="Aucune offre trouvee"
                  description="Publiez votre premiere offre d'emploi."
                  action={() => { setEditOffer(null); setShowAddModal(true); }}
                  actionLabel="Nouvelle offre"
                  actionIcon={Plus}
                />
              )}
            </Stack>
          </TabPanel>

          <TabPanel value="applications" activeValue={activeTab}>
            <DataTable
              columns={applicationColumns}
              data={applications}
              emptyMessage="Aucune candidature"
              emptyIcon={FileText}
              hoverable
            />
          </TabPanel>

          <TabPanel value="partners" activeValue={activeTab}>
            <EmptyState
              icon={Building2}
              title="Partenaires entreprises"
              description="Gerez vos partenariats avec les entreprises locales et internationales."
              action={() => {}}
              actionLabel="Ajouter un partenaire"
              actionIcon={Plus}
            />
          </TabPanel>
        </Stack>
      </Card>

      {selectedOffer && (
        <JobDetailModal
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
        />
      )}

      {showAddModal && (
        <AddJobModal
          editJob={editOffer}
          onClose={() => { setShowAddModal(false); setEditOffer(null); }}
          onAdd={handleAddOrUpdate}
        />
      )}
    </Page>
  );
}
