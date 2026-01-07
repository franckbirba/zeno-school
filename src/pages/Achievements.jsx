import React, { useState } from 'react';
import {
  Trophy, Award, Target, Star, TrendingUp, Medal, Crown,
  Plus, Search, Filter, X, Upload, Calendar, User, Zap,
  ChevronRight, Sparkles, Gift, Users, BarChart3
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

const ACHIEVEMENT_TYPES = [
  { id: 'HACKATHON', label: 'Hackathon', color: 'bg-purple-500', lightColor: 'bg-purple-100', textColor: 'text-purple-700', icon: '💻' },
  { id: 'COMPETITION', label: 'Compétition', color: 'bg-orange-500', lightColor: 'bg-orange-100', textColor: 'text-orange-700', icon: '🏆' },
  { id: 'CERTIFICATION', label: 'Certification', color: 'bg-blue-500', lightColor: 'bg-blue-100', textColor: 'text-blue-700', icon: '📜' },
  { id: 'CHALLENGE', label: 'Challenge', color: 'bg-green-500', lightColor: 'bg-green-100', textColor: 'text-green-700', icon: '🎯' },
  { id: 'MILESTONE', label: 'Jalon', color: 'bg-yellow-500', lightColor: 'bg-yellow-100', textColor: 'text-yellow-700', icon: '⭐' },
];

const RARITY_STYLES = {
  common: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Commun' },
  uncommon: { bg: 'bg-green-100', text: 'text-green-700', label: 'Rare' },
  rare: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Très Rare' },
  epic: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Épique' },
  legendary: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Légendaire' },
};

function StatCard({ icon: Icon, label, value, subValue, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function BadgeCard({ badge, count = 0 }) {
  const rarity = RARITY_STYLES[badge.rarity] || RARITY_STYLES.common;

  return (
    <div className={`bg-white rounded-xl border-2 ${count > 0 ? 'border-primary-200 shadow-md' : 'border-gray-100'} p-4 hover:shadow-lg transition-all ${count === 0 ? 'opacity-60 grayscale' : ''}`}>
      <div className="flex items-start gap-3 mb-3">
        <div className={`text-4xl ${count === 0 ? 'filter grayscale' : ''}`}>{badge.icon}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-semibold text-gray-900">{badge.name}</h4>
            {count > 1 && (
              <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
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
        <span className="text-gray-500">Récompense</span>
        <span className="font-bold text-primary-600 flex items-center gap-1">
          <Zap size={12} fill="currentColor" />
          {badge.xp} XP
        </span>
      </div>
    </div>
  );
}

function LeaderboardRow({ student, index }) {
  const getMedalIcon = () => {
    if (index === 0) return <Crown className="text-yellow-500" size={24} fill="currentColor" />;
    if (index === 1) return <Medal className="text-gray-400" size={24} fill="currentColor" />;
    if (index === 2) return <Medal className="text-orange-600" size={24} fill="currentColor" />;
    return <span className="text-lg font-bold text-gray-400">#{index + 1}</span>;
  };

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
      index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' : 'bg-white border-gray-100 hover:border-primary-200'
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
          <Zap size={20} fill="currentColor" />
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Enregistrer un achievement</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Étudiant *</label>
            <select
              required
              value={formData.studentId}
              onChange={(e) => setFormData({...formData, studentId: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Sélectionner un étudiant</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.firstName} {s.lastName} - {s.promoName}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type d'événement *</label>
            <select
              required
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {ACHIEVEMENT_TYPES.map(t => (
                <option key={t.id} value={t.id}>{t.icon} {t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Badge à attribuer *</label>
            <select
              required
              value={formData.badgeId}
              onChange={(e) => setFormData({...formData, badgeId: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Sélectionner un badge</option>
              {badges.map(b => (
                <option key={b.id} value={b.id}>{b.icon} {b.name} (+{b.xp} XP)</option>
              ))}
            </select>
          </div>

          {selectedBadge && (
            <div className="p-3 bg-primary-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{selectedBadge.icon}</span>
                <div>
                  <p className="font-semibold text-primary-900">{selectedBadge.name}</p>
                  <p className="text-xs text-primary-700">+{selectedBadge.xp} XP • {RARITY_STYLES[selectedBadge.rarity].label}</p>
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
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Détails de l'achievement..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Résultat / Classement</label>
            <input
              type="text"
              value={formData.result}
              onChange={(e) => setFormData({...formData, result: e.target.value})}
              placeholder="Ex: 1ère place, Finaliste..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justificatif</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-400 transition-colors cursor-pointer">
              <Upload className="mx-auto text-gray-400 mb-2" size={32} />
              <p className="text-sm text-gray-600">Cliquez ou glissez une image</p>
              <p className="text-xs text-gray-500 mt-1">(Photo, certificat, capture d'écran)</p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center gap-2"
            >
              <Award size={18} />
              Enregistrer l'achievement
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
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
  const [activeTab, setActiveTab] = useState('leaderboard'); // leaderboard | badges | achievements
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterPromo, setFilterPromo] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const leaderboard = getLeaderboard(filterPromo === 'all' ? null : filterPromo);
  const topLeaderboard = leaderboard.slice(0, 10);

  // Calculate badge distribution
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
          label="Achievements enregistrés"
          value={stats.totalAchievements}
          color="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          icon={Zap}
          label="XP Total Distribué"
          value={stats.totalXP.toLocaleString()}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={Award}
          label="Badges Débloqués"
          value={`${stats.uniqueBadges}/${badges.length}`}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={Crown}
          label="Étudiant Top 1"
          value={stats.topStudent ? `${stats.topStudent.firstName} ${stats.topStudent.lastName[0]}.` : 'N/A'}
          subValue={stats.topStudent ? `${stats.topStudent.totalXP} XP` : ''}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-100">
          <div className="flex gap-1 p-2">
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'leaderboard'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <TrendingUp size={16} />
              Leaderboard
            </button>
            <button
              onClick={() => setActiveTab('badges')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'badges'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Award size={16} />
              Catalogue Badges
            </button>
            <button
              onClick={() => setActiveTab('achievements')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'achievements'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Sparkles size={16} />
              Hall of Fame
            </button>
          </div>
        </div>

        <div className="p-4">
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <select
                    value={filterPromo}
                    onChange={(e) => setFilterPromo(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">Toutes les promotions</option>
                    {promotions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
                >
                  <Plus size={18} />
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
                  <Trophy className="mx-auto text-gray-300 mb-4" size={48} />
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
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Rechercher un badge..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                <Sparkles className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Hall of Fame</h3>
                <p className="text-gray-500 mb-4">Les meilleurs achievements par catégorie</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
                >
                  <Plus size={18} />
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
