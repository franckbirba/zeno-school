import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  MapPin,
  Briefcase,
  Building2,
  GraduationCap,
  Mail,
  Phone,
  Linkedin,
  Globe,
  X,
  Star,
  Award,
  TrendingUp,
  UserPlus,
  ExternalLink,
  Send
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { StatCard } from '../components/ui';

const GRADUATION_YEARS = [2024, 2023, 2022, 2021, 2020, 2019, 2018];

const SECTORS = [
  'Tech / Startups',
  'Finance / Banque',
  'Conseil',
  'E-commerce',
  'Telecommunications',
  'Industrie',
  'Sante',
  'Education',
  'Freelance',
  'Entrepreneuriat',
];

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
    <div className="py-4 border-b border-gray-100 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center text-white text-sm font-semibold">
            {alumni.firstName[0]}{alumni.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
                {alumni.firstName} {alumni.lastName}
              </h4>
              {alumni.isMentor && (
                <span className="px-2 py-0.5 bg-amber-500/10 text-amber-600 rounded-lg text-xs font-medium flex items-center gap-1">
                  <Star size={14} strokeWidth={1.5} fill="currentColor" />
                  Mentor
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{alumni.promotion}</p>
          </div>
        </div>
        <span className="px-2 py-1 bg-gray-200 text-gray-600 rounded-lg text-xs font-medium" title={country?.name}>
          {country?.abbr}
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Briefcase size={14} strokeWidth={1.5} className="text-gray-400" />
          <span className="text-gray-900 font-medium">{alumni.currentPosition}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Building2 size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>{alumni.company}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
          <span>{alumni.location}, {country?.name}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {alumni.skills.slice(0, 3).map((skill, i) => (
          <span key={i} className="px-2 py-0.5 bg-primary-500/10 text-primary-600 rounded-lg text-xs font-medium">
            {skill}
          </span>
        ))}
        {alumni.skills.length > 3 && (
          <span className="px-2 py-0.5 bg-gray-200 text-gray-500 rounded-lg text-xs">
            +{alumni.skills.length - 3}
          </span>
        )}
      </div>

      {alumni.achievements.length > 0 && (
        <div className="mb-4 p-3 bg-amber-500/10 rounded-xl">
          <div className="flex items-center gap-1.5 text-xs text-amber-600">
            <Award size={14} strokeWidth={1.5} />
            <span className="font-medium">{alumni.achievements[0]}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-1">
          {alumni.linkedin && (
            <a
              href={`https://${alumni.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hover:bg-blue-500/10 rounded-xl transition-colors"
              title="LinkedIn"
            >
              <Linkedin size={14} strokeWidth={1.5} className="text-blue-600" />
            </a>
          )}
          <button
            onClick={() => onContact(alumni)}
            className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
            title="Contacter"
          >
            <Mail size={14} strokeWidth={1.5} className="text-gray-500" />
          </button>
        </div>
        <button
          onClick={() => onView(alumni)}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
        >
          Voir profil
          <ExternalLink size={14} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

function AlumniDetailModal({ alumni, onClose, onContact }) {
  const country = COUNTRIES.find(c => c.code === alumni.country);

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="relative">
          <div className="h-32 bg-primary-500 rounded-t-lg"></div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            <X size={14} strokeWidth={1.5} className="text-white" />
          </button>
          <div className="absolute -bottom-12 left-6">
            <div className="w-24 h-24 rounded-lg bg-primary-500 flex items-center justify-center text-white text-2xl font-semibold">
              {alumni.firstName[0]}{alumni.lastName[0]}
            </div>
          </div>
        </div>

        <div className="pt-16 px-6 pb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="heading-2 text-gray-900">
                  {alumni.firstName} {alumni.lastName}
                </h2>
                {alumni.isMentor && (
                  <span className="px-2 py-1 bg-amber-500/10 text-amber-600 rounded-lg text-xs font-medium flex items-center gap-1">
                    <Star size={14} strokeWidth={1.5} fill="currentColor" />
                    Mentor disponible
                  </span>
                )}
              </div>
              <p className="text-gray-500 mt-1">{alumni.promotion}</p>
            </div>
            <span className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
              {country?.abbr}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Briefcase size={14} strokeWidth={1.5} />
                Poste actuel
              </div>
              <p className="font-medium text-gray-900">{alumni.currentPosition}</p>
              <p className="text-sm text-gray-600">{alumni.company}</p>
            </div>
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <MapPin size={14} strokeWidth={1.5} />
                Localisation
              </div>
              <p className="font-medium text-gray-900">{alumni.location}</p>
              <p className="text-sm text-gray-600">{country?.name}</p>
            </div>
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Building2 size={14} strokeWidth={1.5} />
                Secteur
              </div>
              <p className="font-medium text-gray-900">{alumni.sector}</p>
            </div>
            <div className="py-4 border-b border-gray-100">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <GraduationCap size={14} strokeWidth={1.5} />
                Diplome(e) en
              </div>
              <p className="font-medium text-gray-900">{alumni.graduationYear}</p>
            </div>
          </div>

          {alumni.bio && (
            <div className="mb-6">
              <h4 className="heading-3 text-gray-900 mb-2">A propos</h4>
              <p className="text-gray-600">{alumni.bio}</p>
            </div>
          )}

          <div className="mb-6">
            <h4 className="heading-3 text-gray-900 mb-2">Competences</h4>
            <div className="flex flex-wrap gap-2">
              {alumni.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-lg text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {alumni.achievements.length > 0 && (
            <div className="mb-6">
              <h4 className="heading-3 text-gray-900 mb-2">Distinctions</h4>
              <div className="space-y-2">
                {alumni.achievements.map((achievement, i) => (
                  <div key={i} className="flex items-center gap-2 p-3 bg-amber-500/10 rounded-lg">
                    <Award size={14} strokeWidth={1.5} className="text-amber-600" />
                    <span className="text-sm font-medium text-amber-700">{achievement}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="py-4 border-b border-gray-100 mb-6">
            <h4 className="heading-3 text-gray-900 mb-3">Contact</h4>
            <div className="space-y-2">
              <a href={`mailto:${alumni.email}`} className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
                <Mail size={14} strokeWidth={1.5} />
                <span>{alumni.email}</span>
              </a>
              {alumni.phone && (
                <a href={`tel:${alumni.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
                  <Phone size={14} strokeWidth={1.5} />
                  <span>{alumni.phone}</span>
                </a>
              )}
              {alumni.linkedin && (
                <a href={`https://${alumni.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-600 hover:text-primary-600 transition-colors">
                  <Linkedin size={14} strokeWidth={1.5} />
                  <span>{alumni.linkedin}</span>
                </a>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => onContact(alumni)}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              <Send size={14} strokeWidth={1.5} />
              Contacter
            </button>
            {alumni.isMentor && (
              <button className="btn-secondary flex items-center justify-center gap-2 px-4">
                <UserPlus size={14} strokeWidth={1.5} />
                Demander mentorat
              </button>
            )}
            <button
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 px-4"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <h2 className="heading-2 text-gray-900">Ajouter un alumni</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 pt-0 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Prenom *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="input w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Annee de diplome *</label>
              <select
                required
                value={formData.graduationYear}
                onChange={(e) => setFormData({...formData, graduationYear: parseInt(e.target.value)})}
                className="input w-full"
              >
                {GRADUATION_YEARS.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Promotion *</label>
              <input
                type="text"
                required
                value={formData.promotion}
                onChange={(e) => setFormData({...formData, promotion: e.target.value})}
                placeholder="Ex: Tek3 2024"
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Poste actuel *</label>
              <input
                type="text"
                required
                value={formData.currentPosition}
                onChange={(e) => setFormData({...formData, currentPosition: e.target.value})}
                placeholder="Ex: Software Engineer"
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Entreprise *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                className="input w-full"
              />
            </div>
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Ville *</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Ex: Abidjan"
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Pays *</label>
              <select
                required
                value={formData.country}
                onChange={(e) => setFormData({...formData, country: e.target.value})}
                className="input w-full"
              >
                {COUNTRIES.map(c => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">LinkedIn</label>
            <input
              type="text"
              value={formData.linkedin}
              onChange={(e) => setFormData({...formData, linkedin: e.target.value})}
              placeholder="linkedin.com/in/username"
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Competences</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Ajouter une competence..."
                className="input flex-1"
              />
              <button
                type="button"
                onClick={addSkill}
                className="p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Plus size={14} strokeWidth={1.5} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill, i) => (
                <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-lg text-sm font-medium">
                  {skill}
                  <button type="button" onClick={() => removeSkill(i)} className="hover:text-primary-800">
                    <X size={14} strokeWidth={1.5} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isMentor"
              checked={formData.isMentor}
              onChange={(e) => setFormData({...formData, isMentor: e.target.checked})}
              className="w-4 h-4 text-primary-600 bg-gray-100 rounded focus:ring-primary-500"
            />
            <label htmlFor="isMentor" className="text-sm text-gray-700">Disponible comme mentor</label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="btn-primary flex-1"
            >
              Ajouter l'alumni
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 px-6"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Alumni() {
  const { alumni, addAlumni } = useAppStore();
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');
  const [filterMentor, setFilterMentor] = useState(false);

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

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
      </div>

      {/* Toolbar */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Rechercher un alumni..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input w-full pl-10"
              />
            </div>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="input"
            >
              <option value="all">Toutes promotions</option>
              {GRADUATION_YEARS.map(year => (
                <option key={year} value={year.toString()}>{year}</option>
              ))}
            </select>
            <select
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
              className="input"
            >
              <option value="all">Tous pays</option>
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
            <button
              onClick={() => setFilterMentor(!filterMentor)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-colors font-medium ${
                filterMentor
                  ? 'bg-amber-500/10 text-amber-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Star size={14} strokeWidth={1.5} fill={filterMentor ? 'currentColor' : 'none'} />
              Mentors
            </button>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 w-full lg:w-auto justify-center"
          >
            <Plus size={14} strokeWidth={1.5} />
            Ajouter un alumni
          </button>
        </div>
      </div>

      {/* Alumni Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredAlumni.map(member => (
          <AlumniCard
            key={member.id}
            alumni={member}
            onView={setSelectedAlumni}
            onContact={handleContact}
          />
        ))}
      </div>

      {filteredAlumni.length === 0 && (
        <div className="py-4 border-b border-gray-100 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.5} />
          <h3 className="heading-3 text-gray-900 mb-2">Aucun alumni trouve</h3>
          <p className="text-gray-500 mb-4">Ajoutez des alumni pour developper votre reseau.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-2"
          >
            <Plus size={14} strokeWidth={1.5} />
            Ajouter un alumni
          </button>
        </div>
      )}

      {/* Modals */}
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
    </div>
  );
}
