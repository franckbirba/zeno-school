import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  MapPin,
  Briefcase,
  Building2,
  GraduationCap,
  Mail,
  Phone,
  Linkedin,
  Globe,
  Star,
  Award,
  TrendingUp,
  UserPlus,
  ExternalLink,
  Send
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import { formatPhone } from '../../utils/format';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  Grid,
  Card,
  CardFooter,
  Modal,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  LabelValue,
  InfoRow,
  ActionBar,
  Title,
  Description,
  Button,
  IconButton,
  Badge,
  Avatar,
  EmptyState,
  FormField,
  Input,
  Select,
  Checkbox,
  ChipInput,
  Divider,
  Caption,
  Small,
  Text,
  Strong
} from '../../components/ui';

const GRADUATION_YEARS = [2024, 2023, 2022, 2021, 2020, 2019, 2018];

// COUNTRIES kept for display purposes in AlumniCard
const COUNTRIES = [
  { code: 'CI', name: 'Cote d\'Ivoire', abbr: 'CI' },
  { code: 'FR', name: 'France', abbr: 'FR' },
  { code: 'SN', name: 'Senegal', abbr: 'SN' },
  { code: 'MA', name: 'Maroc', abbr: 'MA' },
  { code: 'US', name: 'Etats-Unis', abbr: 'US' },
  { code: 'CA', name: 'Canada', abbr: 'CA' },
  { code: 'GB', name: 'Royaume-Uni', abbr: 'GB' },
  { code: 'AE', name: 'Emirats Arabes Unis', abbr: 'AE' },
];

function AlumniCard({ alumni, onView, onContact }) {
  const country = COUNTRIES.find(c => c.code === alumni.country);

  return (
    <Card className="group">
      <Stack gap={4}>
        <Flex justify="between" align="start">
          <Inline gap={3}>
            <Avatar
              firstName={alumni.firstName}
              lastName={alumni.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={1}>
              <Inline gap={2}>
                <Title className="group-hover:text-primary-600 transition-colors">
                  {alumni.firstName} {alumni.lastName}
                </Title>
                {alumni.isMentor && (
                  <Badge variant="warning" className="bg-amber-500/10">
                    <Inline gap={1}>
                      <Star size={14} strokeWidth={1.5} fill="currentColor" />
                      Mentor
                    </Inline>
                  </Badge>
                )}
              </Inline>
              <Description>{alumni.promotion}</Description>
            </Stack>
          </Inline>
          <Badge variant="default" className="bg-gray-200 px-2 py-1 rounded-lg">
            {country?.abbr}
          </Badge>
        </Flex>

        <Stack gap={2}>
          <InfoRow icon={Briefcase}>
            <Strong>{alumni.currentPosition}</Strong>
          </InfoRow>
          <InfoRow icon={Building2}>{alumni.company}</InfoRow>
          <InfoRow icon={MapPin}>{alumni.location}, {country?.name}</InfoRow>
        </Stack>

        <Inline gap={1} className="flex-wrap">
          {alumni.skills.slice(0, 3).map((skill, i) => (
            <Badge key={i} variant="info" className="bg-primary-500/10 px-2 py-0.5 rounded-lg">
              {skill}
            </Badge>
          ))}
          {alumni.skills.length > 3 && (
            <Badge variant="default" className="bg-gray-200 px-2 py-0.5 rounded-lg">
              +{alumni.skills.length - 3}
            </Badge>
          )}
        </Inline>

        {alumni.achievements.length > 0 && (
          <Card className="p-3 bg-amber-500/10 rounded-xl">
            <Inline gap={1}>
              <Award size={14} strokeWidth={1.5} className="text-amber-600" />
              <Text variant="small" className="font-medium text-amber-600">{alumni.achievements[0]}</Text>
            </Inline>
          </Card>
        )}

        <CardFooter>
          <Flex justify="between" className="w-full">
            <Inline gap={1}>
              {alumni.linkedin && (
                <IconButton
                  icon={Linkedin}
                  variant="ghost"
                  onClick={() => window.open(`https://${alumni.linkedin}`, '_blank')}
                  title="LinkedIn"
                  className="hover:bg-blue-500/10 text-blue-600"
                />
              )}
              <IconButton
                icon={Mail}
                variant="ghost"
                onClick={() => onContact(alumni)}
                title="Contacter"
              />
            </Inline>
            <Button
              variant="primary"
              icon={ExternalLink}
              iconPosition="right"
              onClick={() => onView(alumni)}
            >
              Voir profil
            </Button>
          </Flex>
        </CardFooter>
      </Stack>
    </Card>
  );
}

function AlumniDetailModal({ alumni, onClose, onContact }) {
  const country = COUNTRIES.find(c => c.code === alumni.country);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title=""
      size="lg"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
          <Inline gap={2}>
            {alumni.isMentor && (
              <Button variant="secondary" icon={UserPlus}>
                Demander mentorat
              </Button>
            )}
            <Button variant="primary-solid" icon={Send} onClick={() => onContact(alumni)}>
              Contacter
            </Button>
          </Inline>
        </ActionBar>
      }
    >
      <Stack gap={6}>
        <Flex justify="between" align="start">
          <Inline gap={4}>
            <Avatar
              firstName={alumni.firstName}
              lastName={alumni.lastName}
              size="xl"
              shape="square"
            />
            <Stack gap={1}>
              <Inline gap={2}>
                <Title className="text-lg">{alumni.firstName} {alumni.lastName}</Title>
                {alumni.isMentor && (
                  <Badge variant="warning" className="bg-amber-500/10">
                    <Inline gap={1}>
                      <Star size={14} strokeWidth={1.5} fill="currentColor" />
                      Mentor disponible
                    </Inline>
                  </Badge>
                )}
              </Inline>
              <Description>{alumni.promotion}</Description>
            </Stack>
          </Inline>
          <Badge variant="default" className="bg-gray-100 px-3 py-1.5 rounded-lg text-sm font-medium">
            {country?.abbr}
          </Badge>
        </Flex>

        <ContentGrid columns={2}>
          <Stack gap={1} className="py-4 border-b border-gray-100">
            <InfoRow icon={Briefcase}>Poste actuel</InfoRow>
            <Title>{alumni.currentPosition}</Title>
            <Description>{alumni.company}</Description>
          </Stack>
          <Stack gap={1} className="py-4 border-b border-gray-100">
            <InfoRow icon={MapPin}>Localisation</InfoRow>
            <Title>{alumni.location}</Title>
            <Description>{country?.name}</Description>
          </Stack>
          <Stack gap={1} className="py-4 border-b border-gray-100">
            <InfoRow icon={Building2}>Secteur</InfoRow>
            <Title>{alumni.sector}</Title>
          </Stack>
          <Stack gap={1} className="py-4 border-b border-gray-100">
            <InfoRow icon={GraduationCap}>Diplome(e) en</InfoRow>
            <Title>{alumni.graduationYear}</Title>
          </Stack>
        </ContentGrid>

        {alumni.bio && (
          <Stack gap={2}>
            <Title>A propos</Title>
            <Description>{alumni.bio}</Description>
          </Stack>
        )}

        <Stack gap={2}>
          <Title>Competences</Title>
          <Inline gap={2} className="flex-wrap">
            {alumni.skills.map((skill, i) => (
              <Badge key={i} variant="info" className="bg-primary-500/10 px-3 py-1.5 rounded-lg text-sm font-medium">
                {skill}
              </Badge>
            ))}
          </Inline>
        </Stack>

        {alumni.achievements.length > 0 && (
          <Stack gap={2}>
            <Title>Distinctions</Title>
            <Stack gap={2}>
              {alumni.achievements.map((achievement, i) => (
                <Card key={i} className="p-3 bg-amber-500/10 rounded-lg">
                  <Inline gap={2}>
                    <Award size={14} strokeWidth={1.5} className="text-amber-600" />
                    <Text variant="value" className="text-amber-700">{achievement}</Text>
                  </Inline>
                </Card>
              ))}
            </Stack>
          </Stack>
        )}

        <Stack gap={2} className="py-4 border-b border-gray-100">
          <Title>Contact</Title>
          <Stack gap={2}>
            <a href={`mailto:${alumni.email}`} className="text-gray-600 hover:text-primary-600 transition-colors">
              <InfoRow icon={Mail}>{alumni.email}</InfoRow>
            </a>
            {alumni.phone && (
              <a href={`tel:${formatPhone(alumni.phone).replace(/\s/g, '')}`} className="text-gray-600 hover:text-primary-600 transition-colors">
                <InfoRow icon={Phone}>{formatPhone(alumni.phone)}</InfoRow>
              </a>
            )}
            {alumni.linkedin && (
              <a href={`https://${alumni.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-primary-600 transition-colors">
                <InfoRow icon={Linkedin}>{alumni.linkedin}</InfoRow>
              </a>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Modal>
  );
}

function AddAlumniModal({ onClose, onAdd }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    linkedin: '',
    graduationYear: 2024,
    promotion: '',
    currentPosition: '',
    company: '',
    sector: 'Tech / Startups',
    location: '',
    country: 'CI',
    bio: '',
    skills: [],
    isMentor: false,
  });
  const [newSkill, setNewSkill] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd({
      ...formData,
      isActive: true,
      achievements: [],
    });
    onClose();
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({...formData, skills: [...formData.skills, newSkill.trim()]});
      setNewSkill('');
    }
  };

  const removeSkill = (index) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((_, i) => i !== index)
    });
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Ajouter un alumni"
      size="md"
      footer={
        <ActionBar>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            Ajouter l'alumni
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <ContentGrid columns={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
              />
            </FormField>
          </ContentGrid>

          <FormField label="Email" required>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Annee de diplome" required>
              <Select
                fullWidth
                required
                value={formData.graduationYear}
                onChange={(e) => setFormData({...formData, graduationYear: parseInt(e.target.value)})}
              >
                {GRADUATION_YEARS.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Promotion" required>
              <Input
                type="text"
                required
                value={formData.promotion}
                onChange={(e) => setFormData({...formData, promotion: e.target.value})}
                placeholder="Ex: Tek3 2024"
              />
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Poste actuel" required>
              <Input
                type="text"
                required
                value={formData.currentPosition}
                onChange={(e) => setFormData({...formData, currentPosition: e.target.value})}
                placeholder="Ex: Software Engineer"
              />
            </FormField>
            <FormField label="Entreprise" required>
              <Input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
              />
            </FormField>
          </ContentGrid>

          <FormField label="Secteur" required>
            <ChipInput
              dataType="sector"
              singleValue
              value={formData.sector}
              onChange={(val) => setFormData({...formData, sector: val})}
              placeholder="Rechercher un secteur..."
            />
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Ville" required>
              <ChipInput
                dataType="city"
                singleValue
                value={formData.location}
                onChange={(val) => setFormData({...formData, location: val})}
                placeholder="Rechercher une ville..."
                metadata={{ country: formData.country }}
              />
            </FormField>
            <FormField label="Pays" required>
              <ChipInput
                dataType="country"
                singleValue
                value={formData.country}
                onChange={(val) => setFormData({...formData, country: val})}
                placeholder="Rechercher un pays..."
              />
            </FormField>
          </ContentGrid>

          <FormField label="LinkedIn">
            <Input
              type="text"
              value={formData.linkedin}
              onChange={(e) => setFormData({...formData, linkedin: e.target.value})}
              placeholder="linkedin.com/in/username"
            />
          </FormField>

          <FormField label="Competences">
            <Stack gap={2}>
              <Inline gap={2}>
                <Input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Ajouter une competence..."
                  className="flex-1"
                />
                <IconButton
                  icon={Plus}
                  variant="secondary"
                  onClick={addSkill}
                  className="bg-gray-100 hover:bg-gray-200"
                />
              </Inline>
              <Inline gap={2} className="flex-wrap">
                {formData.skills.map((skill, i) => (
                  <Badge key={i} variant="info" className="bg-primary-500/10 px-3 py-1.5 rounded-lg text-sm font-medium">
                    <Inline gap={1}>
                      {skill}
                      <button type="button" onClick={() => removeSkill(i)} className="hover:text-primary-800">
                        <Caption>&times;</Caption>
                      </button>
                    </Inline>
                  </Badge>
                ))}
              </Inline>
            </Stack>
          </FormField>

          <Checkbox
            label="Disponible comme mentor"
            checked={formData.isMentor}
            onChange={(e) => setFormData({...formData, isMentor: e.target.checked})}
          />
        </Stack>
      </form>
    </Modal>
  );
}

export default function Alumni() {
  const { alumni, fetchAlumni, addAlumni, loading } = useApiStore();
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');
  const [filterMentor, setFilterMentor] = useState(false);

  // Fetch alumni on mount
  useEffect(() => {
    if (alumni.length === 0) {
      fetchAlumni().catch(console.error);
    }
  }, [fetchAlumni, alumni.length]);

  const filteredAlumni = alumni.filter(a => {
    const matchesSearch = searchQuery === '' ||
      `${a.firstName} ${a.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.currentPosition.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesYear = filterYear === 'all' || a.graduationYear.toString() === filterYear;
    const matchesCountry = filterCountry === 'all' || a.country === filterCountry;
    const matchesMentor = !filterMentor || a.isMentor;
    return matchesSearch && matchesYear && matchesCountry && matchesMentor;
  });

  const handleContact = (alumniMember) => {
    window.location.href = `mailto:${alumniMember.email}?subject=Contact via Epitech Alumni Network`;
  };

  const stats = {
    total: alumni.length,
    mentors: alumni.filter(a => a.isMentor).length,
    countries: [...new Set(alumni.map(a => a.country))].length,
    international: alumni.filter(a => a.country !== 'CI').length,
  };

  const yearOptions = [
    { value: 'all', label: 'Toutes promotions' },
    ...GRADUATION_YEARS.map(year => ({ value: year.toString(), label: year.toString() }))
  ];

  const countryOptions = [
    { value: 'all', label: 'Tous pays' },
    ...COUNTRIES.map(c => ({ value: c.code, label: c.name }))
  ];

  return (
    <Page>
      <PageHeader
        title="Reseau Alumni"
        subtitle="Gerez et connectez-vous avec les anciens etudiants"
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setShowAddModal(true)}
          >
            Ajouter un alumni
          </Button>
        }
      />

      <StatsGrid columns={4}>
        <StatCard
          icon={Users}
          label="Total alumni"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={Star}
          label="Mentors disponibles"
          value={stats.mentors}
          color="orange"
        />
        <StatCard
          icon={Globe}
          label="Pays representes"
          value={stats.countries}
          color="green"
        />
        <StatCard
          icon={TrendingUp}
          label="A l'international"
          value={stats.international}
          color="purple"
        />
      </StatsGrid>

      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher un alumni..."
      >
        <FilterSelect
          value={filterYear}
          onChange={setFilterYear}
          options={yearOptions}
        />
        <FilterSelect
          value={filterCountry}
          onChange={setFilterCountry}
          options={countryOptions}
        />
        <Button
          variant={filterMentor ? 'primary' : 'secondary'}
          icon={Star}
          onClick={() => setFilterMentor(!filterMentor)}
          className={filterMentor ? 'bg-amber-500/10 text-amber-600' : ''}
        >
          Mentors
        </Button>
      </FilterBar>

      {filteredAlumni.length > 0 ? (
        <Grid columns={4} gap={4}>
          {filteredAlumni.map(member => (
            <AlumniCard
              key={member.id}
              alumni={member}
              onView={setSelectedAlumni}
              onContact={handleContact}
            />
          ))}
        </Grid>
      ) : (
        <EmptyState
          icon={Users}
          title="Aucun alumni trouve"
          description="Ajoutez des alumni pour developper votre reseau."
          action={() => setShowAddModal(true)}
          actionLabel="Ajouter un alumni"
          actionIcon={Plus}
        />
      )}

      {selectedAlumni && (
        <AlumniDetailModal
          alumni={selectedAlumni}
          onClose={() => setSelectedAlumni(null)}
          onContact={handleContact}
        />
      )}

      {showAddModal && (
        <AddAlumniModal
          onClose={() => setShowAddModal(false)}
          onAdd={(newAlumni) => {
            addAlumni(newAlumni);
            setShowAddModal(false);
          }}
        />
      )}
    </Page>
  );
}
