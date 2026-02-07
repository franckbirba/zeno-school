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
    <div className={`bg-gray-50 rounded-2xl p-6 transition-all ${count === 0 ? 'opacity-60 grayscale' : ''}`}>
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${count === 0 ? 'bg-gray-200' : 'bg-primary-500/10'}`}>
          <BadgeIcon size={20} strokeWidth={1.75} className={count === 0 ? 'text-gray-400' : 'text-primary-600'} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-semibold text-gray-900">{badge.name}</h4>
            {count > 1 && (
              <span className="text-xs font-bold text-primary-600 bg-primary-500/10 px-2 py-0.5 rounded-full">
                x{count}
              </span>
            )}
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${rarity.bg} ${rarity.text} font-medium`}>
            {rarity.label}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-3">{badge.description}</p>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Recompense</span>
        <span className="font-bold text-primary-600 flex items-center gap-1">
          <Zap size={12} strokeWidth={1.75} fill="currentColor" />
          {badge.xp} XP
        </span>
      </div>
    </div>
  );
}

function LeaderboardRow({ student, index }) {
  const getMedalIcon = () => {
    if (index === 0) return <Crown className="text-yellow-500" size={20} strokeWidth={1.75} fill="currentColor" />;
    if (index === 1) return <Medal className="text-gray-400" size={20} strokeWidth={1.75} fill="currentColor" />;
    if (index === 2) return <Medal className="text-orange-600" size={20} strokeWidth={1.75} fill="currentColor" />;
    return <span className="text-lg font-bold text-gray-400">#{index + 1}</span>;
  };

  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
      index < 3 ? 'bg-yellow-500/10' : 'bg-gray-50'
    }`}>
      <div className="w-12 flex items-center justify-center">
        {getMedalIcon()}
      </div>
      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
        {student.firstName[0]}{student.lastName[0]}
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900">{student.firstName} {student.lastName}</h4>
        <p className="text-sm text-gray-500">{student.promoName}</p>
      </div>
      <div className="text-right">
        <p className="text-2xl font-bold text-primary-600 flex items-center gap-1">
          <Zap size={18} strokeWidth={1.75} fill="currentColor" />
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 sticky top-0 bg-white rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Enregistrer un achievement</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={18} strokeWidth={1.75} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Etudiant *</label>
            <select
              required
              value={formData.studentId}
              onChange={(e) => setFormData({...formData, studentId: e.target.value})}
              className="input w-full"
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
              className="input w-full"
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
              className="input w-full"
            >
              <option value="">Selectionner un badge</option>
              {badges.map(b => (
                <option key={b.id} value={b.id}>{b.name} (+{b.xp} XP)</option>
              ))}
            </select>
          </div>

          {selectedBadge && (
            <div className="p-4 bg-primary-500/10 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                  <Award size={18} strokeWidth={1.75} className="text-primary-600" />
                </div>
                <div>
                  <p className="font-semibold text-primary-900">{selectedBadge.name}</p>
                  <p className="text-xs text-primary-700">+{selectedBadge.xp} XP - {RARITY_STYLES[selectedBadge.rarity].label}</p>
                </div>
              </div>
              <p className="text-sm text-primary-800">{selectedBadge.description}</p>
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
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Details de l'achievement..."
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resultat / Classement</label>
            <input
              type="text"
              value={formData.result}
              onChange={(e) => setFormData({...formData, result: e.target.value})}
              placeholder="Ex: 1ere place, Finaliste..."
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justificatif</label>
            <div className="bg-gray-100 rounded-xl p-6 text-center cursor-pointer hover:bg-gray-200 transition-colors">
              <Upload className="mx-auto text-gray-400 mb-2" size={28} strokeWidth={1.75} />
              <p className="text-sm text-gray-600">Cliquez ou glissez une image</p>
              <p className="text-xs text-gray-500 mt-1">(Photo, certificat, capture d'ecran)</p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="btn-primary flex-1"
            >
              <Award size={18} strokeWidth={1.75} />
              Enregistrer l'achievement
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-6"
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
      <div className="bg-gray-50 rounded-2xl p-6">
        <div className="mb-6">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl inline-flex">
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'leaderboard'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <TrendingUp size={16} strokeWidth={1.75} />
              Leaderboard
            </button>
            <button
              onClick={() => setActiveTab('badges')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'badges'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Award size={16} strokeWidth={1.75} />
              Catalogue Badges
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'achievements'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Sparkles size={16} strokeWidth={1.75} />
              Hall of Fame
            </button>
          </div>
        </div>

        <div>
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <select
                    value={filterPromo}
                    onChange={(e) => setFilterPromo(e.target.value)}
                    className="input"
                  >
                    <option value="all">Toutes les promotions</option>
                    {promotions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="btn-primary"
                >
                  <Plus size={18} strokeWidth={1.75} />
                  Nouvel Achievement
                </button>
              </div>

              <div className="space-y-2">
                {topLeaderboard.map((student, index) => (
                  <LeaderboardRow key={student.id} student={student} index={index} />
                ))}
              </div>

              {topLeaderboard.length === 0 && (
                <div className="text-center py-12">
                  <Trophy className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.75} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun classement disponible</h3>
                  <p className="text-gray-500">Enregistrez des achievements pour voir le leaderboard.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} strokeWidth={1.75} />
                  <input
                    type="text"
                    placeholder="Rechercher un badge..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input w-full pl-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                <Sparkles className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.75} />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Hall of Fame</h3>
                <p className="text-gray-500 mb-4">Les meilleurs achievements par categorie</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="btn-primary"
                >
                  <Plus size={18} strokeWidth={1.75} />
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
