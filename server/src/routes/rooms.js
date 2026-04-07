import express from 'express';
import Room from '../models/Room.js';
import Building from '../models/Building.js';
import RoomBooking from '../models/RoomBooking.js';
import Inventory from '../models/Inventory.js';
import { authenticateToken, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('rooms'));

// ==========================================
// GESTION DES SALLES (CRUD)
// ==========================================

// GET /api/rooms - Liste toutes les salles
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { buildingId, type, minCapacity, status } = req.query;

    const filter = {};
    if (buildingId) filter.buildingId = buildingId;
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (minCapacity) filter.capacity = { $gte: parseInt(minCapacity) };

    const rooms = await Room.find(filter)
      .populate('buildingId', 'name code')
      .sort({ buildingName: 1, name: 1 });
    res.json(rooms);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rooms/:id - Détails d'une salle
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ error: 'Salle non trouvée' });
    }
    res.json(room);
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rooms - Créer une salle
router.post('/', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        buildingId: { type: "string" },
        name: { type: "string" },
        code: { type: "string" },
        type: { type: "string" },
        capacity: { type: "number" },
        floor: { type: "number" },
        status: { type: "string" },
        equipment: { type: "array", items: { type: "string" } },
        inventoryEquipment: { type: "array", items: { type: "object", properties: {
          inventoryId: { type: "string" }
        }}}
      },
      required: ["buildingId", "name"]
    }}}
  } */
  try {
    const { buildingId, inventoryEquipment, ...roomData } = req.body;

    // Fetch building to denormalize name/code
    const building = await Building.findById(buildingId);
    if (!building) {
      return res.status(400).json({ error: 'Batiment non trouve' });
    }

    const room = new Room({
      ...roomData,
      inventoryEquipment: inventoryEquipment || [],
      buildingId,
      buildingCode: building.code,
      buildingName: building.name,
      createdBy: req.user._id,
    });
    await room.save();

    // Synchronize inventory items - set roomId for assigned equipment
    if (inventoryEquipment && inventoryEquipment.length > 0) {
      const equipmentIds = inventoryEquipment.map(eq => eq.inventoryId).filter(Boolean);
      if (equipmentIds.length > 0) {
        await Inventory.updateMany(
          { _id: { $in: equipmentIds } },
          { $set: { roomId: room._id, roomName: room.name } }
        );
      }
    }

    res.status(201).json(room);
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rooms/:id - Modifier une salle
router.put('/:id', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        buildingId: { type: "string" },
        name: { type: "string" },
        code: { type: "string" },
        type: { type: "string" },
        capacity: { type: "number" },
        floor: { type: "number" },
        status: { type: "string" },
        equipment: { type: "array", items: { type: "string" } },
        inventoryEquipment: { type: "array", items: { type: "object", properties: {
          inventoryId: { type: "string" }
        }}}
      }
    }}}
  } */
  try {
    const { buildingId, inventoryEquipment, ...roomData } = req.body;
    let updateData = { ...roomData };

    // If buildingId is changing, update denormalized fields
    if (buildingId) {
      const building = await Building.findById(buildingId);
      if (!building) {
        return res.status(400).json({ error: 'Batiment non trouve' });
      }
      updateData.buildingId = buildingId;
      updateData.buildingCode = building.code;
      updateData.buildingName = building.name;
    }

    // Handle inventory equipment synchronization
    if (inventoryEquipment !== undefined) {
      updateData.inventoryEquipment = inventoryEquipment;

      // Get current room to compare equipment
      const currentRoom = await Room.findById(req.params.id);
      if (currentRoom) {
        const currentEquipmentIds = (currentRoom.inventoryEquipment || []).map(eq => eq.inventoryId?.toString());
        const newEquipmentIds = (inventoryEquipment || []).map(eq => eq.inventoryId?.toString());

        // Find removed equipment (was in current, not in new)
        const removedIds = currentEquipmentIds.filter(id => id && !newEquipmentIds.includes(id));
        // Find added equipment (in new, not in current)
        const addedIds = newEquipmentIds.filter(id => id && !currentEquipmentIds.includes(id));

        // Update inventory items: clear roomId for removed equipment
        if (removedIds.length > 0) {
          await Inventory.updateMany(
            { _id: { $in: removedIds } },
            { $set: { roomId: null, roomName: '' } }
          );
        }

        // Update inventory items: set roomId for added equipment
        if (addedIds.length > 0) {
          const roomName = updateData.name || currentRoom.name;
          await Inventory.updateMany(
            { _id: { $in: addedIds } },
            { $set: { roomId: req.params.id, roomName: roomName } }
          );
        }
      }
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );
    if (!room) {
      return res.status(404).json({ error: 'Salle non trouvée' });
    }
    res.json(room);
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/rooms/:id - Supprimer une salle
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Vérifier s'il y a des réservations futures
    const futureBookings = await RoomBooking.countDocuments({
      roomId: req.params.id,
      date: { $gte: new Date() },
      status: { $in: ['pending', 'confirmed'] },
    });

    if (futureBookings > 0) {
      return res.status(400).json({
        error: 'Impossible de supprimer cette salle : des réservations futures existent',
        bookingsCount: futureBookings,
      });
    }

    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ error: 'Salle non trouvée' });
    }
    res.json({ message: 'Salle supprimée avec succès' });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// DISPONIBILITÉS ET RECHERCHE
// ==========================================

// POST /api/rooms/availability/check - Vérifier la disponibilité d'une salle
router.post('/availability/check', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        roomId: { type: "string" },
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        excludeBookingId: { type: "string" }
      },
      required: ["roomId", "date", "startTime", "endTime"]
    }}}
  } */
  try {
    const { roomId, date, startTime, endTime, excludeBookingId } = req.body;

    if (!roomId || !date || !startTime || !endTime) {
      return res.status(400).json({ error: 'Paramètres manquants' });
    }

    // Récupérer la salle
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Salle non trouvée' });
    }

    // Vérifier si la salle est disponible (statut global)
    if (room.status !== 'available') {
      return res.json({
        available: false,
        reason: `La salle est actuellement ${room.status === 'maintenance' ? 'en maintenance' : 'indisponible'}`,
        conflicts: [],
      });
    }

    // Vérifier le jour de la semaine
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();
    if (!room.defaultAvailability.weekDays.includes(dayOfWeek)) {
      return res.json({
        available: false,
        reason: 'La salle n\'est pas disponible ce jour de la semaine',
        conflicts: [],
      });
    }

    // Vérifier les horaires d'ouverture
    const defaultStart = room.defaultAvailability.startTime;
    const defaultEnd = room.defaultAvailability.endTime;
    if (startTime < defaultStart || endTime > defaultEnd) {
      return res.json({
        available: false,
        reason: `La salle est disponible uniquement de ${defaultStart} à ${defaultEnd}`,
        conflicts: [],
      });
    }

    // Vérifier les périodes de fermeture
    const closureDuringDate = room.closures.find(closure => {
      const closureStart = new Date(closure.startDate);
      const closureEnd = new Date(closure.endDate);
      return dateObj >= closureStart && dateObj <= closureEnd;
    });
    if (closureDuringDate) {
      return res.json({
        available: false,
        reason: `Fermeture exceptionnelle : ${closureDuringDate.reason}`,
        conflicts: [],
      });
    }

    // Vérifier les conflits de réservation
    const conflicts = await RoomBooking.checkConflicts(roomId, date, startTime, endTime, excludeBookingId);

    res.json({
      available: conflicts.length === 0,
      reason: conflicts.length > 0 ? 'Conflit avec des réservations existantes' : null,
      conflicts: conflicts.map(c => ({
        id: c._id,
        title: c.title,
        startTime: c.startTime,
        endTime: c.endTime,
        source: c.source,
      })),
    });
  } catch (error) {
    console.error('Error checking availability:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rooms/availability/search - Rechercher des salles disponibles
router.post('/availability/search', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        minCapacity: { type: "number" },
        type: { type: "string" },
        equipment: { type: "array", items: { type: "string" } },
        building: { type: "string" }
      },
      required: ["date", "startTime", "endTime"]
    }}}
  } */
  try {
    const { date, startTime, endTime, minCapacity, type, equipment, building } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({ error: 'Date et horaires requis' });
    }

    // Construire le filtre pour les salles
    const roomFilter = { status: 'available' };
    if (minCapacity) roomFilter.capacity = { $gte: parseInt(minCapacity) };
    if (type) roomFilter.type = type;
    if (building) roomFilter.building = building;
    if (equipment && equipment.length > 0) {
      roomFilter.equipment = { $all: equipment };
    }

    // Vérifier le jour de la semaine
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();

    // Récupérer toutes les salles correspondant aux critères
    const rooms = await Room.find(roomFilter);

    // Pour chaque salle, vérifier la disponibilité
    const availableRooms = [];
    const unavailableRooms = [];

    for (const room of rooms) {
      // Vérifier jour de la semaine
      if (!room.defaultAvailability.weekDays.includes(dayOfWeek)) {
        unavailableRooms.push({
          room,
          reason: 'Fermée ce jour',
        });
        continue;
      }

      // Vérifier horaires d'ouverture
      const defaultStart = room.defaultAvailability.startTime;
      const defaultEnd = room.defaultAvailability.endTime;
      if (startTime < defaultStart || endTime > defaultEnd) {
        unavailableRooms.push({
          room,
          reason: `Disponible uniquement ${defaultStart}-${defaultEnd}`,
        });
        continue;
      }

      // Vérifier fermetures exceptionnelles
      const closureDuringDate = room.closures?.find(closure => {
        const closureStart = new Date(closure.startDate);
        const closureEnd = new Date(closure.endDate);
        return dateObj >= closureStart && dateObj <= closureEnd;
      });
      if (closureDuringDate) {
        unavailableRooms.push({
          room,
          reason: `Fermeture : ${closureDuringDate.reason}`,
        });
        continue;
      }

      // Vérifier les conflits
      const conflicts = await RoomBooking.checkConflicts(room._id, date, startTime, endTime);
      if (conflicts.length > 0) {
        unavailableRooms.push({
          room,
          reason: 'Déjà réservée',
          conflicts: conflicts.map(c => ({
            title: c.title,
            startTime: c.startTime,
            endTime: c.endTime,
          })),
        });
        continue;
      }

      availableRooms.push(room);
    }

    res.json({
      available: availableRooms,
      unavailable: unavailableRooms,
      searchCriteria: { date, startTime, endTime, minCapacity, type, equipment, building },
    });
  } catch (error) {
    console.error('Error searching available rooms:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rooms/availability/slots - Trouver des créneaux libres pour une salle
router.post('/availability/slots', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        roomId: { type: "string" },
        date: { type: "string", format: "date" },
        duration: { type: "number" }
      },
      required: ["roomId", "date"]
    }}}
  } */
  try {
    const { roomId, date, duration = 60 } = req.body; // duration en minutes

    if (!roomId || !date) {
      return res.status(400).json({ error: 'roomId et date requis' });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Salle non trouvée' });
    }

    // Vérifier le jour de la semaine
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();
    if (!room.defaultAvailability.weekDays.includes(dayOfWeek)) {
      return res.json({
        slots: [],
        reason: 'La salle n\'est pas disponible ce jour de la semaine',
      });
    }

    // Récupérer les réservations du jour
    const bookings = await RoomBooking.getBookingsForDate(roomId, date);

    // Calculer les créneaux libres
    const availableSlots = [];
    const dayStart = room.defaultAvailability.startTime;
    const dayEnd = room.defaultAvailability.endTime;

    // Convertir en minutes pour faciliter les calculs
    const timeToMinutes = (time) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };
    const minutesToTime = (mins) => {
      const hours = Math.floor(mins / 60);
      const minutes = mins % 60;
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };

    let currentStart = timeToMinutes(dayStart);
    const endOfDay = timeToMinutes(dayEnd);

    for (const booking of bookings) {
      const bookingStart = timeToMinutes(booking.startTime);
      const bookingEnd = timeToMinutes(booking.endTime);

      // S'il y a un espace avant cette réservation
      if (currentStart < bookingStart) {
        const gap = bookingStart - currentStart;
        if (gap >= duration) {
          // Il y a assez de place pour un créneau
          availableSlots.push({
            startTime: minutesToTime(currentStart),
            endTime: minutesToTime(bookingStart),
            duration: gap,
          });
        }
      }

      currentStart = Math.max(currentStart, bookingEnd);
    }

    // Vérifier l'espace restant jusqu'à la fin de journée
    if (currentStart < endOfDay) {
      const gap = endOfDay - currentStart;
      if (gap >= duration) {
        availableSlots.push({
          startTime: minutesToTime(currentStart),
          endTime: minutesToTime(endOfDay),
          duration: gap,
        });
      }
    }

    res.json({
      room: {
        id: room._id,
        name: room.name,
        code: room.code,
      },
      date,
      dayAvailability: {
        startTime: dayStart,
        endTime: dayEnd,
      },
      existingBookings: bookings.map(b => ({
        title: b.title,
        startTime: b.startTime,
        endTime: b.endTime,
      })),
      availableSlots,
      requestedDuration: duration,
    });
  } catch (error) {
    console.error('Error finding available slots:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rooms/availability/suggest - Suggérer des alternatives (autres salles ou créneaux)
router.post('/availability/suggest', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        minCapacity: { type: "number" },
        preferredRoomId: { type: "string" },
        type: { type: "string" },
        daysRange: { type: "number" }
      },
      required: ["date", "startTime", "endTime"]
    }}}
  } */
  try {
    const { date, startTime, endTime, minCapacity, preferredRoomId, type, daysRange = 7 } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({ error: 'Date et horaires requis' });
    }

    const duration = calculateDuration(startTime, endTime);
    const suggestions = {
      sameDateTime: [], // Autres salles disponibles au même moment
      sameDayOtherTimes: [], // Même jour, autres créneaux
      otherDays: [], // Autres jours dans la semaine
    };

    // 1. Chercher d'autres salles disponibles au même moment
    const roomFilter = { status: 'available' };
    if (minCapacity) roomFilter.capacity = { $gte: parseInt(minCapacity) };
    if (type) roomFilter.type = type;
    if (preferredRoomId) roomFilter._id = { $ne: preferredRoomId };

    const otherRooms = await Room.find(roomFilter);
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay();

    for (const room of otherRooms) {
      if (!room.defaultAvailability.weekDays.includes(dayOfWeek)) continue;
      if (startTime < room.defaultAvailability.startTime || endTime > room.defaultAvailability.endTime) continue;

      const conflicts = await RoomBooking.checkConflicts(room._id, date, startTime, endTime);
      if (conflicts.length === 0) {
        suggestions.sameDateTime.push({
          room: {
            id: room._id,
            name: room.name,
            code: room.code,
            capacity: room.capacity,
            building: room.building,
            type: room.type,
          },
          date,
          startTime,
          endTime,
        });
      }
    }

    // 2. Chercher d'autres créneaux le même jour pour la salle préférée
    if (preferredRoomId) {
      const preferredRoom = await Room.findById(preferredRoomId);
      if (preferredRoom) {
        const bookings = await RoomBooking.getBookingsForDate(preferredRoomId, date);
        const slots = findAvailableSlots(preferredRoom, bookings, duration);

        suggestions.sameDayOtherTimes = slots
          .filter(slot => !(slot.startTime === startTime && slot.endTime === endTime))
          .map(slot => ({
            room: {
              id: preferredRoom._id,
              name: preferredRoom.name,
              code: preferredRoom.code,
              capacity: preferredRoom.capacity,
            },
            date,
            startTime: slot.startTime,
            endTime: slot.endTime,
          }));
      }
    }

    // 3. Chercher d'autres jours dans les prochains jours
    const targetRoomId = preferredRoomId || (otherRooms.length > 0 ? otherRooms[0]._id : null);
    if (targetRoomId) {
      const targetRoom = await Room.findById(targetRoomId);
      if (targetRoom) {
        for (let i = 1; i <= daysRange; i++) {
          const nextDate = new Date(date);
          nextDate.setDate(nextDate.getDate() + i);

          const nextDayOfWeek = nextDate.getDay();
          if (!targetRoom.defaultAvailability.weekDays.includes(nextDayOfWeek)) continue;

          const conflicts = await RoomBooking.checkConflicts(targetRoom._id, nextDate, startTime, endTime);
          if (conflicts.length === 0) {
            suggestions.otherDays.push({
              room: {
                id: targetRoom._id,
                name: targetRoom.name,
                code: targetRoom.code,
                capacity: targetRoom.capacity,
              },
              date: nextDate.toISOString().split('T')[0],
              startTime,
              endTime,
            });
          }
        }
      }
    }

    res.json(suggestions);
  } catch (error) {
    console.error('Error suggesting alternatives:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// RÉSERVATIONS
// ==========================================

// GET /api/rooms/bookings - Liste des réservations
router.get('/bookings', authenticateToken, async (req, res) => {
  try {
    const { roomId, startDate, endDate, source, status } = req.query;

    const filter = {};
    if (roomId) filter.roomId = roomId;
    if (source) filter['source.type'] = source;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const bookings = await RoomBooking.find(filter)
      .populate('roomId', 'name code building')
      .sort({ date: 1, startTime: 1 });

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rooms/:roomId/bookings - Réservations d'une salle spécifique
router.get('/:roomId/bookings', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = { roomId: req.params.roomId };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const bookings = await RoomBooking.find(filter)
      .sort({ date: 1, startTime: 1 });

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching room bookings:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rooms/bookings - Créer une réservation
router.post('/bookings', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        roomId: { type: "string" },
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        title: { type: "string" },
        source: { type: "object" }
      },
      required: ["roomId", "date", "startTime", "endTime", "title"]
    }}}
  } */
  try {
    const { roomId, date, startTime, endTime, title, source, ...otherData } = req.body;

    // Vérifier que la salle existe
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Salle non trouvée' });
    }

    // Vérifier les conflits
    const conflicts = await RoomBooking.checkConflicts(roomId, date, startTime, endTime);
    if (conflicts.length > 0) {
      return res.status(409).json({
        error: 'Conflit de réservation',
        conflicts: conflicts.map(c => ({
          title: c.title,
          startTime: c.startTime,
          endTime: c.endTime,
        })),
      });
    }

    // Créer la réservation
    const booking = new RoomBooking({
      roomId,
      roomCode: room.code,
      roomName: room.name,
      date: new Date(date),
      startTime,
      endTime,
      title,
      source,
      ...otherData,
      createdBy: {
        userId: req.user._id,
        name: `${req.user.firstName} ${req.user.lastName}`,
      },
      approval: {
        required: room.restrictions.requiresApproval,
        status: room.restrictions.requiresApproval ? 'pending' : 'approved',
      },
    });

    await booking.save();
    res.status(201).json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rooms/bookings/:id - Modifier une réservation
router.put('/bookings/:id', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        roomId: { type: "string" },
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        title: { type: "string" },
        source: { type: "object" }
      }
    }}}
  } */
  try {
    const { roomId, date, startTime, endTime, ...otherData } = req.body;

    // Si changement de créneau, vérifier les conflits
    if (roomId || date || startTime || endTime) {
      const booking = await RoomBooking.findById(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: 'Réservation non trouvée' });
      }

      const conflicts = await RoomBooking.checkConflicts(
        roomId || booking.roomId,
        date || booking.date,
        startTime || booking.startTime,
        endTime || booking.endTime,
        req.params.id
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'Conflit de réservation',
          conflicts,
        });
      }
    }

    const updatedBooking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      { $set: { roomId, date, startTime, endTime, ...otherData } },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({ error: 'Réservation non trouvée' });
    }

    res.json(updatedBooking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/rooms/bookings/:id - Annuler une réservation
router.delete('/bookings/:id', authenticateToken, async (req, res) => {
  try {
    const { reason } = req.body;

    const booking = await RoomBooking.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'cancelled',
          cancelledBy: {
            userId: req.user._id,
            name: `${req.user.firstName} ${req.user.lastName}`,
            reason,
            cancelledAt: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ error: 'Réservation non trouvée' });
    }

    res.json({ message: 'Réservation annulée', booking });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// UTILITAIRES
// ==========================================

function calculateDuration(startTime, endTime) {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  return (endH * 60 + endM) - (startH * 60 + startM);
}

function findAvailableSlots(room, bookings, requiredDuration) {
  const slots = [];
  const dayStart = room.defaultAvailability.startTime;
  const dayEnd = room.defaultAvailability.endTime;

  const timeToMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  const minutesToTime = (mins) => {
    const hours = Math.floor(mins / 60);
    const minutes = mins % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  let currentStart = timeToMinutes(dayStart);
  const endOfDay = timeToMinutes(dayEnd);

  for (const booking of bookings) {
    const bookingStart = timeToMinutes(booking.startTime);
    const bookingEnd = timeToMinutes(booking.endTime);

    if (currentStart < bookingStart) {
      const gap = bookingStart - currentStart;
      if (gap >= requiredDuration) {
        slots.push({
          startTime: minutesToTime(currentStart),
          endTime: minutesToTime(currentStart + requiredDuration),
        });
      }
    }

    currentStart = Math.max(currentStart, bookingEnd);
  }

  if (currentStart < endOfDay - requiredDuration) {
    slots.push({
      startTime: minutesToTime(currentStart),
      endTime: minutesToTime(currentStart + requiredDuration),
    });
  }

  return slots;
}

export default router;
