import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  // Identifiant unique
  code: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },

  // Localisation
  buildingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Building',
    required: true,
  },
  buildingCode: {
    type: String, // Denormalized for display
  },
  buildingName: {
    type: String, // Denormalized for display
  },
  floor: {
    type: String,
    default: 'RDC',
  },

  // Capacité
  capacity: {
    type: Number,
    required: true,
    min: 1,
  },

  // Type de salle
  type: {
    type: String,
    enum: ['classroom', 'amphitheater', 'meeting_room', 'computer_lab', 'workshop', 'conference_room', 'other'],
    default: 'classroom',
  },

  // Équipements disponibles (ancien système - conservé pour compatibilité)
  equipment: [{
    type: String,
    enum: [
      'projector', 'whiteboard', 'smartboard', 'video_conference',
      'computers', 'air_conditioning', 'sound_system', 'microphone',
      'webcam', 'printer', 'coffee_machine', 'screen'
    ],
  }],

  // Équipements liés à l'inventaire (nouveau système)
  inventoryEquipment: [{
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
    },
    inventoryCode: String,
    name: String,
    category: String,
    status: {
      type: String,
      enum: ['operational', 'in_use', 'maintenance', 'repair', 'broken'],
      default: 'operational',
    },
    condition: {
      type: String,
      enum: ['new', 'excellent', 'good', 'fair', 'poor', 'damaged'],
      default: 'good',
    },
    quantity: {
      type: Number,
      default: 1,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    notes: String,
  }],

  // Configuration de la salle
  configuration: {
    type: String,
    enum: ['theater', 'classroom', 'u_shape', 'boardroom', 'banquet', 'custom'],
    default: 'classroom',
  },

  // Disponibilité par défaut (horaires d'ouverture)
  defaultAvailability: {
    startTime: {
      type: String,
      default: '08:00',
    },
    endTime: {
      type: String,
      default: '20:00',
    },
    // Jours de la semaine disponibles (0=dimanche, 1=lundi, etc.)
    weekDays: {
      type: [Number],
      default: [1, 2, 3, 4, 5], // Lundi à Vendredi par défaut
    },
  },

  // Périodes de fermeture exceptionnelles
  closures: [{
    startDate: Date,
    endDate: Date,
    reason: String,
  }],

  // Contraintes spécifiques
  restrictions: {
    minBookingDuration: {
      type: Number, // en minutes
      default: 30,
    },
    maxBookingDuration: {
      type: Number, // en minutes
      default: 480, // 8 heures
    },
    advanceBookingDays: {
      type: Number, // combien de jours à l'avance on peut réserver
      default: 90,
    },
    requiresApproval: {
      type: Boolean,
      default: false,
    },
    allowedRoles: [{
      type: String,
      enum: ['admin', 'director', 'daf', 'pedagogy', 'staff', 'teacher', 'student'],
    }],
  },

  // Informations pratiques
  instructions: String, // Instructions d'utilisation
  accessCode: String, // Code d'accès si nécessaire
  contactPerson: String,
  contactEmail: String,

  // Photos
  images: [String],

  // État
  status: {
    type: String,
    enum: ['available', 'maintenance', 'reserved', 'unavailable'],
    default: 'available',
  },

  // Méta
  color: {
    type: String,
    default: '#3B82F6', // Couleur pour l'affichage calendrier
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index pour les recherches
roomSchema.index({ buildingId: 1 });
roomSchema.index({ buildingCode: 1 });
roomSchema.index({ type: 1 });
roomSchema.index({ capacity: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ code: 1 }, { unique: true });

const Room = mongoose.model('Room', roomSchema);

export default Room;
