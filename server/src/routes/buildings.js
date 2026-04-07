import express from 'express';
import Building from '../models/Building.js';
import Room from '../models/Room.js';
import { authenticateToken, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('buildings'));

// ==========================================
// GESTION DES BATIMENTS (CRUD)
// ==========================================

// GET /api/buildings - Liste tous les batiments
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { active } = req.query;

    const filter = {};
    if (active !== undefined) {
      filter.active = active === 'true';
    }

    const buildings = await Building.find(filter).sort({ name: 1 });
    res.json(buildings);
  } catch (error) {
    console.error('Error fetching buildings:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/buildings/:id - Details d'un batiment
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const building = await Building.findById(req.params.id);
    if (!building) {
      return res.status(404).json({ error: 'Batiment non trouve' });
    }
    res.json(building);
  } catch (error) {
    console.error('Error fetching building:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/buildings - Creer un batiment
router.post('/', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        code: { type: "string" },
        address: { type: "string" },
        description: { type: "string" },
        active: { type: "boolean" },
        floors: { type: "array", items: { type: "object", properties: {
          id: { type: "string" },
          number: { type: "number" },
          name: { type: "string" }
        }}},
        contactPerson: { type: "string" },
        contactPhone: { type: "string" },
        contactEmail: { type: "string" }
      },
      required: ["name", "code"]
    }}}
  } */
  try {
    const building = new Building({
      ...req.body,
      createdBy: req.user._id,
    });
    await building.save();
    res.status(201).json(building);
  } catch (error) {
    console.error('Error creating building:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Un batiment avec ce code existe deja' });
    }
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/buildings/:id - Modifier un batiment
router.put('/:id', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        code: { type: "string" },
        address: { type: "string" },
        description: { type: "string" },
        active: { type: "boolean" },
        floors: { type: "array", items: { type: "object", properties: {
          id: { type: "string" },
          number: { type: "number" },
          name: { type: "string" }
        }}},
        contactPerson: { type: "string" },
        contactPhone: { type: "string" },
        contactEmail: { type: "string" }
      }
    }}}
  } */
  try {
    const building = await Building.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!building) {
      return res.status(404).json({ error: 'Batiment non trouve' });
    }
    res.json(building);
  } catch (error) {
    console.error('Error updating building:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Un batiment avec ce code existe deja' });
    }
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/buildings/:id - Supprimer un batiment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Verifier s'il y a des salles dans ce batiment
    const building = await Building.findById(req.params.id);
    if (!building) {
      return res.status(404).json({ error: 'Batiment non trouve' });
    }

    const roomsCount = await Room.countDocuments({ buildingId: req.params.id });
    if (roomsCount > 0) {
      return res.status(400).json({
        error: 'Impossible de supprimer ce batiment : des salles y sont rattachees',
        roomsCount,
      });
    }

    await Building.findByIdAndDelete(req.params.id);
    res.json({ message: 'Batiment supprime avec succes' });
  } catch (error) {
    console.error('Error deleting building:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// STATISTIQUES
// ==========================================

// GET /api/buildings/:id/stats - Statistiques d'un batiment
router.get('/:id/stats', authenticateToken, async (req, res) => {
  try {
    const building = await Building.findById(req.params.id);
    if (!building) {
      return res.status(404).json({ error: 'Batiment non trouve' });
    }

    // Compter les salles par type
    const rooms = await Room.find({ buildingId: req.params.id });
    const roomsByType = {};
    let totalCapacity = 0;

    rooms.forEach(room => {
      roomsByType[room.type] = (roomsByType[room.type] || 0) + 1;
      totalCapacity += room.capacity || 0;
    });

    res.json({
      building: {
        id: building._id,
        name: building.name,
        code: building.code,
      },
      stats: {
        floorsCount: building.floors?.length || 0,
        roomsCount: rooms.length,
        totalCapacity,
        roomsByType,
      },
    });
  } catch (error) {
    console.error('Error fetching building stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/buildings/:id/rooms - Liste des salles d'un batiment
router.get('/:id/rooms', authenticateToken, async (req, res) => {
  try {
    const building = await Building.findById(req.params.id);
    if (!building) {
      return res.status(404).json({ error: 'Batiment non trouve' });
    }

    const rooms = await Room.find({ buildingId: req.params.id }).sort({ floor: 1, name: 1 });
    res.json(rooms);
  } catch (error) {
    console.error('Error fetching building rooms:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
