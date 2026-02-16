import React, { useRef, useEffect } from 'react';
import { useEntityDetail } from '../../hooks';
import {
  Users,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Linkedin,
  MapPin,
  Briefcase,
  Building2,
  GraduationCap,
  Star,
  Award,
  ArrowLeft,
  Upload,
  Calendar,
  MoreVertical,
  Search,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Divider,
  ContentGrid,
  Card,
  CardContent,
  ActionBar,
  Title,
  Text,
  Strong,
  Muted,
  Description,
  EmptyState,
  Button,
  Badge,
  Avatar,
  IconButton,
  MiniDatasetSection,
  EntityLink,
  TextLink,
  Toggle,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../components/ui';

// Country config for display
const COUNTRY_CONFIG = {
  CI: { label: 'Cote d\'Ivoire', flag: '🇨🇮' },
  FR: { label: 'France', flag: '🇫🇷' },
  SN: { label: 'Senegal', flag: '🇸🇳' },
  MA: { label: 'Maroc', flag: '🇲🇦' },
  US: { label: 'USA', flag: '🇺🇸' },
  CA: { label: 'Canada', flag: '🇨🇦' },
  GB: { label: 'UK', flag: '🇬🇧' },
  AE: { label: 'EAU', flag: '🇦🇪' },
  BJ: { label: 'Benin', flag: '🇧🇯' },
  TG: { label: 'Togo', flag: '🇹🇬' },
  BF: { label: 'Burkina Faso', flag: '🇧🇫' },
  ML: { label: 'Mali', flag: '🇲🇱' },
  CM: { label: 'Cameroun', flag: '🇨🇲' },
  GA: { label: 'Gabon', flag: '🇬🇦' },
  CG: { label: 'Congo', flag: '🇨🇬' },
  GN: { label: 'Guinee', flag: '🇬🇳' },
  NE: { label: 'Niger', flag: '🇳🇪' },
  TD: { label: 'Tchad', flag: '🇹🇩' },
};

// Map Tailwind bg classes to hex colors for cursus colors
const TAILWIND_COLORS = {
  'bg-blue-500': '#3b82f6',
  'bg-green-500': '#22c55e',
  'bg-purple-500': '#a855f7',
  'bg-red-500': '#ef4444',
  'bg-orange-500': '#f97316',
  'bg-indigo-500': '#6366f1',
  'bg-pink-500': '#ec4899',
  'bg-teal-500': '#14b8a6',
  'bg-amber-500': '#f59e0b',
  'bg-cyan-500': '#06b6d4',
  'bg-emerald-500': '#10b981',
  'bg-violet-500': '#8b5cf6',
  'bg-rose-500': '#f43f5e',
  'bg-sky-500': '#0ea5e9',
  'bg-lime-500': '#84cc16',
  'bg-yellow-500': '#eab308',
};

function getCursusColor(colorClass) {
  return TAILWIND_COLORS[colorClass] || null;
}

// Format phone number (handles numbers and scientific notation strings)
function formatPhone(phone) {
  if (!phone) return '';
  // If it's a number, convert to string without scientific notation
  if (typeof phone === 'number') {
    return phone.toLocaleString('en-US', { useGrouping: false });
  }
  const str = String(phone);
  // Check if it's a string in scientific notation (e.g., "2.29E+13", "2,29E+13")
  if (/[eE][+-]?\d+/.test(str)) {
    // Parse and convert - handle both . and , as decimal separator
    const normalized = str.replace(',', '.');
    const num = parseFloat(normalized);
    if (!isNaN(num)) {
      return num.toLocaleString('en-US', { useGrouping: false });
    }
  }
  return str;
}

// Info row component
function InfoRow({ icon: Icon, label, children }) {
  return (
    <Flex gap={3} align="start">
      <Icon size={16} strokeWidth={1.5} className="text-[var(--text-muted)] mt-0.5 flex-shrink-0" />
      <Stack gap={0}>
        {label && <Muted className="text-xs">{label}</Muted>}
        <Text className="text-sm">{children}</Text>
      </Stack>
    </Flex>
  );
}

/**
 * AlumniDetail - Full page view for an alumni
 * Accessible via /alumni/:id
 */
export default function AlumniDetail() {
  const { entity: alumni, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'alumni',
    fetchAction: 'fetchAlumni',
  });
  const {
    updateAlumni,
    deleteAlumni,
    addAlumniExperience,
    updateAlumniExperience,
    deleteAlumniExperience,
    cursus,
    fetchCursus,
    promotions,
    fetchPromotions,
  } = useApiStore();

  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (cursus.length === 0) fetchCursus();
    if (promotions.length === 0) fetchPromotions();
  }, [fetchCursus, cursus.length, fetchPromotions, promotions.length]);
  const experiences = alumni?.experiences || [];

  // Get cursus color from promotion -> cursus
  const alumniPromotion = alumni?.promotionId
    ? promotions.find(p => String(p._id || p.id) === String(alumni.promotionId))
    : null;
  const alumniCursus = alumniPromotion?.cursusId
    ? cursus.find(c => String(c._id || c.id) === String(alumniPromotion.cursusId))
    : null;
  const cursusColor = getCursusColor(alumniCursus?.color);
  const cursusName = alumniCursus?.name || alumni?.cursusName;

  // Handle navigation
  const handleBack = () => navigate('/alumni');
  const handleEdit = () => navigate(`/alumni/${id}/edit`);
  const handleContact = () => {
    if (alumni?.email) {
      window.location.href = `mailto:${alumni.email}?subject=Contact via Epitech Alumni Network`;
    }
  };
  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer',
      message: `Supprimer ${alumni.firstName} ${alumni.lastName} du reseau alumni ?`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteAlumni(id);
          navigate('/alumni');
        } catch (error) {
          console.error('Error deleting alumni:', error);
          showToast('Erreur lors de la suppression', 'error');
        }
      },
    });
  };

  // Toggle job search status
  const handleToggleJobSearch = async () => {
    try {
      await updateAlumni(id, { jobSearchStatus: !alumni.jobSearchStatus });
    } catch (error) {
      console.error('Error updating job search status:', error);
    }
  };

  // Experience handlers
  const handleDeleteExperience = (experienceId) => {
    showConfirm({
      title: 'Supprimer',
      message: 'Supprimer cette experience ?',
      variant: 'danger',
      onConfirm: () => {
        deleteAlumniExperience(id, experienceId);
      },
    });
  };

  // Close/complete an experience
  const handleCloseExperience = async (experienceId) => {
    const today = new Date().toISOString().split('T')[0];
    try {
      await updateAlumniExperience(id, experienceId, {
        isCurrent: false,
        endDate: today,
      });
    } catch (error) {
      console.error('Error closing experience:', error);
    }
  };

  const handleImportCSV = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const csvText = event.target.result;
        const lines = csvText.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
          showToast('Le fichier CSV doit contenir un en-tete et au moins une ligne de donnees', 'warning');
          return;
        }

        // Parse header
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const requiredFields = ['position', 'company'];
        const hasRequired = requiredFields.every(f => headers.includes(f));
        if (!hasRequired) {
          showToast('Le CSV doit contenir au minimum les colonnes: position, company', 'warning');
          return;
        }

        // Parse data rows
        const experiencesData = [];
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          if (values.length < headers.length) continue;

          const exp = {};
          headers.forEach((header, idx) => {
            exp[header] = values[idx] || '';
          });

          // Map common CSV fields to our model
          experiencesData.push({
            position: exp.position || exp.poste || '',
            company: exp.company || exp.entreprise || '',
            contractType: exp.contracttype || exp.contrat || 'CDI',
            sector: exp.sector || exp.secteur || '',
            location: exp.location || exp.ville || '',
            country: exp.country || exp.pays || '',
            startDate: exp.startdate || exp.debut || '',
            endDate: exp.enddate || exp.fin || '',
            isCurrent: exp.iscurrent === 'true' || exp.actuel === 'oui',
            description: exp.description || '',
            skills: exp.skills || exp.competences || '',
          });
        }

        if (experiencesData.length > 0) {
          // Import experiences one by one via API
          let importedCount = 0;
          for (const expData of experiencesData) {
            try {
              await addAlumniExperience(id, expData);
              importedCount++;
            } catch (error) {
              console.error('Error importing experience:', error);
            }
          }
          showToast(`${importedCount} experience(s) importee(s) avec succes`, 'success');
        }
      } catch (error) {
        console.error('Error parsing CSV:', error);
        showToast('Erreur lors de l\'import du fichier CSV', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
  };

  // Not found state
  if (!alumni) {
    return (
      <Page>
        <EmptyState
          icon={Users}
          title="Alumni non trouve"
          description="Cet alumni n'existe pas ou a ete supprime."
          action={
            <Button onClick={handleBack} icon={ArrowLeft}>
              Retour aux alumni
            </Button>
          }
        />
      </Page>
    );
  }

  const country = COUNTRY_CONFIG[alumni.country] || { label: alumni.country || '—', flag: '🌍' };

  return (
    <Page>
      <PageHeader
        title={`${alumni.firstName} ${alumni.lastName}`}
        subtitle={alumni.promotion || alumni.promoName}
        actions={
          <Inline gap={2}>
            <Button variant="secondary" icon={Mail} onClick={handleContact}>
              Contacter
            </Button>
            <Button variant="secondary" icon={Edit2} onClick={handleEdit}>
              Modifier
            </Button>
            <Button variant="ghost" icon={Trash2} onClick={handleDelete} className="text-red-500 hover:bg-red-50" />
          </Inline>
        }
      />

      <Stack gap={6} className="mt-6">
        {/* Header card with avatar and badges */}
        <Card>
          <CardContent className="p-6">
            <Flex gap={6} align="start">
              <Avatar
                firstName={alumni.firstName}
                lastName={alumni.lastName}
                size="xl"
                shape="square"
              />
              <Stack gap={3} className="flex-1">
                <Flex justify="between" align="start">
                  <Inline gap={2}>
                    {alumni.jobSearchStatus && (
                      <Badge variant="success">
                        <Inline gap={1}>
                          <Search size={12} strokeWidth={2} />
                          Open to Work
                        </Inline>
                      </Badge>
                    )}
                    {alumni.isMentor && (
                      <Badge variant="warning">
                        <Inline gap={1}>
                          <Star size={12} strokeWidth={2} fill="currentColor" />
                          Mentor
                        </Inline>
                      </Badge>
                    )}
                  </Inline>
                  <Badge variant="default" className="text-lg px-3 py-1">
                    {country.flag} {country.label}
                  </Badge>
                </Flex>

                {alumni.bio && (
                  <Description className="text-sm">{alumni.bio}</Description>
                )}
              </Stack>
            </Flex>
          </CardContent>
        </Card>

        {/* Info grid */}
        <ContentGrid columns={2}>
          {/* Professional info */}
          <Card>
            <CardContent className="p-5">
              <Stack gap={4}>
                <Inline gap={2} align="center">
                  <Briefcase size={16} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                  <Title className="text-base">Situation professionnelle</Title>
                </Inline>
                <Divider />
                <Stack gap={3}>
                  {alumni.currentPosition && (
                    <InfoRow icon={Briefcase} label="Poste">
                      {alumni.currentPosition}
                    </InfoRow>
                  )}
                  {alumni.company && (
                    <InfoRow icon={Building2} label="Entreprise">
                      {alumni.company}
                    </InfoRow>
                  )}
                  {alumni.sector && (
                    <InfoRow icon={Building2} label="Secteur">
                      {alumni.sector}
                    </InfoRow>
                  )}
                  <InfoRow icon={MapPin} label="Localisation">
                    {alumni.location || '—'}, {country.flag} {country.label}
                  </InfoRow>
                </Stack>
                <Divider />
                <Flex justify="between" align="center">
                  <Stack gap={0}>
                    <Inline gap={2} align="center">
                      <Search size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                      <Strong className="text-sm">
                        En recherche d'emploi
                      </Strong>
                    </Inline>
                    <Muted className="text-xs ml-5">Visible par les recruteurs</Muted>
                  </Stack>
                  <Toggle
                    checked={alumni.jobSearchStatus || false}
                    onChange={handleToggleJobSearch}
                  />
                </Flex>
              </Stack>
            </CardContent>
          </Card>

          {/* Contact info */}
          <Card>
            <CardContent className="p-5">
              <Stack gap={4}>
                <Inline gap={2} align="center">
                  <Mail size={16} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                  <Title className="text-base">Contact</Title>
                </Inline>
                <Divider />
                <Stack gap={3}>
                  <InfoRow icon={Mail} label="Email">
                    <TextLink href={`mailto:${alumni.email}`} external>
                      {alumni.email}
                    </TextLink>
                  </InfoRow>
                  {alumni.phone && (
                    <InfoRow icon={Phone} label="Telephone">
                      <TextLink href={`tel:${formatPhone(alumni.phone).replace(/\s/g, '')}`} external>
                        {formatPhone(alumni.phone)}
                      </TextLink>
                    </InfoRow>
                  )}
                  {alumni.linkedin && (
                    <InfoRow icon={Linkedin} label="LinkedIn">
                      <TextLink
                        href={alumni.linkedin.startsWith('http') ? alumni.linkedin : `https://${alumni.linkedin}`}
                        external
                      >
                        {alumni.linkedin}
                      </TextLink>
                    </InfoRow>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </ContentGrid>

        {/* Formation */}
        <Card>
          <CardContent className="p-5">
            <Stack gap={4}>
              <Inline gap={2} align="center">
                <GraduationCap size={16} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                <Title className="text-base">Formation</Title>
              </Inline>
              <Divider />
              <ContentGrid columns={3}>
                <InfoRow icon={GraduationCap} label="Promotion">
                  {alumni.promotionId ? (
                    <EntityLink
                      type="promotion"
                      id={alumni.promotionId}
                      label={alumni.promotion || alumni.promoName}
                      variant="default"
                    />
                  ) : (
                    alumni.promotion || alumni.promoName || '—'
                  )}
                </InfoRow>
                {cursusName && (
                  <InfoRow icon={GraduationCap} label="Cursus">
                    {alumniCursus ? (
                      <EntityLink
                        type="cursus"
                        id={alumniCursus._id || alumniCursus.id}
                        label={cursusName}
                        variant="default"
                        style={{ color: cursusColor || undefined }}
                      />
                    ) : (
                      <Text style={{ color: cursusColor || undefined }}>{cursusName}</Text>
                    )}
                  </InfoRow>
                )}
                <InfoRow icon={GraduationCap} label="Annee de diplome">
                  {alumni.graduationYear || '—'}
                </InfoRow>
              </ContentGrid>
            </Stack>
          </CardContent>
        </Card>

        {/* Skills */}
        {alumni.skills && alumni.skills.length > 0 && (
          <Card>
            <CardContent className="p-5">
              <Stack gap={4}>
                <Title className="text-base">Competences</Title>
                <Divider />
                <Inline gap={2} className="flex-wrap">
                  {alumni.skills.map((skill, i) => (
                    <Badge key={i} variant="info" className="px-3 py-1.5">
                      {skill}
                    </Badge>
                  ))}
                </Inline>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Achievements */}
        {alumni.achievements && alumni.achievements.length > 0 && (
          <Card>
            <CardContent className="p-5">
              <Stack gap={4}>
                <Inline gap={2} align="center">
                  <Award size={16} strokeWidth={1.5} className="text-amber-500" />
                  <Title className="text-base">Distinctions</Title>
                </Inline>
                <Divider />
                <Stack gap={2}>
                  {alumni.achievements.map((achievement, i) => (
                    <Inline key={i} gap={2} className="p-3 bg-amber-50 rounded-lg">
                      <Award size={14} strokeWidth={1.5} className="text-amber-600" />
                      <Text className="text-sm text-amber-700">{achievement}</Text>
                    </Inline>
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Experiences - Mini Dataset */}
        <Card>
          <CardContent className="p-5">
            {/* Hidden file input for CSV import */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <MiniDatasetSection
              title="Parcours professionnel"
              icon={Briefcase}
              emptyTitle="Aucune experience enregistree"
              emptyDescription="Ajoutez les experiences professionnelles de cet alumni"
              data={experiences}
              addPath={`/alumni/${id}/experiences/new`}
              addLabel="Ajouter"
              headerActions={
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Upload}
                  onClick={handleImportCSV}
                >
                  Importer CSV
                </Button>
              }
              renderItem={(exp) => (
                <Flex justify="between" align="start" className="group">
                  <Stack gap={1}>
                    <Inline gap={2} align="center">
                      <Title className="text-sm">{exp.position}</Title>
                      {exp.isCurrent && (
                        <Badge variant="success" className="text-xs">Actuel</Badge>
                      )}
                    </Inline>
                    <Inline gap={2} align="center">
                      <Building2 size={12} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                      <Muted className="text-sm">{exp.company}</Muted>
                      {exp.contractType && (
                        <Badge variant="default" className="text-xs">{exp.contractType}</Badge>
                      )}
                    </Inline>
                    <Inline gap={4} className="mt-1">
                      {(exp.startDate || exp.endDate) && (
                        <Inline gap={1} align="center">
                          <Calendar size={12} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                          <Muted className="text-xs">
                            {formatDate(exp.startDate)} - {exp.isCurrent ? 'Present' : formatDate(exp.endDate)}
                          </Muted>
                        </Inline>
                      )}
                      {exp.location && (
                        <Inline gap={1} align="center">
                          <MapPin size={12} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                          <Muted className="text-xs">{exp.location}</Muted>
                        </Inline>
                      )}
                    </Inline>
                  </Stack>
                  <Inline gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    {exp.isCurrent && (
                      <IconButton
                        icon={CheckCircle}
                        size="sm"
                        variant="ghost"
                        className="text-green-600 hover:bg-green-50"
                        title="Clôturer ce poste"
                        onClick={(e) => {
                          e.stopPropagation();
                          showConfirm({
                            title: 'Clôturer',
                            message: 'Marquer ce poste comme terminé ?',
                            variant: 'danger',
                            onConfirm: () => handleCloseExperience(exp.id),
                          });
                        }}
                      />
                    )}
                    <IconButton
                      icon={Edit2}
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/alumni/${id}/experiences/${exp.id}/edit`);
                      }}
                    />
                    <IconButton
                      icon={Trash2}
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:bg-red-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteExperience(exp.id);
                      }}
                    />
                  </Inline>
                </Flex>
              )}
            />
          </CardContent>
        </Card>

        {/* Mentor section */}
        {alumni.isMentor && (
          <Card className="border-amber-200 bg-amber-50/50">
            <CardContent className="p-5">
              <Flex justify="between" align="center">
                <Inline gap={3}>
                  <Star size={20} strokeWidth={1.5} className="text-amber-500" fill="currentColor" />
                  <Stack gap={0}>
                    <Title className="text-base">Mentor disponible</Title>
                    <Muted className="text-sm">Cet alumni est disponible pour accompagner les etudiants actuels</Muted>
                  </Stack>
                </Inline>
                <Button variant="warning" icon={Mail} onClick={handleContact}>
                  Demander un mentorat
                </Button>
              </Flex>
            </CardContent>
          </Card>
        )}
      </Stack>
      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
