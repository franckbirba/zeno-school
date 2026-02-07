import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Search,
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
import { useAppStore } from '../store/appStore';
import { StatCard } from '../components/ui';

const JOB_TYPES = [
  { id: 'internship', label: 'Stage', color: 'bg-blue-500/10 text-blue-600' },
  { id: 'alternance', label: 'Alternance', color: 'bg-purple-500/10 text-purple-600' },
  { id: 'cdi', label: 'CDI', color: 'bg-green-500/10 text-green-600' },
  { id: 'cdd', label: 'CDD', color: 'bg-orange-500/10 text-orange-600' },
  { id: 'freelance', label: 'Freelance', color: 'bg-pink-500/10 text-pink-600' },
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
const initialOffers = [];
const initialApplications = [];

const APPLICATION_STATUS = {
  pending: { label: 'En attente', color: 'bg-gray-500/10 text-gray-600' },
  interview: { label: 'Entretien', color: 'bg-blue-500/10 text-blue-600' },
  accepted: { label: 'Accepte', color: 'bg-green-500/10 text-green-600' },
  rejected: { label: 'Refuse', color: 'bg-red-500/10 text-red-600' },
};

function JobCard({ offer, onView, onEdit, onDelete }) {
  const type = JOB_TYPES.find(t => t.id === offer.type);
  const daysLeft = Math.ceil((new Date(offer.deadline) - new Date()) / (1000 * 60 * 60 * 24));

  return (
    <div className="py-4 border-b border-gray-100 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center text-white font-semibold">
            {offer.company.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 group-hover:text-primary-500 transition-colors">
              {offer.title}
            </h4>
            <p className="text-sm text-gray-500">{offer.company}</p>
          </div>
        </div>
        <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${type?.color}`}>
          {type?.label}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{offer.description}</p>

      <div className="space-y-2 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-2">
          <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>{offer.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>{offer.duration}</span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>{offer.salary}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {offer.requirements.slice(0, 3).map((req, i) => (
          <span key={i} className="px-2.5 py-1 bg-gray-200/60 rounded-lg text-xs text-gray-600">
            {req}
          </span>
        ))}
        {offer.requirements.length > 3 && (
          <span className="px-2.5 py-1 bg-gray-200/60 rounded-lg text-xs text-gray-500">
            +{offer.requirements.length - 3}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-500 flex items-center gap-1.5">
            <Users size={14} strokeWidth={1.5} />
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
            className="text-sm text-primary-600 hover:text-primary-700 p-2 transition-colors"
          >
            <Eye size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onEdit(offer)}
            className="text-sm text-primary-600 hover:text-primary-700 p-2 transition-colors"
          >
            <Edit size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onDelete(offer.id)}
            className="text-sm text-red-500 hover:text-red-600 p-2 transition-colors"
          >
            <Trash2 size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

function JobDetailModal({ offer, onClose }) {
  const type = JOB_TYPES.find(t => t.id === offer.type);

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-lg">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-500 rounded-lg flex items-center justify-center text-white text-xl font-semibold">
                {offer.company.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{offer.title}</h2>
                <p className="text-gray-500">{offer.company}</p>
                <span className={`inline-block mt-1 px-2.5 py-1 rounded-lg text-xs font-medium ${type?.color}`}>
                  {type?.label}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 p-2 transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="p-6 pt-4 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <MapPin size={14} strokeWidth={1.5} />
                Localisation
              </div>
              <p className="font-medium text-gray-900">{offer.location}</p>
            </div>
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Clock size={14} strokeWidth={1.5} />
                Duree
              </div>
              <p className="font-medium text-gray-900">{offer.duration}</p>
            </div>
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <DollarSign size={14} strokeWidth={1.5} />
                Remuneration
              </div>
              <p className="font-medium text-gray-900">{offer.salary}</p>
            </div>
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Building2 size={14} strokeWidth={1.5} />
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
            <h4 className="font-semibold text-gray-900 mb-2">Competences requises</h4>
            <div className="flex flex-wrap gap-2">
              {offer.requirements.map((req, i) => (
                <span key={i} className="px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-lg text-sm font-medium">
                  {req}
                </span>
              ))}
            </div>
          </div>

          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Date limite</span>
              <span className="font-medium text-gray-900">
                {new Date(offer.deadline).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Contact</span>
              <a href={`mailto:${offer.contact}`} className="text-sm text-primary-600 hover:text-primary-700">
                {offer.contact}
              </a>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="text-sm text-primary-600 hover:text-primary-700 flex-1 flex items-center justify-center gap-2 py-2">
              <Send size={14} strokeWidth={1.5} />
              Diffuser aux etudiants
            </button>
            <button
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 py-2 px-4"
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {editJob ? 'Modifier l\'offre' : 'Nouvelle offre'}
            </h2>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 p-2 transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Titre du poste *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="Ex: Developpeur Full Stack - Stage"
              className="input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Entreprise *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                placeholder="Nom de l'entreprise"
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Localisation *</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Ex: Abidjan, Plateau"
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Type *</label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="input w-full"
              >
                {JOB_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Secteur *</label>
              <select
                required
                value={formData.sector}
                onChange={(e) => setFormData({...formData, sector: e.target.value})}
                className="input w-full"
              >
                {SECTORS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Decrivez le poste et les missions..."
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Competences requises</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newRequirement}
                onChange={(e) => setNewRequirement(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
                placeholder="Ex: React, Python..."
                className="input flex-1"
              />
              <button
                type="button"
                onClick={addRequirement}
                className="text-sm text-primary-600 hover:text-primary-700 px-3 py-2 transition-colors"
              >
                <Plus size={14} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.requirements.map((req, i) => (
                <span key={i} className="flex items-center gap-1 px-2.5 py-1 bg-primary-500/10 text-primary-600 rounded-lg text-sm">
                  {req}
                  <button type="button" onClick={() => removeRequirement(i)} className="text-sm text-primary-600 hover:text-primary-700">
                    <X size={14} strokeWidth={1.5} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Remuneration</label>
              <input
                type="text"
                value={formData.salary}
                onChange={(e) => setFormData({...formData, salary: e.target.value})}
                placeholder="Ex: 200 000 FCFA"
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Duree</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Ex: 6 mois"
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date limite *</label>
              <input
                type="date"
                required
                value={formData.deadline}
                onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email de contact *</label>
              <input
                type="email"
                required
                value={formData.contact}
                onChange={(e) => setFormData({...formData, contact: e.target.value})}
                placeholder="rh@entreprise.com"
                className="input w-full"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="text-sm text-primary-600 hover:text-primary-700 flex-1 py-2"
            >
              {editJob ? 'Enregistrer' : 'Publier l\'offre'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 py-2 px-4"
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
  // TODO: Load job offers from API
  // No mock data initialization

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

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
      </div>

      {/* Tabs */}
      <div className="bg-gray-50 rounded-2xl p-6">
        <div className="mb-6">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl inline-flex">
            <button
              onClick={() => setActiveTab('offers')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'offers'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Offres d'emploi
            </button>
            <button
              onClick={() => setActiveTab('applications')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'applications'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Candidatures
            </button>
            <button
              onClick={() => setActiveTab('partners')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'partners'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Partenaires
            </button>
          </div>
        </div>

        <div>
          {activeTab === 'offers' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative flex-1 md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
                    <input
                      type="text"
                      placeholder="Rechercher une offre..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="input w-full pl-10"
                    />
                  </div>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="input"
                  >
                    <option value="all">Tous les types</option>
                    {JOB_TYPES.map(t => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => { setEditOffer(null); setShowAddModal(true); }}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 w-full md:w-auto justify-center"
                >
                  <Plus size={14} strokeWidth={1.5} />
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
                  <Briefcase className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.5} />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune offre trouvee</h3>
                  <p className="text-gray-500">Publiez votre premiere offre d'emploi.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Etudiant</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Offre</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Entreprise</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Date</th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-500">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app.id} className="hover:bg-gray-100 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-medium text-gray-900">{app.studentName}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{app.offerTitle}</td>
                      <td className="py-3 px-4 text-gray-600">{app.company}</td>
                      <td className="py-3 px-4 text-gray-500">
                        {new Date(app.appliedAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-xl text-xs font-medium ${APPLICATION_STATUS[app.status].color}`}>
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
              <Building2 className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.5} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Partenaires entreprises</h3>
              <p className="text-gray-500 mb-4">Gerez vos partenariats avec les entreprises locales et internationales.</p>
              <button className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-2 mx-auto">
                <Plus size={14} strokeWidth={1.5} />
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
