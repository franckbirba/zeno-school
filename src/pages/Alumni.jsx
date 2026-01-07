import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  MapPin,
  Briefcase,
  Building2,
  GraduationCap,
  Calendar,
  Mail,
  Phone,
  Linkedin,
  Globe,
  X,
  Edit,
  Eye,
  Filter,
  Star,
  Award,
  TrendingUp,
  MessageSquare,
  UserPlus,
  ExternalLink,
  Send,
  Heart
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

const GRADUATION_YEARS = [2024, 2023, 2022, 2021, 2020, 2019, 2018];

const SECTORS = [
  'Tech / Startups',
  'Finance / Banque',
  'Conseil',
  'E-commerce',
  'Télécommunications',
  'Industrie',
  'Santé',
  'Éducation',
  'Freelance',
  'Entrepreneuriat',
];

const COUNTRIES = [
  { code: 'CI', name: 'Côte d\'Ivoire', flag: '🇨🇮' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'SN', name: 'Sénégal', flag: '🇸🇳' },
  { code: 'MA', name: 'Maroc', flag: '🇲🇦' },
  { code: 'US', name: 'États-Unis', flag: '🇺🇸' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'GB', name: 'Royaume-Uni', flag: '🇬🇧' },
  { code: 'AE', name: 'Émirats Arabes Unis', flag: '🇦🇪' },
];

// Mock alumni data
const initialAlumni = [
  {
    id: 1,
    firstName: 'Amadou',
    lastName: 'Diallo',
    email: 'amadou.diallo@gmail.com',
    phone: '+225 07 00 00 01',
    linkedin: 'linkedin.com/in/amadoudiallo',
    graduationYear: 2022,
    promotion: 'Tek3 2022',
    currentPosition: 'Senior Software Engineer',
    company: 'Orange Digital Center',
    sector: 'Télécommunications',
    location: 'Abidjan',
    country: 'CI',
    bio: 'Passionné par le développement web et mobile. Mentor pour les étudiants actuels.',
    skills: ['React', 'Node.js', 'Python', 'AWS'],
    isMentor: true,
    isActive: true,
    achievements: ['Speaker TEDx Abidjan 2023', 'Mentor Epitech'],
  },
  {
    id: 2,
    firstName: 'Fatou',
    lastName: 'Koné',
    email: 'fatou.kone@outlook.com',
    phone: '+33 6 00 00 02',
    linkedin: 'linkedin.com/in/fatoukone',
    graduationYear: 2021,
    promotion: 'Tek3 2021',
    currentPosition: 'Data Scientist',
    company: 'Société Générale',
    sector: 'Finance / Banque',
    location: 'Paris',
    country: 'FR',
    bio: 'Spécialiste en Machine Learning et analyse de données financières.',
    skills: ['Python', 'TensorFlow', 'SQL', 'Spark'],
    isMentor: true,
    isActive: true,
    achievements: ['Prix Innovation Data 2023'],
  },
  {
    id: 3,
    firstName: 'Ibrahim',
    lastName: 'Traoré',
    email: 'ibrahim.traore@wave.com',
    phone: '+225 07 00 00 03',
    linkedin: 'linkedin.com/in/ibrahimtraore',
    graduationYear: 2020,
    promotion: 'Tek3 2020',
    currentPosition: 'CTO',
    company: 'TechStartup CI',
    sector: 'Entrepreneuriat',
    location: 'Abidjan',
    country: 'CI',
    bio: 'Co-fondateur et CTO. Entrepreneur dans le secteur fintech.',
    skills: ['Architecture', 'Leadership', 'Flutter', 'Firebase'],
    isMentor: true,
    isActive: true,
    achievements: ['Forbes 30 Under 30 Africa', 'Fondateur TechStartup CI'],
  },
  {
    id: 4,
    firstName: 'Marie',
    lastName: 'Bamba',
    email: 'marie.bamba@deloitte.com',
    phone: '+225 07 00 00 04',
    linkedin: 'linkedin.com/in/mariebamba',
    graduationYear: 2022,
    promotion: 'Tek3 2022',
    currentPosition: 'Consultant IT Senior',
    company: 'Deloitte Afrique',
    sector: 'Conseil',
    location: 'Abidjan',
    country: 'CI',
    bio: 'Experte en transformation digitale pour les grandes entreprises.',
    skills: ['SAP', 'Cloud', 'Gestion de projet', 'Agile'],
    isMentor: false,
    isActive: true,
    achievements: [],
  },
  {
    id: 5,
    firstName: 'Moussa',
    lastName: 'Coulibaly',
    email: 'moussa.coulibaly@google.com',
    phone: '+1 650 000 0005',
    linkedin: 'linkedin.com/in/moussacoulibaly',
    graduationYear: 2019,
    promotion: 'Tek3 2019',
    currentPosition: 'Software Engineer',
    company: 'Google',
    sector: 'Tech / Startups',
    location: 'San Francisco',
    country: 'US',
    bio: 'Travaille sur les produits Google Cloud. Passionné par l\'IA.',
    skills: ['Go', 'Kubernetes', 'GCP', 'Machine Learning'],
    isMentor: true,
    isActive: true,
    achievements: ['Google Peer Bonus Award', 'Speaker Google I/O'],
  },
  {
    id: 6,
    firstName: 'Aïcha',
    lastName: 'Ouattara',
    email: 'aicha.ouattara@mtn.ci',
    phone: '+225 07 00 00 06',
    linkedin: 'linkedin.com/in/aichaouattara',
    graduationYear: 2023,
    promotion: 'Tek3 2023',
    currentPosition: 'Product Manager',
    company: 'MTN Côte d\'Ivoire',
    sector: 'Télécommunications',
    location: 'Abidjan',
    country: 'CI',
    bio: 'Gestion de produits digitaux pour les services mobiles.',
    skills: ['Product Management', 'UX', 'Data Analysis', 'Scrum'],
    isMentor: false,
    isActive: true,
    achievements: [],
  },
  {
    id: 7,
    firstName: 'Paul',
    lastName: 'Aka',
    email: 'paul.aka@freelance.com',
    phone: '+225 07 00 00 07',
    linkedin: 'linkedin.com/in/paulaka',
    graduationYear: 2021,
    promotion: 'Tek3 2021',
    currentPosition: 'Freelance Full Stack Developer',
    company: 'Indépendant',
    sector: 'Freelance',
    location: 'Abidjan',
    country: 'CI',
    bio: 'Développeur freelance spécialisé dans les applications web et mobile.',
    skills: ['React', 'React Native', 'Node.js', 'MongoDB'],
    isMentor: true,
    isActive: true,
    achievements: ['Top Rated Upwork'],
  },
  {
    id: 8,
    firstName: 'Sarah',
    lastName: 'Konaté',
    email: 'sarah.konate@amazon.com',
    phone: '+1 206 000 0008',
    linkedin: 'linkedin.com/in/sarahkonate',
    graduationYear: 2020,
    promotion: 'Tek3 2020',
    currentPosition: 'Senior DevOps Engineer',
    company: 'Amazon Web Services',
    sector: 'Tech / Startups',
    location: 'Seattle',
    country: 'US',
    bio: 'Spécialiste infrastructure cloud et automatisation.',
    skills: ['AWS', 'Terraform', 'Docker', 'CI/CD'],
    isMentor: true,
    isActive: true,
    achievements: ['AWS Hero', 'Conference Speaker'],
  },
];

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function AlumniCard({ alumni, onView, onContact }) {
  const country = COUNTRIES.find(c => c.code === alumni.country);

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-lg font-bold">
            {alumni.firstName[0]}{alumni.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                {alumni.firstName} {alumni.lastName}
              </h4>
              {alumni.isMentor && (
                <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs font-medium flex items-center gap-0.5">
                  <Star size={10} fill="currentColor" />
                  Mentor
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{alumni.promotion}</p>
          </div>
        </div>
        <span className="text-2xl" title={country?.name}>{country?.flag}</span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Briefcase size={14} className="text-gray-400" />
          <span className="text-gray-900 font-medium">{alumni.currentPosition}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Building2 size={14} className="text-gray-400" />
          <span>{alumni.company}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MapPin size={14} className="text-gray-400" />
          <span>{alumni.location}, {country?.name}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 mb-4">
        {alumni.skills.slice(0, 3).map((skill, i) => (
          <span key={i} className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded text-xs font-medium">
            {skill}
          </span>
        ))}
        {alumni.skills.length > 3 && (
          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
            +{alumni.skills.length - 3}
          </span>
        )}
      </div>

      {alumni.achievements.length > 0 && (
        <div className="mb-4 p-2 bg-yellow-50 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-yellow-700">
            <Award size={12} />
            <span className="font-medium">{alumni.achievements[0]}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2">
          {alumni.linkedin && (
            <a
              href={`https://${alumni.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
              title="LinkedIn"
            >
              <Linkedin size={16} className="text-blue-600" />
            </a>
          )}
          <button
            onClick={() => onContact(alumni)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Contacter"
          >
            <Mail size={16} className="text-gray-500" />
          </button>
        </div>
        <button
          onClick={() => onView(alumni)}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
        >
          Voir profil
          <ExternalLink size={14} />
        </button>
      </div>
    </div>
  );
}

function AlumniDetailModal({ alumni, onClose, onContact }) {
  const country = COUNTRIES.find(c => c.code === alumni.country);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="relative">
          <div className="h-32 bg-gradient-to-r from-primary-500 to-primary-700"></div>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            <X size={18} className="text-white" />
          </button>
          <div className="absolute -bottom-12 left-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold border-4 border-white shadow-lg">
              {alumni.firstName[0]}{alumni.lastName[0]}
            </div>
          </div>
        </div>

        <div className="pt-16 px-6 pb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {alumni.firstName} {alumni.lastName}
                </h2>
                {alumni.isMentor && (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium flex items-center gap-1">
                    <Star size={12} fill="currentColor" />
                    Mentor disponible
                  </span>
                )}
              </div>
              <p className="text-gray-500 mt-1">{alumni.promotion}</p>
            </div>
            <span className="text-3xl">{country?.flag}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Briefcase size={14} />
                Poste actuel
              </div>
              <p className="font-semibold text-gray-900">{alumni.currentPosition}</p>
              <p className="text-sm text-gray-600">{alumni.company}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <MapPin size={14} />
                Localisation
              </div>
              <p className="font-semibold text-gray-900">{alumni.location}</p>
              <p className="text-sm text-gray-600">{country?.name}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <Building2 size={14} />
                Secteur
              </div>
              <p className="font-semibold text-gray-900">{alumni.sector}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">
                <GraduationCap size={14} />
                Diplômé(e) en
              </div>
              <p className="font-semibold text-gray-900">{alumni.graduationYear}</p>
            </div>
          </div>

          {alumni.bio && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-2">À propos</h4>
              <p className="text-gray-600">{alumni.bio}</p>
            </div>
          )}

          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-2">Compétences</h4>
            <div className="flex flex-wrap gap-2">
              {alumni.skills.map((skill, i) => (
                <span key={i} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {alumni.achievements.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-2">Distinctions</h4>
              <div className="space-y-2">
                {alumni.achievements.map((achievement, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 bg-yellow-50 rounded-lg">
                    <Award size={16} className="text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-800">{achievement}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 bg-gray-50 rounded-xl mb-6">
            <h4 className="font-semibold text-gray-900 mb-3">Contact</h4>
            <div className="space-y-2">
              <a href={`mailto:${alumni.email}`} className="flex items-center gap-2 text-gray-600 hover:text-primary-600">
                <Mail size={16} />
                <span>{alumni.email}</span>
              </a>
              {alumni.phone && (
                <a href={`tel:${alumni.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-primary-600">
                  <Phone size={16} />
                  <span>{alumni.phone}</span>
                </a>
              )}
              {alumni.linkedin && (
                <a href={`https://${alumni.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-600 hover:text-primary-600">
                  <Linkedin size={16} />
                  <span>{alumni.linkedin}</span>
                </a>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => onContact(alumni)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
            >
              <Send size={18} />
              Contacter
            </button>
            {alumni.isMentor && (
              <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-yellow-400 text-yellow-700 rounded-xl hover:bg-yellow-50 transition-colors font-medium">
                <UserPlus size={18} />
                Demander mentorat
              </button>
            )}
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Ajouter un alumni</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Année de diplôme *</label>
              <select
                required
                value={formData.graduationYear}
                onChange={(e) => setFormData({...formData, graduationYear: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {GRADUATION_YEARS.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Promotion *</label>
              <input
                type="text"
                required
                value={formData.promotion}
                onChange={(e) => setFormData({...formData, promotion: e.target.value})}
                placeholder="Ex: Tek3 2024"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Poste actuel *</label>
              <input
                type="text"
                required
                value={formData.currentPosition}
                onChange={(e) => setFormData({...formData, currentPosition: e.target.value})}
                placeholder="Ex: Software Engineer"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Entreprise *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ville *</label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                placeholder="Ex: Abidjan"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pays *</label>
              <select
                required
                value={formData.country}
                onChange={(e) => setFormData({...formData, country: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {COUNTRIES.map(c => (
                  <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
            <input
              type="text"
              value={formData.linkedin}
              onChange={(e) => setFormData({...formData, linkedin: e.target.value})}
              placeholder="linkedin.com/in/username"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Compétences</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Ajouter une compétence..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill, i) => (
                <span key={i} className="flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 rounded-full text-sm">
                  {skill}
                  <button type="button" onClick={() => removeSkill(i)} className="hover:text-primary-900">
                    <X size={14} />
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
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="isMentor" className="text-sm text-gray-700">Disponible comme mentor</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              Ajouter l'alumni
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

export default function Alumni() {
  const { alumni, addAlumni } = useAppStore();
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterYear, setFilterYear] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');
  const [filterMentor, setFilterMentor] = useState(false);

  // Initialize alumni if store is empty
  const initRef = React.useRef(false);
  React.useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    if (alumni.length === 0) {
      initialAlumni.forEach(alum => addAlumni(alum));
    }
  }, []);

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
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={Star}
          label="Mentors disponibles"
          value={stats.mentors}
          color="bg-yellow-100 text-yellow-600"
        />
        <StatCard
          icon={Globe}
          label="Pays représentés"
          value={stats.countries}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={TrendingUp}
          label="À l'international"
          value={stats.international}
          color="bg-purple-100 text-purple-600"
        />
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Rechercher un alumni..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Toutes promotions</option>
              {GRADUATION_YEARS.map(year => (
                <option key={year} value={year.toString()}>{year}</option>
              ))}
            </select>
            <select
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Tous pays</option>
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
              ))}
            </select>
            <button
              onClick={() => setFilterMentor(!filterMentor)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
                filterMentor
                  ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                  : 'border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Star size={16} fill={filterMentor ? 'currentColor' : 'none'} />
              Mentors
            </button>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium w-full lg:w-auto justify-center"
          >
            <Plus size={18} />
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
        <div className="bg-white rounded-2xl p-12 text-center">
          <Users className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun alumni trouvé</h3>
          <p className="text-gray-500 mb-4">Ajoutez des alumni pour développer votre réseau.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            <Plus size={18} />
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
            setAlumni([...alumni, newAlumni]);
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}
