import {
  Play, School, FileText, Monitor, Award, Calendar, Users, Video,
  UserCheck, Code, GraduationCap, Shield, BookOpen, Building2, Package, Car,
} from 'lucide-react';

/**
 * Consolidated EVENT_TYPES - superset of all event types used across:
 * - Planning.jsx (pedagogy planning)
 * - RoomPlanningView.jsx (dataset room calendar)
 * - rooms/components/constants.js (campus rooms)
 */
export const EVENT_TYPES = {
  kickoff: { label: 'Kickoff', color: 'bg-green-500', icon: Play },
  bootcamp: { label: 'Bootcamp', color: 'bg-orange-500', icon: School },
  course: { label: 'Cours', color: 'bg-blue-500', icon: BookOpen },
  tp: { label: 'TP', color: 'bg-purple-500', icon: Code },
  defense: { label: 'Soutenance', color: 'bg-orange-500', icon: GraduationCap },
  exam: { label: 'Examen', color: 'bg-red-500', icon: Shield },
  meeting: { label: 'Reunion', color: 'bg-indigo-500', icon: Users },
  period: { label: 'Periode', color: 'bg-yellow-500', icon: Calendar },
  online: { label: 'En ligne', color: 'bg-teal-500', icon: Video },
  recruitment: { label: 'Recrutement', color: 'bg-pink-500', icon: UserCheck },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600', icon: Users },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500', icon: Users },
  admission_campaign: { label: 'Campagne admission', color: 'bg-rose-500', icon: UserCheck },
  admission_interview: { label: 'Entretien admission', color: 'bg-amber-500', icon: Users },
  meetup: { label: 'Meetup', color: 'bg-cyan-500', icon: Users },
  hackathon: { label: 'Hackathon', color: 'bg-indigo-500', icon: Code },
  demo_day: { label: 'Demo Day', color: 'bg-teal-500', icon: Users },
  student_association: { label: 'Association Etudiante', color: 'bg-pink-500', icon: Users },
  workshop: { label: 'Workshop', color: 'bg-amber-500', icon: BookOpen },
  conference: { label: 'Conference', color: 'bg-violet-500', icon: Users },
  // Resource planning types
  room_booking: { label: 'Réservation salle', color: 'bg-sky-500', icon: Building2 },
  equipment_booking: { label: 'Réservation matériel', color: 'bg-lime-500', icon: Package },
  vehicle_booking: { label: 'Réservation véhicule', color: 'bg-slate-500', icon: Car },
  other: { label: 'Autre', color: 'bg-gray-500', icon: Calendar },
};

/**
 * Planning types — high-level categories for scoping
 */
export const PLANNING_TYPES = {
  team: { label: 'Planning équipe', icon: Users },
  event: { label: 'Événements', icon: Calendar },
  resource: { label: 'Ressources', icon: Building2 },
};

/**
 * Resource types for resource planning
 */
export const RESOURCE_TYPES = {
  room: { label: 'Salle', icon: Building2 },
  equipment: { label: 'Matériel', icon: Package },
  vehicle: { label: 'Véhicule', icon: Car },
};

/**
 * Delivery modes for planning events
 */
export const DELIVERY_MODES = {
  onsite: { label: 'Presentiel', icon: School, color: 'text-blue-600' },
  online: { label: 'En ligne', icon: Video, color: 'text-green-600' },
  hybrid: { label: 'Hybride', icon: Monitor, color: 'text-purple-600' },
};

/**
 * Generate time slots between start and end hours with a given interval
 * @param {number} startHour - Start hour (e.g. 8)
 * @param {number} endHour - End hour (e.g. 20)
 * @param {number} intervalMinutes - Interval in minutes (30 or 60)
 * @returns {string[]} Array of time strings like ['08:00', '08:30', ...]
 */
export function generateTimeSlots(startHour = 8, endHour = 20, intervalMinutes = 30) {
  const slots = [];
  for (let h = startHour; h <= endHour; h++) {
    for (let m = 0; m < 60; m += intervalMinutes) {
      if (h === endHour && m > 0) break;
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return slots;
}

/** 30-minute interval time slots (8h-20h) — used by Planning.jsx */
export const TIME_SLOTS_30MIN = generateTimeSlots(8, 20, 30);

/** 60-minute interval time slots (8h-22h) — used by RoomPlanningView */
export const TIME_SLOTS_60MIN = generateTimeSlots(8, 22, 60);

/**
 * Week days configuration
 */
export const WEEK_DAYS = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mer' },
  { id: 4, label: 'Jeu' },
  { id: 5, label: 'Ven' },
  { id: 6, label: 'Sam' },
  { id: 0, label: 'Dim' },
];
