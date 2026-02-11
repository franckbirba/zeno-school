import React, { useState, useEffect } from 'react';
import { useURLTab } from '../../hooks';
import {
  Trophy, Award, Target, Star, TrendingUp, Medal, Crown,
  Plus, Search, Filter, X, Upload, Calendar, User, Zap,
  ChevronRight, Sparkles, Gift, Users, BarChart3, Code,
  FileCheck, Crosshair, CheckCircle
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Grid,
  Divider,
  Center,
  Modal,
  FilterBar,
  FilterSelect,
  Tabs,
  Tab,
  TabPanel,
  Button,
  FormField,
  Input,
  Select,
  Textarea,
  EmptyState,
  Description,
  Muted,
  LabelValue,
  ContentRow,
} from '../../components/ui';

const ACHIEVEMENT_TYPES = [
  { id: 'HACKATHON', label: 'Hackathon', color: 'bg-purple-500', lightColor: 'bg-purple-500/10', textColor: 'text-purple-600', Icon: Code },
  { id: 'COMPETITION', label: 'Competition', color: 'bg-orange-500', lightColor: 'bg-orange-500/10', textColor: 'text-orange-600', Icon: Trophy },
  { id: 'CERTIFICATION', label: 'Certification', color: 'bg-blue-500', lightColor: 'bg-blue-500/10', textColor: 'text-blue-600', Icon: FileCheck },
  { id: 'CHALLENGE', label: 'Challenge', color: 'bg-green-500', lightColor: 'bg-green-500/10', textColor: 'text-green-600', Icon: Crosshair },
  { id: 'MILESTONE', label: 'Jalon', color: 'bg-yellow-500', lightColor: 'bg-yellow-500/10', textColor: 'text-yellow-600', Icon: Star },
];

const RARITY_STYLES = {
  common: { bg: 'bg-gray-500/10', text: 'text-gray-600', label: 'Commun' },
  uncommon: { bg: 'bg-green-500/10', text: 'text-green-600', label: 'Rare' },
  rare: { bg: 'bg-blue-500/10', text: 'text-blue-600', label: 'Tres Rare' },
  epic: { bg: 'bg-purple-500/10', text: 'text-purple-600', label: 'Epique' },
  legendary: { bg: 'bg-yellow-500/10', text: 'text-yellow-600', label: 'Legendaire' },
};

function BadgeCard({ badge, count = 0 }) {
  const rarity = RARITY_STYLES[badge.rarity] || RARITY_STYLES.common;
  const BadgeIcon = badge.iconComponent || Award;

  return (
    <Stack gap={3} className={`py-4 border-b border-gray-100 transition-all ${count === 0 ? 'opacity-60 grayscale' : ''}`}>
      <Flex align="start" gap={3}>
        <Center className={`w-10 h-10 rounded-lg ${count === 0 ? 'bg-gray-100' : 'bg-gray-50'}`}>
          <BadgeIcon size={14} strokeWidth={1.5} className={count === 0 ? 'text-gray-400' : 'text-primary-600'} />
        </Center>
        <Stack gap={1} className="flex-1">
          <Flex justify="between" align="center">
            <span className="font-medium text-gray-900">{badge.name}</span>
            {count > 1 && (
              <Muted className="text-primary-600 font-medium">x{count}</Muted>
            )}
          </Flex>
          <Muted className={rarity.text}>{rarity.label}</Muted>
        </Stack>
      </Flex>
      <Description>{badge.description}</Description>
      <Flex justify="between" align="center">
        <Muted>Recompense</Muted>
        <Inline gap={1}>
          <Zap size={14} strokeWidth={1.5} fill="currentColor" className="text-primary-600" />
          <span className="text-sm font-medium text-primary-600">{badge.xp} XP</span>
        </Inline>
      </Flex>
    </Stack>
  );
}

function LeaderboardRow({ student, index }) {
  const getMedalIcon = () => {
    if (index === 0) return <Crown className="text-yellow-500" size={14} strokeWidth={1.5} fill="currentColor" />;
    if (index === 1) return <Medal className="text-gray-400" size={14} strokeWidth={1.5} fill="currentColor" />;
    if (index === 2) return <Medal className="text-orange-600" size={14} strokeWidth={1.5} fill="currentColor" />;
    return <span className="text-sm font-medium text-gray-400">#{index + 1}</span>;
  };

  return (
    <Flex gap={4} className="py-4 border-b border-gray-100 transition-all">
      <Center className="w-10">
        {getMedalIcon()}
      </Center>
      <Center className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-white text-sm font-medium">
        {student.firstName?.[0]}{student.lastName?.[0]}
      </Center>
      <Stack gap={0} className="flex-1">
        <span className="font-medium text-gray-900">{student.firstName} {student.lastName}</span>
        <Muted>{student.promoName}</Muted>
      </Stack>
      <Stack gap={0} className="text-right">
        <Inline gap={1} className="justify-end">
          <Zap size={14} strokeWidth={1.5} fill="currentColor" className="text-primary-600" />
          <span className="text-lg font-medium text-primary-600">{student.totalXP}</span>
        </Inline>
        <Muted>{student.badgeCount} badges</Muted>
      </Stack>
    </Flex>
  );
}

function AddAchievementModal({ isOpen, onClose, onAdd, students, badges }) {
  const [formData, setFormData] = useState({
    studentId: '',
    badgeId: '',
    type: 'HACKATHON',
    title: '',
    description: '',
    result: '',
    date: new Date().toISOString().split('T')[0],
    proof: null,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd(formData);
    onClose();
    // Reset form
    setFormData({
      studentId: '',
      badgeId: '',
      type: 'HACKATHON',
      title: '',
      description: '',
      result: '',
      date: new Date().toISOString().split('T')[0],
      proof: null,
    });
  };

  const selectedBadge = badges.find(b => (b._id || b.id) === formData.badgeId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enregistrer un achievement"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button icon={Award} onClick={handleSubmit}>Enregistrer l'achievement</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Etudiant" required>
            <Select
              fullWidth
              required
              value={formData.studentId}
              onChange={(e) => setFormData({...formData, studentId: e.target.value})}
            >
              <option value="">Selectionner un etudiant</option>
              {students.map(s => (
                <option key={s._id || s.id} value={s._id || s.id}>
                  {s.firstName} {s.lastName} - {s.promoName}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Type d'evenement" required>
            <Select
              fullWidth
              required
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
            >
              {ACHIEVEMENT_TYPES.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </Select>
          </FormField>

          <FormField label="Badge a attribuer" required>
            <Select
              fullWidth
              required
              value={formData.badgeId}
              onChange={(e) => setFormData({...formData, badgeId: e.target.value})}
            >
              <option value="">Selectionner un badge</option>
              {badges.map(b => (
                <option key={b._id || b.id} value={b._id || b.id}>{b.name} (+{b.xp} XP)</option>
              ))}
            </Select>
          </FormField>

          {selectedBadge && (
            <Card className="py-4">
              <Flex gap={2} align="center" className="mb-2">
                <Center className="w-8 h-8 rounded-lg bg-gray-50">
                  <Award size={14} strokeWidth={1.5} className="text-primary-600" />
                </Center>
                <Stack gap={0}>
                  <span className="font-medium text-gray-900">{selectedBadge.name}</span>
                  <Muted className="text-primary-600">+{selectedBadge.xp} XP - {RARITY_STYLES[selectedBadge.rarity]?.label || 'Commun'}</Muted>
                </Stack>
              </Flex>
              <Description>{selectedBadge.description}</Description>
            </Card>
          )}

          <FormField label="Titre" required>
            <Input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Ex: Vainqueur Hackathon Orange Digital Center"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Details de l'achievement..."
            />
          </FormField>

          <FormField label="Resultat / Classement">
            <Input
              type="text"
              value={formData.result}
              onChange={(e) => setFormData({...formData, result: e.target.value})}
              placeholder="Ex: 1ere place, Finaliste..."
            />
          </FormField>

          <FormField label="Date" required>
            <Input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
            />
          </FormField>

          <FormField label="Justificatif">
            <Center className="bg-gray-50 rounded-lg p-5 cursor-pointer hover:bg-gray-100 transition-colors border border-gray-100">
              <Stack gap={2} className="text-center">
                <Upload className="mx-auto text-gray-400" size={14} strokeWidth={1.5} />
                <Description>Cliquez ou glissez une image</Description>
                <Muted>(Photo, certificat, capture d'ecran)</Muted>
              </Stack>
            </Center>
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

export default function Achievements() {
  const {
    badges,
    achievements,
    students,
    promotions,
    fetchBadges,
    fetchAchievements,
    fetchStudents,
    fetchPromotions,
    addAchievement,
    getLeaderboard,
  } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('leaderboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterPromo, setFilterPromo] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    if (badges.length === 0) fetchBadges().catch(console.error);
    if (achievements.length === 0) fetchAchievements().catch(console.error);
    if (students.length === 0) fetchStudents().catch(console.error);
    if (promotions.length === 0) fetchPromotions().catch(console.error);
  }, [fetchBadges, fetchAchievements, fetchStudents, fetchPromotions, badges.length, achievements.length, students.length, promotions.length]);

  // Fetch leaderboard when filter changes
  useEffect(() => {
    const loadLeaderboard = async () => {
      setLoadingLeaderboard(true);
      try {
        const data = await getLeaderboard(filterPromo === 'all' ? null : filterPromo);
        setLeaderboard(data || []);
      } catch (error) {
        console.error('Error loading leaderboard:', error);
        setLeaderboard([]);
      } finally {
        setLoadingLeaderboard(false);
      }
    };
    loadLeaderboard();
  }, [filterPromo, getLeaderboard, achievements]);

  const topLeaderboard = leaderboard.slice(0, 10);

  const badgeDistribution = badges.map(badge => {
    const badgeId = badge._id || badge.id;
    const count = achievements.filter(a => {
      const aBadgeId = a.badgeId?._id || a.badgeId;
      return aBadgeId === badgeId;
    }).length;
    return { ...badge, count };
  });

  const handleAddAchievement = async (formData) => {
    try {
      await addAchievement(formData);
      setShowAddModal(false);
      // Refresh leaderboard
      const data = await getLeaderboard(filterPromo === 'all' ? null : filterPromo);
      setLeaderboard(data || []);
    } catch (error) {
      console.error('Error adding achievement:', error);
      alert('Erreur lors de l\'enregistrement');
    }
  };

  const stats = {
    totalAchievements: achievements.length,
    totalXP: achievements.reduce((sum, a) => sum + (a.xp || 0), 0),
    uniqueBadges: [...new Set(achievements.map(a => a.badgeId?._id || a.badgeId))].length,
    topStudent: leaderboard[0],
  };

  const promoOptions = [
    { value: 'all', label: 'Toutes les promotions' },
    ...promotions.map(p => ({ value: p._id || p.id, label: p.name }))
  ];

  return (
    <Page>
      <StatsGrid columns={4}>
        <StatCard
          icon={Trophy}
          label="Achievements enregistres"
          value={stats.totalAchievements}
          color="orange"
        />
        <StatCard
          icon={Zap}
          label="XP Total Distribue"
          value={stats.totalXP.toLocaleString()}
          color="purple"
        />
        <StatCard
          icon={Award}
          label="Badges Debloques"
          value={`${stats.uniqueBadges}/${badges.length}`}
          color="blue"
        />
        <StatCard
          icon={Crown}
          label="Etudiant Top 1"
          value={stats.topStudent ? `${stats.topStudent.firstName} ${stats.topStudent.lastName?.[0] || ''}.` : 'N/A'}
          subValue={stats.topStudent ? `${stats.topStudent.totalXP} XP` : ''}
          color="orange"
        />
      </StatsGrid>

      <Card>
        <CardContent>
          <Stack gap={0}>
            <Tabs value={activeTab} onChange={setActiveTab}>
              <Tab value="leaderboard" icon={TrendingUp}>Leaderboard</Tab>
              <Tab value="badges" icon={Award}>Catalogue Badges</Tab>
              <Tab value="achievements" icon={Sparkles}>Hall of Fame</Tab>
            </Tabs>

            <TabPanel value="leaderboard" activeValue={activeTab}>
              <Stack gap={4}>
                <FilterBar
                  actions={
                    <Button icon={Plus} onClick={() => setShowAddModal(true)}>
                      Nouvel Achievement
                    </Button>
                  }
                >
                  <FilterSelect
                    value={filterPromo}
                    onChange={setFilterPromo}
                    options={promoOptions}
                  />
                </FilterBar>

                <Stack gap={0}>
                  {topLeaderboard.map((student, index) => (
                    <LeaderboardRow key={student._id || index} student={student} index={index} />
                  ))}
                </Stack>

                {topLeaderboard.length === 0 && !loadingLeaderboard && (
                  <EmptyState
                    icon={Trophy}
                    title="Aucun classement disponible"
                    description="Enregistrez des achievements pour voir le leaderboard."
                  />
                )}
              </Stack>
            </TabPanel>

            <TabPanel value="badges" activeValue={activeTab}>
              <Stack gap={4}>
                <FilterBar
                  search={searchQuery}
                  onSearchChange={setSearchQuery}
                  searchPlaceholder="Rechercher un badge..."
                />

                <Grid columns={3} gap={0}>
                  {badgeDistribution
                    .filter(b => searchQuery === '' || b.name.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map(badge => (
                      <BadgeCard key={badge._id || badge.id} badge={badge} count={badge.count} />
                    ))}
                </Grid>

                {badges.length === 0 && (
                  <EmptyState
                    icon={Award}
                    title="Aucun badge disponible"
                    description="Creez des badges pour recompenser les etudiants."
                  />
                )}
              </Stack>
            </TabPanel>

            <TabPanel value="achievements" activeValue={activeTab}>
              <EmptyState
                icon={Sparkles}
                title="Hall of Fame"
                description="Les meilleurs achievements par categorie"
                action={() => setShowAddModal(true)}
                actionLabel="Nouvel Achievement"
                actionIcon={Plus}
              />
            </TabPanel>
          </Stack>
        </CardContent>
      </Card>

      <AddAchievementModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddAchievement}
        students={students}
        badges={badges}
      />
    </Page>
  );
}
