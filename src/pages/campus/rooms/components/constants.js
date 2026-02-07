import {
  Monitor,
  Wind,
  Wifi,
  Laptop,
  Printer,
  Tv,
  Server,
  Speaker,
  Camera,
  Thermometer,
  Armchair,
  Package,
  Wrench,
  CheckCircle2,
  Check,
  XCircle,
  BookOpen,
  Users,
  Code,
  GraduationCap,
  Shield,
  Calendar,
} from 'lucide-react';

export const ROOM_TYPE_LABELS = {
  classroom: 'Salle de classe',
  amphitheater: 'Amphitheatre',
  meeting_room: 'Salle de reunion',
  computer_lab: 'Salle informatique',
  workshop: 'Atelier',
  conference_room: 'Salle de conference',
  other: 'Autre',
};

export const EQUIPMENT_OPTIONS = [
  { id: 'projector', label: 'Videoprojecteur', icon: Monitor },
  { id: 'whiteboard', label: 'Tableau blanc', icon: Monitor },
  { id: 'smartboard', label: 'Tableau interactif', icon: Monitor },
  { id: 'video_conference', label: 'Visioconference', icon: Wifi },
  { id: 'computers', label: 'Ordinateurs', icon: Monitor },
  { id: 'air_conditioning', label: 'Climatisation', icon: Wind },
  { id: 'sound_system', label: 'Sonorisation', icon: Monitor },
  { id: 'microphone', label: 'Micro', icon: Monitor },
  { id: 'webcam', label: 'Webcam', icon: Monitor },
  { id: 'screen', label: 'Ecran', icon: Monitor },
];

export const EQUIPMENT_LABELS = EQUIPMENT_OPTIONS.reduce((acc, eq) => {
  acc[eq.id] = eq.label;
  return acc;
}, {});

export const INVENTORY_CATEGORY_CONFIG = {
  computer: { label: 'Ordinateur', icon: Monitor, color: 'blue' },
  laptop: { label: 'Portable', icon: Laptop, color: 'indigo' },
  printer: { label: 'Imprimante', icon: Printer, color: 'gray' },
  projector: { label: 'Videoprojecteur', icon: Monitor, color: 'purple' },
  screen: { label: 'Ecran', icon: Tv, color: 'cyan' },
  network: { label: 'Reseau', icon: Wifi, color: 'green' },
  server: { label: 'Serveur', icon: Server, color: 'slate' },
  audiovisual: { label: 'Audiovisuel', icon: Speaker, color: 'pink' },
  climate: { label: 'Climatisation', icon: Thermometer, color: 'sky' },
  furniture: { label: 'Mobilier', icon: Armchair, color: 'amber' },
  whiteboard: { label: 'Tableau', icon: Monitor, color: 'emerald' },
  security: { label: 'Securite', icon: Camera, color: 'red' },
  other: { label: 'Autre', icon: Package, color: 'gray' },
};

export const INVENTORY_STATUS_CONFIG = {
  operational: { label: 'Operationnel', color: 'emerald', icon: CheckCircle2 },
  in_use: { label: 'En utilisation', color: 'blue', icon: Check },
  maintenance: { label: 'Maintenance', color: 'amber', icon: Wrench },
  repair: { label: 'En reparation', color: 'orange', icon: Wrench },
  broken: { label: 'Hors service', color: 'red', icon: XCircle },
  retired: { label: 'Retire', color: 'gray', icon: XCircle },
  storage: { label: 'Stockage', color: 'slate', icon: Package },
};

export const INVENTORY_CONDITION_CONFIG = {
  new: { label: 'Neuf', color: 'emerald' },
  excellent: { label: 'Excellent', color: 'green' },
  good: { label: 'Bon', color: 'blue' },
  fair: { label: 'Correct', color: 'amber' },
  poor: { label: 'Mauvais', color: 'orange' },
  damaged: { label: 'Endommage', color: 'red' },
};

export const EVENT_TYPES = {
  course: { label: 'Cours', color: 'bg-blue-500', icon: BookOpen },
  kickoff: { label: 'Kickoff', color: 'bg-green-500', icon: Users },
  tp: { label: 'TP', color: 'bg-purple-500', icon: Code },
  defense: { label: 'Soutenance', color: 'bg-orange-500', icon: GraduationCap },
  exam: { label: 'Examen', color: 'bg-red-500', icon: Shield },
  period: { label: 'Periode', color: 'bg-yellow-500', icon: Calendar },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600', icon: Users },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500', icon: Users },
  meeting: { label: 'Reunion', color: 'bg-indigo-500', icon: Users },
  meetup: { label: 'Meetup', color: 'bg-cyan-500', icon: Users },
  hackathon: { label: 'Hackathon', color: 'bg-indigo-500', icon: Code },
  demo_day: { label: 'Demo Day', color: 'bg-teal-500', icon: Users },
  student_association: { label: 'Association Etudiante', color: 'bg-pink-500', icon: Users },
  workshop: { label: 'Workshop', color: 'bg-amber-500', icon: BookOpen },
  conference: { label: 'Conference', color: 'bg-violet-500', icon: Users },
  other: { label: 'Autre', color: 'bg-gray-500', icon: Calendar },
};

export const WEEK_DAYS = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mer' },
  { id: 4, label: 'Jeu' },
  { id: 5, label: 'Ven' },
  { id: 6, label: 'Sam' },
  { id: 0, label: 'Dim' },
];
