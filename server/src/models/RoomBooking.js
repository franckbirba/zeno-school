import mongoose from 'mongoose';

const roomBookingSchema = new mongoose.Schema({
  // Salle réservée
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  roomCode: String, // Pour référence rapide
  roomName: String,

  // Source de la réservation (module qui a créé la réservation)
  source: {
    type: {
      type: String,
      enum: ['class_council', 'disciplinary_council', 'event', 'interview', 'course', 'meeting', 'exam', 'soutenance', 'manual', 'other'],
      required: true,
    },
    // ID de l'entité source (conseil, événement, etc.)
    entityId: mongoose.Schema.Types.ObjectId,
    // Nom/référence pour affichage
    entityRef: String,
  },

  // Date et horaires
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String, // Format "HH:mm"
    required: true,
  },
  endTime: {
    type: String, // Format "HH:mm"
    required: true,
  },

  // Récurrence (optionnel)
  recurrence: {
    enabled: {
      type: Boolean,
      default: false,
    },
    pattern: {
      type: String,
      enum: ['daily', 'weekly', 'biweekly', 'monthly'],
    },
    endDate: Date,
    exceptions: [Date], // Dates à exclure
  },

  // Informations sur la réservation
  title: {
    type: String,
    required: true,
  },
  description: String,
  expectedAttendees: Number,

  // Organisateur
  organizer: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
  },

  // Participants (optionnel)
  participants: [{
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
    role: String,
  }],

  // Besoins spécifiques
  requirements: {
    equipment: [String], // Équipements nécessaires
    setup: String, // Configuration souhaitée
    catering: Boolean,
    notes: String,
  },

  // État de la réservation
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'confirmed',
  },

  // Approbation (si requise par la salle)
  approval: {
    required: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    approvedBy: String,
    approvedAt: Date,
    rejectionReason: String,
  },

  // Notifications envoyées
  notifications: [{
    type: { type: String, enum: ['confirmation', 'reminder', 'cancellation', 'update'] },
    sentAt: Date,
    recipients: [String],
  }],

  // Méta
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
  },
  cancelledBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    reason: String,
    cancelledAt: Date,
  },
}, {
  timestamps: true,
});

// Index composites pour la recherche de disponibilités
roomBookingSchema.index({ roomId: 1, date: 1 });
roomBookingSchema.index({ date: 1, startTime: 1, endTime: 1 });
roomBookingSchema.index({ 'source.type': 1, 'source.entityId': 1 });
roomBookingSchema.index({ status: 1 });

// Méthode statique pour vérifier les conflits
roomBookingSchema.statics.checkConflicts = async function(roomId, date, startTime, endTime, excludeBookingId = null) {
  const dateOnly = new Date(date);
  dateOnly.setHours(0, 0, 0, 0);

  const query = {
    roomId,
    date: dateOnly,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      // Le nouveau créneau commence pendant une réservation existante
      {
        startTime: { $lte: startTime },
        endTime: { $gt: startTime },
      },
      // Le nouveau créneau se termine pendant une réservation existante
      {
        startTime: { $lt: endTime },
        endTime: { $gte: endTime },
      },
      // Le nouveau créneau englobe une réservation existante
      {
        startTime: { $gte: startTime },
        endTime: { $lte: endTime },
      },
    ],
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return this.find(query);
};

// Méthode statique pour obtenir les réservations d'une journée
roomBookingSchema.statics.getBookingsForDate = async function(roomId, date) {
  const dateOnly = new Date(date);
  dateOnly.setHours(0, 0, 0, 0);

  return this.find({
    roomId,
    date: dateOnly,
    status: { $in: ['pending', 'confirmed'] },
  }).sort({ startTime: 1 });
};

const RoomBooking = mongoose.model('RoomBooking', roomBookingSchema);

export default RoomBooking;
