import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab, useURLFilter, useURLSearch } from '../../hooks';
import {
  Trophy, Award, TrendingUp, Medal, Crown,
  Plus, Zap, Sparkles,
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  StatsGrid,
  StatCard,
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Grid,
  Center,
  FilterBar,
  FilterSelect,
  Tabs,
  Tab,
  TabPanel,
  Button,
  EmptyState,
  Description,
  Strong,
  Muted,
  Toast,
  useToast,
  EntityLink,
} from '../../components/ui';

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
            <Strong>{badge.name}</Strong>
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
          <Strong className="text-sm text-primary-600">{badge.xp} XP</Strong>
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
    return <Strong className="text-sm text-gray-400">#{index + 1}</Strong>;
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
        <EntityLink type="student" id={student._id || student.id} label={`${student.firstName} ${student.lastName}`} variant="plain" className="font-medium" />
        {student.promotionId
          ? <EntityLink type="promotion" id={student.promotionId} label={student.promoName} variant="subtle" />
          : <Muted>{student.promoName}</Muted>
        }
      </Stack>
      <Stack gap={0} className="text-right">
        <Inline gap={1} className="justify-end">
          <Zap size={14} strokeWidth={1.5} fill="currentColor" className="text-primary-600" />
          <Strong className="text-lg text-primary-600">{student.totalXP}</Strong>
        </Inline>
        <Muted>{student.badgeCount} badges</Muted>
      </Stack>
    </Flex>
  );
}

export default function Achievements() {
  const navigate = useNavigate();
  const {
    badges,
    achievements,
    students,
    promotions,
    fetchBadges,
    fetchAchievements,
    fetchStudents,
    fetchPromotions,
    getLeaderboard,
  } = useApiStore();

  const { toastProps } = useToast();
  const [activeTab, setActiveTab] = useURLTab('leaderboard');
  const [filterPromo, setFilterPromo] = useURLFilter('promo', 'all');
  const [searchQuery, setSearchQuery] = useURLSearch();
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
                    <Button icon={Plus} onClick={() => navigate('/achievements/new')}>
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
                action={() => navigate('/achievements/new')}
                actionLabel="Nouvel Achievement"
                actionIcon={Plus}
              />
            </TabPanel>
          </Stack>
        </CardContent>
      </Card>

      <Toast {...toastProps} />
    </Page>
  );
}
