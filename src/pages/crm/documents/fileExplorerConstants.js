import {
  FileSignature, FileText, User, GraduationCap,
  ClipboardList, CreditCard, Calendar, File,
} from 'lucide-react';

// Document type icons and colors
export const documentTypeConfig = {
  contract: { icon: FileSignature, color: 'text-purple-600', bg: 'bg-purple-500/10', label: 'Contrat' },
  template: { icon: FileText, color: 'text-primary-600', bg: 'bg-primary-500/10', label: 'Template' },
  identity: { icon: User, color: 'text-green-600', bg: 'bg-green-500/10', label: 'Identite' },
  diploma: { icon: GraduationCap, color: 'text-yellow-600', bg: 'bg-yellow-500/10', label: 'Diplome' },
  transcript: { icon: ClipboardList, color: 'text-indigo-600', bg: 'bg-indigo-500/10', label: 'Releve' },
  invoice: { icon: CreditCard, color: 'text-red-600', bg: 'bg-red-500/10', label: 'Facture' },
  receipt: { icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-500/10', label: 'Recu' },
  attendance: { icon: Calendar, color: 'text-cyan-600', bg: 'bg-cyan-500/10', label: 'Presence' },
  report: { icon: FileText, color: 'text-orange-600', bg: 'bg-orange-500/10', label: 'Rapport' },
  other: { icon: File, color: 'text-gray-600', bg: 'bg-gray-500/10', label: 'Autre' },
};

// Status configuration
export const statusConfig = {
  pending: { color: 'text-yellow-600', bg: 'bg-yellow-500/10', label: 'En attente', variant: 'warning' },
  signed: { color: 'text-purple-600', bg: 'bg-purple-500/10', label: 'Signe', variant: 'purple' },
  completed: { color: 'text-green-600', bg: 'bg-green-500/10', label: 'Complete', variant: 'success' },
  archived: { color: 'text-gray-600', bg: 'bg-gray-500/10', label: 'Archive', variant: 'default' },
  deleted: { color: 'text-red-600', bg: 'bg-red-500/10', label: 'Supprime', variant: 'error' },
};
