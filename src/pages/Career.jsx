import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  MapPin,
  Clock,
  Building2,
  Users,
  ExternalLink,
  X,
  Edit,
  Trash2,
  Eye,
  Calendar,
  DollarSign,
  GraduationCap,
  Star,
  Filter,
  FileText,
  Send,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

const JOB_TYPES = [
  { id: 'internship', label: 'Stage', color: 'bg-blue-100 text-blue-700' },
  { id: 'alternance', label: 'Alternance', color: 'bg-purple-100 text-purple-700' },
  { id: 'cdi', label: 'CDI', color: 'bg-green-100 text-green-700' },
  { id: 'cdd', label: 'CDD', color: 'bg-orange-100 text-orange-700' },
  { id: 'freelance', label: 'Freelance', color: 'bg-pink-100 text-pink-700' },
];

const SECTORS = [
  'Tech / IT',
  'Finance',
  'Conseil',
  'E-commerce',
  'Santé',
  'Éducation',
  'Industrie',
  'Autre',
];

// Mock data
const initialOffers = [
  {
    id: 1,
    title: 'Développeur Full Stack - Stage',
    company: 'Orange Côte d\'Ivoire',
    location: 'Abidjan, Plateau',
    type: 'internship',
    sector: 'Tech / IT',
    description: 'Rejoignez notre équipe de développement pour travailler sur des projets innovants de transformation digitale.',
    requirements: ['React/Node.js', 'Git', 'API REST', 'Niveau Tek2 minimum'],
    salary: '150 000 - 250 000 FCFA',
    duration: '6 mois',
    postedAt: '2024-01-15',
    deadline: '2024-02-15',
    applications: 12,
    isActive: true,
    contact: 'rh@orange.ci',
  },
  {
    id: 2,
    title: 'Data Analyst - Alternance',
    company: 'MTN Côte d\'Ivoire',
    location: 'Abidjan, Cocody',
    type: 'alternance',
    sector: 'Tech / IT',
    description: 'Participez à l\'analyse des données clients et à l\'amélioration de nos services.',
    requirements: ['Python', 'SQL', 'Power BI', 'Statistiques'],
    salary: '200 000 - 300 000 FCFA',
    duration: '12 mois',
    postedAt: '2024-01-10',
    deadline: '2024-02-28',
    applications: 8,
    isActive: true,
    contact: 'careers@mtn.ci',
  },
  {
    id: 3,
    title: 'Développeur Mobile - CDI',
    company: 'Wave Mobile Money',
    location: 'Abidjan, Marcory',
    type: 'cdi',
    sector: 'Finance',
    description: 'Développez des fonctionnalités pour notre application mobile utilisée par des millions d\'utilisateurs.',
    requirements: ['Flutter/React Native', 'Firebase', '2 ans d\'expérience'],
    salary: '800 000 - 1 200 000 FCFA',
    duration: 'Indéterminée',
    postedAt: '2024-01-05',
    deadline: '2024-03-01',
    applications: 25,
    isActive: true,
    contact: 'jobs@wave.com',
  },
  {
    id: 4,
    title: 'Consultant IT Junior - Stage',
    company: 'Deloitte Afrique',
    location: 'Abidjan, Plateau',
    type: 'internship',
    sector: 'Conseil',
    description: 'Accompagnez nos clients dans leur transformation digitale au sein d\'une équipe expérimentée.',
    requirements: ['Excel avancé', 'PowerPoint', 'Anglais courant'],
    salary: '200 000 FCFA',
    duration: '4 mois',
    postedAt: '2024-01-12',
    deadline: '2024-02-20',
    applications: 18,
    isActive: true,
    contact: 'ci-careers@deloitte.com',
  },
];

const initialApplications = [
  { id: 1, studentId: 1, studentName: 'Jean Kouamé', offerId: 1, offerTitle: 'Développeur Full Stack - Stage', company: 'Orange CI', status: 'pending', appliedAt: '2024-01-16' },
  { id: 2, studentId: 2, studentName: 'Marie Koné', offerId: 1, offerTitle: 'Développeur Full Stack - Stage', company: 'Orange CI', status: 'interview', appliedAt: '2024-01-17' },
  { id: 3, studentId: 3, studentName: 'Paul Aka', offerId: 2, offerTitle: 'Data Analyst - Alternance', company: 'MTN CI', status: 'accepted', appliedAt: '2024-01-12' },
  { id: 4, studentId: 4, studentName: 'Fatou Diallo', offerId: 3, offerTitle: 'Développeur Mobile - CDI', company: 'Wave', status: 'rejected', appliedAt: '2024-01-08' },
];

const APPLICATION_STATUS = {
  pending: { label: 'En attente', color: 'bg-gray-100 text-gray-700' },
  interview: { label: 'Entretien', color: 'bg-blue-100 text-blue-700' },
  accepted: { label: 'Accepté', color: 'bg-green-100 text-green-700' },
  rejected: { label: 'Refusé', color: 'bg-red-100 text-red-700' },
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

function JobCard({ offer, onView, onEdit, onDelete }) {
  const type = JOB_TYPES.find(t => t.id === offer.type);
  const daysLeft = Math.ceil((new Date(offer.deadline) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-white font-bold">
            {offer.company.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {offer.title}
            </h4>
            <p className="text-sm text-gray-500">{offer.company}</p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${type?.color}`}>
          {type?.label}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{offer.description}</p>

      <div className="space-y-2 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-gray-400" />
          <span>{offer.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-gray-400" />
          <span>{offer.duration}</span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign size={14} className="text-gray-400" />
          <span>{offer.salary}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {offer.requirements.slice(0, 3).map((req, i) => (
          <span key={i} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">
            {req}
          </span>
        ))}
        {offer.requirements.length > 3 && (
          <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-500">
            +{offer.requirements.length - 3}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-500">
            <Users size={14} className="inline mr-1" />
            {offer.applications} candidatures
          </span>
          {daysLeft > 0 && (
            <span className={`${daysLeft <= 7 ? 'text-orange-600' : 'text-gray-500'}`}>
              {daysLeft}j restants
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(offer)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Eye size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => onEdit(offer)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Edit size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => onDelete(offer.id)}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} className="text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

function JobDetailModal({ offer, onClose }) {
  const type = JOB_TYPES.find(t => t.id === offer.type);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
                {offer.company.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{offer.title}</h2>
                <p className="text-gray-500">{offer.company}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${type?.color}`}>
                  {type?.label}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <MapPin size={14} />
                Localisation
              </div>
              <p className="font-medium text-gray-900">{offer.location}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Clock size={14} />
                Durée
              </div>
              <p className="font-medium text-gray-900">{offer.duration}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <DollarSign size={14} />
                Rémunération
              </div>
              <p className="font-medium text-gray-900">{offer.salary}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Building2 size={14} />
                Secteur
              </div>
              <p className="font-medium text-gray-900">{offer.sector}</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
            <p className="text-gray-600">{offer.description}</p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Compétences requises</h4>
            <div className="flex flex-wrap gap-2">
              {offer.requirements.map((req, i) => (
                <span key={i} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                  {req}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Date limite</span>
              <span className="font-medium text-gray-900">
                {new Date(offer.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Contact</span>
              <a href={`mailto:${offer.contact}`} className="font-medium text-primary-600 hover:underline">
                {offer.contact}
              </a>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
              <Send size={18} />
              Diffuser aux étudiants
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {editJob ? 'Modifier l\'offre' : 'Nouvelle offre'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre du poste *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Ex: Développeur Full Stack - Stage"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Entreprise *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                placeholder="Nom de l'entreprise"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Localisation *</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Ex: Abidjan, Plateau"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {JOB_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Secteur *</label>
              <select
                required
                value={formData.sector}
                onChange={(e) => setFormData({...formData, sector: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {SECTORS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Décrivez le poste et les missions..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Compétences requises</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newRequirement}
                onChange={(e) => setNewRequirement(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                placeholder="Ex: React, Python..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={addRequirement}
                className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.requirements.map((req, i) => (
                <span key={i} className="flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                  {req}
                  <button type="button" onClick={() => removeRequirement(i)} className="hover:text-primary-900">
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rémunération</label>
              <input
                type="text"
                value={formData.salary}
                onChange={(e) => setFormData({...formData, salary: e.target.value})}
                placeholder="Ex: 200 000 FCFA"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Durée</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Ex: 6 mois"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date limite *</label>
              <input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact *</label>
              <input
                type="email"
                required
                value={formData.contact}
                onChange={(e) => setFormData({...formData, contact: e.target.value})}
                placeholder="rh@entreprise.com"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {editJob ? 'Enregistrer' : 'Publier l\'offre'}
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

export default function Career() {
  const { jobOffers, addJobOffer, updateJobOffer, deleteJobOffer } = useAppStore();
  const [applications, setApplications] = useState(initialApplications);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [editOffer, setEditOffer] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [activeTab, setActiveTab] = useState('offers');

  // Initialize job offers if store is empty
  const initRef = React.useRef(false);
  React.useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    if (jobOffers.length === 0) {
      initialOffers.forEach(offer => addJobOffer(offer));
    }
  }, []);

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
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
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

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Briefcase}
          label="Offres actives"
          value={stats.activeOffers}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={FileText}
          label="Candidatures"
          value={stats.totalApplications}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={Award}
          label="Étudiants placés"
          value={stats.placedStudents}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de placement"
          value={`${stats.placementRate}%`}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-100">
          <div className="flex gap-1 p-2">
            <button
              onClick={() => setActiveTab('offers')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'offers'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Offres d'emploi
            </button>
            <button
              onClick={() => setActiveTab('applications')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'applications'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Candidatures
            </button>
            <button
              onClick={() => setActiveTab('partners')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'partners'
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Partenaires
            </button>
          </div>
        </div>

        <div className="p-4">
          {activeTab === 'offers' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="Rechercher une offre..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">Tous les types</option>
                    {JOB_TYPES.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => { setEditOffer(null); setShowAddModal(true); }}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium w-full md:w-auto justify-center"
                >
                  <Plus size={18} />
                  Nouvelle offre
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredOffers.map(offer => (
                  <JobCard
                    key={offer.id}
                    offer={offer}
                    onView={setSelectedOffer}
                    onEdit={(offer) => { setEditOffer(offer); setShowAddModal(true); }}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

              {filteredOffers.length === 0 && (
                <div className="text-center py-12">
                  <Briefcase className="mx-auto text-gray-300 mb-4" size={48} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune offre trouvée</h3>
                  <p className="text-gray-500">Publiez votre première offre d'emploi.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Étudiant</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Offre</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Entreprise</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                    <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <span className="font-medium text-gray-900">{app.studentName}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{app.offerTitle}</td>
                      <td className="py-3 px-4 text-gray-600">{app.company}</td>
                      <td className="py-3 px-4 text-gray-500">
                        {new Date(app.appliedAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${APPLICATION_STATUS[app.status].color}`}>
                          {APPLICATION_STATUS[app.status].label}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'partners' && (
            <div className="text-center py-12">
              <Building2 className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Partenaires entreprises</h3>
              <p className="text-gray-500 mb-4">Gérez vos partenariats avec les entreprises locales et internationales.</p>
              <button className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
                <Plus size={18} />
                Ajouter un partenaire
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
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
    </div>
  );
}
