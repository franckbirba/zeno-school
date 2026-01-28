import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema({
  // Identification
  code: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: String,

  // Classification
  category: {
    type: String,
    enum: [
      'computer',      // Ordinateurs de bureau
      'laptop',        // Ordinateurs portables
      'printer',       // Imprimantes
      'projector',     // Vidéoprojecteurs
      'screen',        // Écrans/Moniteurs
      'network',       // Équipement réseau (switch, routeur, AP)
      'server',        // Serveurs
      'audiovisual',   // Équipement audiovisuel (sono, micro, caméra)
      'climate',       // Climatisation
      'furniture',     // Mobilier
      'whiteboard',    // Tableaux (blanc, interactif)
      'security',      // Équipement sécurité (caméras, alarmes)
      'other',         // Autres
    ],
    required: true,
  },

  // Type d'équipement (sous-catégorie)
  type: {
    type: String,
    enum: [
      // Ordinateurs
      'desktop', 'all_in_one', 'workstation',
      // Laptops
      'laptop_standard', 'laptop_gaming', 'chromebook',
      // Écrans
      'monitor', 'tv_screen', 'interactive_display',
      // Projecteurs
      'projector_standard', 'projector_short_throw', 'projector_interactive',
      // Audio/Vidéo
      'speaker', 'microphone', 'webcam', 'camera', 'sound_system',
      // Réseau
      'switch', 'router', 'access_point', 'firewall',
      // Tableaux
      'whiteboard_standard', 'whiteboard_magnetic', 'smartboard',
      // Mobilier
      'desk', 'chair', 'table', 'cabinet', 'shelf',
      // Climat
      'air_conditioner', 'fan', 'heater',
      // Autre
      'other',
    ],
  },

  // Marque et modèle
  brand: String,
  model: String,
  serialNumber: String,

  // Localisation
  buildingId: String,
  buildingName: String,
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
  },
  roomCode: String,
  roomName: String,
  floor: String,

  // État et condition
  status: {
    type: String,
    enum: [
      'operational',    // Opérationnel
      'in_use',         // En utilisation
      'maintenance',    // En maintenance
      'repair',         // En réparation
      'broken',         // Hors service
      'retired',        // Retiré/décommissionné
      'storage',        // En stockage
    ],
    default: 'operational',
  },

  condition: {
    type: String,
    enum: [
      'new',            // Neuf
      'excellent',      // Excellent état
      'good',           // Bon état
      'fair',           // État correct
      'poor',           // Mauvais état
      'damaged',        // Endommagé
    ],
    default: 'good',
  },

  // Informations d'achat
  purchaseDate: Date,
  purchasePrice: Number,
  supplier: String,
  warranty: {
    endDate: Date,
    provider: String,
    notes: String,
  },

  // Durée de vie et dépréciation
  expectedLifespan: {
    type: Number, // en années
    default: 5,
  },

  // Maintenance
  maintenanceFrequency: {
    type: String,
    enum: ['monthly', 'quarterly', 'biannual', 'annual', 'as_needed'],
    default: 'annual',
  },
  lastMaintenanceDate: Date,
  nextMaintenanceDate: Date,
  maintenanceNotes: String,

  // Historique de maintenance
  maintenanceHistory: [{
    date: Date,
    type: {
      type: String,
      enum: ['preventive', 'corrective', 'inspection', 'repair'],
    },
    description: String,
    cost: Number,
    performedBy: String,
    notes: String,
  }],

  // Affectation aux salles (pour équipements installés)
  isFixedEquipment: {
    type: Boolean,
    default: false, // true = équipement fixe dans une salle, false = équipement mobile/réservable
  },

  // Réservable (pour équipements mobiles)
  isReservable: {
    type: Boolean,
    default: false,
  },

  // Quantité (pour équipements multiples identiques)
  quantity: {
    type: Number,
    default: 1,
  },

  // Images
  images: [String],

  // Tags pour recherche
  tags: [String],

  // Notes
  notes: String,

  // Métadonnées
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },

  // Historique des mouvements
  movementHistory: [{
    date: {
      type: Date,
      default: Date.now,
    },
    fromRoom: String,
    toRoom: String,
    fromBuilding: String,
    toBuilding: String,
    reason: String,
    performedBy: String,
  }],

}, {
  timestamps: true,
});

// Index pour recherche
inventorySchema.index({ code: 1 }, { unique: true });
inventorySchema.index({ category: 1 });
inventorySchema.index({ status: 1 });
inventorySchema.index({ roomId: 1 });
inventorySchema.index({ buildingId: 1 });
inventorySchema.index({ isFixedEquipment: 1 });
inventorySchema.index({ name: 'text', description: 'text', tags: 'text' });

// Méthode virtuelle pour calculer la dépréciation
inventorySchema.virtual('depreciation').get(function() {
  if (!this.purchaseDate || !this.purchasePrice || !this.expectedLifespan) {
    return null;
  }
  const ageInYears = (Date.now() - this.purchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
  const depreciationRate = ageInYears / this.expectedLifespan;
  const currentValue = this.purchasePrice * Math.max(0, 1 - depreciationRate);
  return {
    age: ageInYears.toFixed(1),
    rate: (depreciationRate * 100).toFixed(1),
    currentValue: Math.round(currentValue),
    needsRenewal: depreciationRate >= 0.8,
  };
});

// Méthode virtuelle pour vérifier si maintenance due
inventorySchema.virtual('maintenanceDue').get(function() {
  if (!this.nextMaintenanceDate) return false;
  return new Date() >= this.nextMaintenanceDate;
});

inventorySchema.set('toJSON', { virtuals: true });
inventorySchema.set('toObject', { virtuals: true });

const Inventory = mongoose.model('Inventory', inventorySchema);

export default Inventory;
