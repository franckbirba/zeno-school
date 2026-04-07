import mongoose from 'mongoose';

// Schema pour les inscriptions
const registrationSchema = new mongoose.Schema({
  contactId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
  },
  contactType: {
    type: String,
    enum: ['student', 'parent', 'candidate', 'partner', 'lead', 'alumni', 'staff'],
  },
  email: String,
  firstName: String,
  lastName: String,
  phone: String,
  rsvpStatus: {
    type: String,
    enum: ['invited', 'registered', 'confirmed', 'declined', 'waitlist', 'cancelled'],
    default: 'registered',
  },
  source: {
    type: String,
    enum: ['invitation', 'portal_self', 'admin_manual', 'public'],
    default: 'portal_self',
  },
  attended: { type: Boolean, default: false },
  checkedInAt: Date,
  checkedInBy: String,
  checkinMethod: {
    type: String,
    enum: ['manual', 'qr_scan'],
  },
  qrCode: String,
  qrCodeGeneratedAt: Date,
  invitedAt: Date,
  registeredAt: { type: Date, default: Date.now },
  confirmedAt: Date,
  cancelledAt: Date,
  notes: String,
});

// Schema pour l'historique des actions
const actionHistorySchema = new mongoose.Schema({
  action: {
    type: String,
    enum: [
      'event_created', 'event_updated', 'event_published', 'event_cancelled',
      'invitation_sent', 'invitation_batch_sent', 'reminder_sent', 'communication_sent',
      'registration_added', 'registration_confirmed', 'registration_cancelled',
      'attendance_marked'
    ],
    required: true,
  },
  performedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
  },
  performedAt: { type: Date, default: Date.now },
  details: mongoose.Schema.Types.Mixed,
  recipientCount: Number,
  successCount: Number,
  failedCount: Number,
});

const eventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  type: {
    type: String,
    enum: ['workshop', 'seminar', 'conference', 'hackathon', 'meetup', 'social', 'career_fair', 'career', 'meeting', 'other'],
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  startTime: String,
  endTime: String,

  // Réservation de salle
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
  },
  roomCode: String,
  roomName: String,
  roomBuilding: String,
  roomFloor: String,
  roomBookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RoomBooking',
  },

  // Location manuelle (si pas de salle réservée)
  location: String,
  venue: String,

  // Équipements nécessaires pour l'événement
  requiredEquipment: [{
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
    },
    inventoryCode: String,
    name: String,
    category: String,
    quantity: { type: Number, default: 1 },
    status: String,
    notes: String,
  }],
  capacity: Number,
  registered: {
    type: Number,
    default: 0,
  },
  attended: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
    default: 'draft',
  },
  organizer: String,
  speakers: [
    {
      name: String,
      role: String,
      bio: String,
    },
  ],
  participants: [
    {
      studentId: String,
      registeredAt: { type: Date, default: Date.now },
      attended: { type: Boolean, default: false },
    },
  ],
  budget: {
    allocated: { type: Number, default: 0 },
    spent: { type: Number, default: 0 },
  },
  tags: [String],
  coverImage: String,
  isPublic: {
    type: Boolean,
    default: true,
  },

  // ===== INTÉGRATION CRM - AUDIENCE =====
  audience: {
    type: {
      type: String,
      enum: ['everyone', 'specific_promotions', 'specific_types', 'specific_contacts', 'custom'],
      default: 'everyone',
    },
    promotionIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Promotion',
    }],
    promotionNames: [String],
    contactTypes: [{
      type: String,
      enum: ['student', 'parent', 'candidate', 'partner', 'lead', 'alumni', 'staff'],
    }],
    contactIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
    }],
    // Programmes candidats pour filtrer (coding-fullstack, security, etc.)
    candidatePrograms: [String],
    filters: {
      programs: [String],
      years: [Number],
      statuses: [String],
    },
    // Liste validée des contacts sélectionnés (après prévisualisation)
    selectedContacts: [{
      _id: mongoose.Schema.Types.Mixed, // ObjectId ou null pour les parents extraits
      type: {
        type: String,
        enum: ['student', 'parent', 'candidate', 'partner', 'lead', 'alumni', 'staff'],
      },
      email: String,
      firstName: String,
      lastName: String,
      phone: String,
      promotionId: mongoose.Schema.Types.ObjectId,
      studentId: mongoose.Schema.Types.ObjectId, // Pour les parents liés à un étudiant
      studentName: String,
      relation: String, // legal_guardian, financial_guardian
      source: {
        type: String,
        enum: ['student', 'contact', 'student_guardian', 'candidate', 'manual'],
      },
      selected: { type: Boolean, default: true }, // true = inclus, false = exclu
      addedManually: { type: Boolean, default: false }, // true si ajouté manuellement
    }],
    // Indique si la liste a été validée manuellement
    validated: { type: Boolean, default: false },
    validatedAt: Date,
    validatedBy: String,
  },

  // ===== CONFIGURATION EMAIL =====
  emailSettings: {
    invitationTemplateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MessageTemplate',
    },
    reminderTemplateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MessageTemplate',
    },
    resendDomainId: String,
    fromEmail: String,
    fromName: String,
    replyTo: String,
  },

  // ===== INSCRIPTIONS (étend participants) =====
  registrations: [registrationSchema],

  // ===== HISTORIQUE DES ACTIONS =====
  actionHistory: [actionHistorySchema],

  // ===== PARAMÈTRES D'INSCRIPTION =====
  registrationSettings: {
    registrationRequired: { type: Boolean, default: true },
    requiresApproval: { type: Boolean, default: false },
    maxRegistrations: Number,
    registrationDeadline: Date,
    allowWaitlist: { type: Boolean, default: true },
    confirmationRequired: { type: Boolean, default: false },
    publicRegistration: { type: Boolean, default: false },
  },

  // ===== STATISTIQUES (calculées) =====
  stats: {
    invitedCount: { type: Number, default: 0 },
    registeredCount: { type: Number, default: 0 },
    confirmedCount: { type: Number, default: 0 },
    declinedCount: { type: Number, default: 0 },
    attendedCount: { type: Number, default: 0 },
    waitlistCount: { type: Number, default: 0 },
  },

  // ===== AUDIT =====
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdByName: String,
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes
eventSchema.index({ startDate: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ type: 1 });
eventSchema.index({ 'audience.promotionIds': 1 });
eventSchema.index({ 'audience.contactTypes': 1 });
eventSchema.index({ 'registrations.email': 1 });
eventSchema.index({ 'registrations.contactId': 1 });
eventSchema.index({ 'registrations.qrCode': 1 });

// Virtuals pour les statistiques calculées
eventSchema.virtual('registrationStats').get(function() {
  if (!this.registrations || this.registrations.length === 0) {
    return {
      total: 0,
      invited: 0,
      registered: 0,
      confirmed: 0,
      declined: 0,
      waitlist: 0,
      cancelled: 0,
      attended: 0,
    };
  }

  const stats = {
    total: this.registrations.length,
    invited: 0,
    registered: 0,
    confirmed: 0,
    declined: 0,
    waitlist: 0,
    cancelled: 0,
    attended: 0,
  };

  this.registrations.forEach(reg => {
    if (reg.rsvpStatus) stats[reg.rsvpStatus]++;
    if (reg.attended) stats.attended++;
  });

  return stats;
});

// Ensure virtuals are included in JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

const Event = mongoose.model('Event', eventSchema);

export default Event;
