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
} from 'lucide-react';
import { EVENT_TYPES, WEEK_DAYS } from '../../../../config/planning.constants';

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

// EVENT_TYPES and WEEK_DAYS re-exported from consolidated planning constants
export { EVENT_TYPES, WEEK_DAYS };
