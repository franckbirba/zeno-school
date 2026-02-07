import React, { useState } from 'react';
import {
  Trophy, Award, Target, Star, TrendingUp, Medal, Crown,
  Plus, Search, Filter, X, Upload, Calendar, User, Zap,
  ChevronRight, Sparkles, Gift, Users, BarChart3, Code,
  FileCheck, Crosshair, CheckCircle
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { StatCard } from '../components/ui';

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
    <div className={`py-4 border-b border-gray-100 transition-all ${count === 0 ? 'opacity-60 grayscale' : ''}`}>
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${count === 0 ? 'bg-gray-100' : 'bg-gray-50'}`}>
          <BadgeIcon size={14} strokeWidth={1.5} className={count === 0 ? 'text-gray-400' : 'text-primary-600'} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-medium text-gray-900">{badge.name}</h4>
            {count > 1 && (
              <span className="text-xs font-medium text-primary-600">
                x{count}
              </span>
            )}
          </div>
          <span className={`text-xs ${rarity.text} font-medium`}>
            {rarity.label}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-3">{badge.description}</p>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Recompense</span>
        <span className="font-medium text-primary-600 flex items-center gap-1">
          <Zap size={14} strokeWidth={1.5} fill="currentColor" />
          {badge.xp} XP
        </span>
      </div>
    </div>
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
    <div className="flex items-center gap-4 py-4 border-b border-gray-100 transition-all">
      <div className="w-10 flex items-center justify-center">
        {getMedalIcon()}
      </div>
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-medium">
        {student.firstName[0]}{student.lastName[0]}
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-gray-900">{student.firstName} {student.lastName}</h4>
        <p className="text-sm text-gray-500">{student.promoName}</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-medium text-primary-600 flex items-center gap-1">
          <Zap size={14} strokeWidth={1.5} fill="currentColor" />
          {student.totalXP}
        </p>
        <p className="text-xs text-gray-500">{student.badgeCount} badges</p>
      </div>
    </div>
  );
}

function AddAchievementModal({ onClose, onAdd }) {
  const { students, badges } = useAppStore();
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

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(formData);
    onClose();
  };

  const selectedBadge = badges.find(b => b.id === formData.badgeId);
  const selectedType = ACHIEVEMENT_TYPES.find(t => t.id === formData.type);

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Enregistrer un achievement</h2>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 pt-0 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Etudiant *</label>
            <select
              required
              value={formData.studentId}
              onChange={(e) => setFormData({...formData, studentId: e.target.value})}
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Selectionner un etudiant</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.firstName} {s.lastName} - {s.promoName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type d'evenement *</label>
            <select
              required
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            >
              {ACHIEVEMENT_TYPES.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Badge a attribuer *</label>
            <select
              required
              value={formData.badgeId}
              onChange={(e) => setFormData({...formData, badgeId: e.target.value})}
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            >
              <option value="">Selectionner un badge</option>
              {badges.map(b => (
                <option key={b.id} value={b.id}>{b.name} (+{b.xp} XP)</option>
              ))}
            </select>
          </div>

          {selectedBadge && (
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                  <Award size={14} strokeWidth={1.5} className="text-primary-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{selectedBadge.name}</p>
                  <p className="text-xs text-primary-600">+{selectedBadge.xp} XP - {RARITY_STYLES[selectedBadge.rarity].label}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">{selectedBadge.description}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Ex: Vainqueur Hackathon Orange Digital Center"
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Details de l'achievement..."
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resultat / Classement</label>
            <input
              type="text"
              value={formData.result}
              onChange={(e) => setFormData({...formData, result: e.target.value})}
              placeholder="Ex: 1ere place, Finaliste..."
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full border-0 focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justificatif</label>
            <div className="bg-gray-50 rounded-lg p-5 text-center cursor-pointer hover:bg-gray-100 transition-colors border border-gray-100">
              <Upload className="mx-auto text-gray-400 mb-2" size={14} strokeWidth={1.5} />
              <p className="text-sm text-gray-600">Cliquez ou glissez une image</p>
              <p className="text-xs text-gray-500 mt-1">(Photo, certificat, capture d'ecran)</p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1.5 flex-1 justify-center py-2"
            >
              <Award size={14} strokeWidth={1.5} />
              Enregistrer l'achievement
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Achievements() {
  const { students, badges, achievements, addAchievement, getLeaderboard, promotions } = useAppStore();
  const [activeTab, setActiveTab] = useState('leaderboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterPromo, setFilterPromo] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const leaderboard = getLeaderboard(filterPromo === 'all' ? null : filterPromo);
  const topLeaderboard = leaderboard.slice(0, 10);

  const badgeDistribution = badges.map(badge => {
    const count = achievements.filter(a => a.badgeId === badge.id).length;
    return { ...badge, count };
  });

  const handleAddAchievement = (formData) => {
    addAchievement(formData);
    setShowAddModal(false);
  };

  const stats = {
    totalAchievements: achievements.length,
    totalXP: achievements.reduce((sum, a) => sum + (a.xp || 0), 0),
    uniqueBadges: [...new Set(achievements.map(a => a.badgeId))].length,
    topStudent: leaderboard[0],
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
          value={stats.topStudent ? `${stats.topStudent.firstName} ${stats.topStudent.lastName[0]}.` : 'N/A'}
          subValue={stats.topStudent ? `${stats.topStudent.totalXP} XP` : ''}
          color="orange"
        />
      </div>

      {/* Tabs */}
      <div className="border border-gray-100 rounded-lg">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'leaderboard'
                  ? 'text-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <TrendingUp size={14} strokeWidth={1.5} />
              Leaderboard
            </button>
            <button
              onClick={() => setActiveTab('badges')}
              className={`text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'badges'
                  ? 'text-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Award size={14} strokeWidth={1.5} />
              Catalogue Badges
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`text-sm font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'achievements'
                  ? 'text-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Sparkles size={14} strokeWidth={1.5} />
              Hall of Fame
            </button>
          </div>
        </div>

        <div className="p-5">
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <select
                    value={filterPromo}
                    onChange={(e) => setFilterPromo(e.target.value)}
                    className="px-3 py-2 text-sm bg-gray-50 rounded-lg border-0 focus:ring-1 focus:ring-primary-500"
                  >
                    <option value="all">Toutes les promotions</option>
                    {promotions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1.5"
                >
                  <Plus size={14} strokeWidth={1.5} />
                  Nouvel Achievement
                </button>
              </div>

              <div>
                {topLeaderboard.map((student, index) => (
                  <LeaderboardRow key={student.id} student={student} index={index} />
                ))}
              </div>

              {topLeaderboard.length === 0 && (
                <div className="text-center py-12">
                  <Trophy className="mx-auto text-gray-300 mb-4" size={14} strokeWidth={1.5} />
                  <h3 className="text-base font-medium text-gray-900 mb-2">Aucun classement disponible</h3>
                  <p className="text-sm text-gray-500">Enregistrez des achievements pour voir le leaderboard.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Rechercher un badge..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-3 py-2 text-sm bg-gray-50 rounded-lg w-full pl-9 border-0 focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">
                {badgeDistribution
                  .filter(b => searchQuery === '' || b.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(badge => (
                    <BadgeCard key={badge.id} badge={badge} count={badge.count} />
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-4">
              <div className="text-center py-12">
                <Sparkles className="mx-auto text-gray-300 mb-4" size={14} strokeWidth={1.5} />
                <h3 className="text-base font-medium text-gray-900 mb-2">Hall of Fame</h3>
                <p className="text-sm text-gray-500 mb-4">Les meilleurs achievements par categorie</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1.5 mx-auto"
                >
                  <Plus size={14} strokeWidth={1.5} />
                  Nouvel Achievement
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <AddAchievementModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddAchievement}
        />
      )}
    </div>
  );
}
