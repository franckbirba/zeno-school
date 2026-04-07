import express from 'express';
import Inventory from '../models/Inventory.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('inventory'));

// ==========================================
// CRUD INVENTAIRE
// ==========================================

// GET /api/inventory - Liste tous les équipements
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      category,
      status,
      condition,
      roomId,
      buildingId,
      isFixedEquipment,
      isReservable,
      search,
      maintenanceDue,
    } = req.query;

    const filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (condition) filter.condition = condition;
    if (roomId) filter.roomId = roomId;
    if (buildingId) filter.buildingId = buildingId;
    if (isFixedEquipment !== undefined) filter.isFixedEquipment = isFixedEquipment === 'true';
    if (isReservable !== undefined) filter.isReservable = isReservable === 'true';

    // Recherche textuelle
    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { code: { $regex: escapeRegex(search), $options: 'i' } },
        { description: { $regex: escapeRegex(search), $options: 'i' } },
        { brand: { $regex: escapeRegex(search), $options: 'i' } },
        { model: { $regex: escapeRegex(search), $options: 'i' } },
        { serialNumber: { $regex: escapeRegex(search), $options: 'i' } },
      ];
    }

    // Maintenance due
    if (maintenanceDue === 'true') {
      filter.nextMaintenanceDate = { $lte: new Date() };
    }

    const pag = getPagination(req.query);

    const [items, total] = await Promise.all([
      Inventory.find(filter)
        .populate('roomId', 'name code building floor')
        .sort({ category: 1, name: 1 })
        .skip(pag.skip)
        .limit(pag.limit)
        .lean(),
      Inventory.countDocuments(filter),
    ]);

    res.json(paginatedResponse(items, total, pag));
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/stats - Statistiques inventaire
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const stats = await Inventory.aggregate([
      {
        $group: {
          _id: null,
          totalItems: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$purchasePrice', '$quantity'] } },
          byCategory: {
            $push: {
              category: '$category',
              quantity: '$quantity',
              value: { $multiply: ['$purchasePrice', '$quantity'] },
            },
          },
          byStatus: {
            $push: {
              status: '$status',
              quantity: '$quantity',
            },
          },
        },
      },
    ]);

    // Agrégation par catégorie
    const byCategory = await Inventory.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$purchasePrice', '$quantity'] } },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Agrégation par statut
    const byStatus = await Inventory.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: '$quantity' },
        },
      },
    ]);

    // Agrégation par condition
    const byCondition = await Inventory.aggregate([
      {
        $group: {
          _id: '$condition',
          count: { $sum: '$quantity' },
        },
      },
    ]);

    // Équipements nécessitant maintenance
    const maintenanceDue = await Inventory.countDocuments({
      nextMaintenanceDate: { $lte: new Date() },
      status: { $nin: ['retired', 'broken'] },
    });

    res.json({
      totalItems: stats[0]?.totalItems || 0,
      totalValue: stats[0]?.totalValue || 0,
      byCategory,
      byStatus,
      byCondition,
      maintenanceDue,
    });
  } catch (error) {
    console.error('Error fetching inventory stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/by-room/:roomId - Équipements d'une salle
router.get('/by-room/:roomId', authenticateToken, async (req, res) => {
  try {
    const items = await Inventory.find({
      roomId: req.params.roomId,
      status: { $nin: ['retired'] },
    }).sort({ category: 1, name: 1 });

    res.json(items);
  } catch (error) {
    console.error('Error fetching room equipment:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/available-for-room - Équipements disponibles pour affectation à une salle
router.get('/available-for-room', authenticateToken, async (req, res) => {
  try {
    const { roomId } = req.query;

    // Construire le filtre pour les équipements disponibles
    // On récupère les équipements qui sont:
    // - Soit non assignés à une salle (roomId null ou undefined)
    // - Soit déjà assignés à cette salle spécifique (pour les afficher comme sélectionnés)
    // - Et qui sont dans un état disponible
    const filter = {
      status: { $in: ['operational', 'storage', 'in_use'] },
    };

    if (roomId) {
      // Si on édite une salle, inclure les équipements de cette salle + les non-assignés
      filter.$or = [
        { roomId: null },
        { roomId: { $exists: false } },
        { roomId: roomId },
      ];
    } else {
      // Nouvelle salle: seulement les équipements non-assignés
      filter.$or = [
        { roomId: null },
        { roomId: { $exists: false } },
      ];
    }

    const items = await Inventory.find(filter)
      .sort({ category: 1, name: 1 });

    res.json(items);
  } catch (error) {
    console.error('Error fetching available equipment:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/categories - Liste des catégories avec comptage
router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const categories = await Inventory.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: '$quantity' },
          operationalCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'operational'] }, '$quantity', 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/inventory/:id - Détails d'un équipement
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id)
      .populate('roomId', 'name code building floor')
      .populate('createdBy', 'firstName lastName')
      .populate('updatedBy', 'firstName lastName');

    if (!item) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    res.json(item);
  } catch (error) {
    console.error('Error fetching inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory - Créer un équipement
router.post('/', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        code: { type: "string" },
        category: { type: "string" },
        description: { type: "string" },
        brand: { type: "string" },
        model: { type: "string" },
        serialNumber: { type: "string" },
        quantity: { type: "number" },
        purchasePrice: { type: "number" },
        status: { type: "string" },
        condition: { type: "string" },
        roomId: { type: "string" },
        buildingId: { type: "string" },
        isFixedEquipment: { type: "boolean" },
        isReservable: { type: "boolean" }
      },
      required: ["name", "category"]
    }}}
  } */
  try {
    // Générer un code si non fourni
    let code = req.body.code;
    if (!code) {
      const prefix = req.body.category?.toUpperCase().substring(0, 3) || 'INV';
      const count = await Inventory.countDocuments({ category: req.body.category });
      code = `${prefix}-${String(count + 1).padStart(4, '0')}`;
    }

    const item = new Inventory({
      ...req.body,
      code,
      createdBy: req.user._id,
    });

    await item.save();

    const populated = await Inventory.findById(item._id)
      .populate('roomId', 'name code building floor');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error creating inventory item:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Ce code existe déjà' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/inventory/:id - Modifier un équipement
router.put('/:id', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        code: { type: "string" },
        category: { type: "string" },
        description: { type: "string" },
        brand: { type: "string" },
        model: { type: "string" },
        serialNumber: { type: "string" },
        quantity: { type: "number" },
        purchasePrice: { type: "number" },
        status: { type: "string" },
        condition: { type: "string" },
        roomId: { type: "string" },
        roomName: { type: "string" },
        buildingId: { type: "string" },
        buildingName: { type: "string" },
        isFixedEquipment: { type: "boolean" },
        isReservable: { type: "boolean" },
        movementReason: { type: "string" }
      }
    }}}
  } */
  try {
    const oldItem = await Inventory.findById(req.params.id);
    if (!oldItem) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    const updateData = { ...req.body };

    // Normalize roomId: convert empty string to null
    if (updateData.roomId === '' || updateData.roomId === undefined) {
      updateData.roomId = null;
    }

    // Detect room change (including change to/from null)
    const oldRoomId = oldItem.roomId?.toString() || null;
    const newRoomId = updateData.roomId || null;
    const roomChanged = oldRoomId !== newRoomId;

    // Tracer le changement de salle
    if (roomChanged) {
      const movement = {
        date: new Date(),
        fromRoom: oldItem.roomName || 'Non assigné',
        toRoom: req.body.roomName || 'Stockage',
        fromBuilding: oldItem.buildingName || null,
        toBuilding: req.body.buildingName || null,
        reason: req.body.movementReason || (newRoomId ? 'Réaffectation' : 'Mise en stockage'),
        performedBy: `${req.user.firstName} ${req.user.lastName}`,
      };

      updateData.movementHistory = [...(oldItem.movementHistory || []), movement];
    }

    // Build update operation
    const setFields = {
      ...updateData,
      updatedBy: req.user._id,
    };

    // Use $unset for null room-related fields to properly remove them
    const unsetFields = {};
    if (setFields.roomId === null) {
      unsetFields.roomId = '';
      delete setFields.roomId;
    }
    if (setFields.roomCode === null) {
      unsetFields.roomCode = '';
      delete setFields.roomCode;
    }
    if (setFields.roomName === null) {
      unsetFields.roomName = '';
      delete setFields.roomName;
    }
    if (setFields.buildingId === null) {
      unsetFields.buildingId = '';
      delete setFields.buildingId;
    }
    if (setFields.buildingName === null) {
      unsetFields.buildingName = '';
      delete setFields.buildingName;
    }
    if (setFields.floor === null) {
      unsetFields.floor = '';
      delete setFields.floor;
    }

    const updateOperation = { $set: setFields };
    if (Object.keys(unsetFields).length > 0) {
      updateOperation.$unset = unsetFields;
    }

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      updateOperation,
      { new: true }
    ).populate('roomId', 'name code building floor');

    res.json(item);
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/inventory/:id/status - Changer le statut d'un équipement
router.put('/:id/status', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string" },
        condition: { type: "string" },
        notes: { type: "string" }
      }
    }}}
  } */
  try {
    const { status, condition, notes } = req.body;

    const updateData = { updatedBy: req.user._id };
    if (status) updateData.status = status;
    if (condition) updateData.condition = condition;
    if (notes) updateData.notes = notes;

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    res.json(item);
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory/:id/maintenance - Enregistrer une maintenance
router.post('/:id/maintenance', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        type: { type: "string" },
        description: { type: "string" },
        cost: { type: "number" },
        performedBy: { type: "string" },
        notes: { type: "string" },
        nextMaintenanceDate: { type: "string", format: "date" }
      }
    }}}
  } */
  try {
    const { type, description, cost, performedBy, notes, nextMaintenanceDate } = req.body;

    const maintenance = {
      date: new Date(),
      type: type || 'preventive',
      description,
      cost,
      performedBy: performedBy || `${req.user.firstName} ${req.user.lastName}`,
      notes,
    };

    const updateData = {
      $push: { maintenanceHistory: maintenance },
      $set: {
        lastMaintenanceDate: new Date(),
        updatedBy: req.user._id,
      },
    };

    if (nextMaintenanceDate) {
      updateData.$set.nextMaintenanceDate = new Date(nextMaintenanceDate);
    }

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    res.json(item);
  } catch (error) {
    console.error('Error recording maintenance:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory/:id/assign-room - Affecter à une salle
router.post('/:id/assign-room', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        roomId: { type: "string" },
        roomCode: { type: "string" },
        roomName: { type: "string" },
        buildingId: { type: "string" },
        buildingName: { type: "string" },
        floor: { type: "number" }
      },
      required: ["roomId"]
    }}}
  } */
  try {
    const { roomId, roomCode, roomName, buildingId, buildingName, floor } = req.body;

    const oldItem = await Inventory.findById(req.params.id);
    if (!oldItem) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    // Créer l'historique de mouvement
    const movement = {
      date: new Date(),
      fromRoom: oldItem.roomName || 'Non assigné',
      toRoom: roomName || 'Non assigné',
      fromBuilding: oldItem.buildingName,
      toBuilding: buildingName,
      reason: 'Affectation à une salle',
      performedBy: `${req.user.firstName} ${req.user.lastName}`,
    };

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          roomId,
          roomCode,
          roomName,
          buildingId,
          buildingName,
          floor,
          status: 'in_use',
          updatedBy: req.user._id,
        },
        $push: { movementHistory: movement },
      },
      { new: true }
    ).populate('roomId', 'name code building floor');

    res.json(item);
  } catch (error) {
    console.error('Error assigning to room:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory/:id/unassign-room - Retirer d'une salle
router.post('/:id/unassign-room', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" }
      }
    }}}
  } */
  try {
    const { reason } = req.body;

    const oldItem = await Inventory.findById(req.params.id);
    if (!oldItem) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    // Créer l'historique de mouvement
    const movement = {
      date: new Date(),
      fromRoom: oldItem.roomName || 'Non assigné',
      toRoom: 'Stockage',
      fromBuilding: oldItem.buildingName,
      toBuilding: null,
      reason: reason || 'Retrait de la salle',
      performedBy: `${req.user.firstName} ${req.user.lastName}`,
    };

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          roomId: null,
          roomCode: null,
          roomName: null,
          buildingId: null,
          buildingName: null,
          floor: null,
          status: 'storage',
          updatedBy: req.user._id,
        },
        $push: { movementHistory: movement },
      },
      { new: true }
    );

    res.json(item);
  } catch (error) {
    console.error('Error unassigning from room:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/inventory/:id - Supprimer un équipement
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ error: 'Équipement non trouvé' });
    }

    res.json({ success: true, message: 'Équipement supprimé' });
  } catch (error) {
    console.error('Error deleting inventory item:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/inventory/bulk-assign - Affectation groupée d'équipements à une salle
router.post('/bulk-assign', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        equipmentIds: { type: "array", items: { type: "string" } },
        roomId: { type: "string" },
        roomCode: { type: "string" },
        roomName: { type: "string" },
        buildingId: { type: "string" },
        buildingName: { type: "string" },
        floor: { type: "number" }
      },
      required: ["equipmentIds", "roomId"]
    }}}
  } */
  try {
    const { equipmentIds, roomId, roomCode, roomName, buildingId, buildingName, floor } = req.body;

    if (!equipmentIds || !Array.isArray(equipmentIds) || equipmentIds.length === 0) {
      return res.status(400).json({ error: 'Liste d\'équipements requise' });
    }

    const results = await Promise.all(
      equipmentIds.map(async (id) => {
        try {
          const oldItem = await Inventory.findById(id);
          if (!oldItem) return { id, success: false, error: 'Non trouvé' };

          const movement = {
            date: new Date(),
            fromRoom: oldItem.roomName || 'Non assigné',
            toRoom: roomName || 'Non assigné',
            fromBuilding: oldItem.buildingName,
            toBuilding: buildingName,
            reason: 'Affectation groupée',
            performedBy: `${req.user.firstName} ${req.user.lastName}`,
          };

          await Inventory.findByIdAndUpdate(id, {
            $set: {
              roomId,
              roomCode,
              roomName,
              buildingId,
              buildingName,
              floor,
              status: 'in_use',
              updatedBy: req.user._id,
            },
            $push: { movementHistory: movement },
          });

          return { id, success: true };
        } catch (err) {
          return { id, success: false, error: err.message };
        }
      })
    );

    res.json({
      success: true,
      results,
      assigned: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
    });
  } catch (error) {
    console.error('Error bulk assigning:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
