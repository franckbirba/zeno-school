import express from 'express';
import Folder from '../models/Folder.js';
import DocumentMetadata from '../models/DocumentMetadata.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * Get folder tree structure
 * GET /api/folders/tree
 */
router.get('/tree', async (req, res) => {
  try {
    const tree = await Folder.getTree({
      userId: req.user.id,
      role: req.user.role,
    });

    res.json({
      success: true,
      tree,
    });
  } catch (error) {
    console.error('[Folders] Get tree error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'arborescence' });
  }
});

/**
 * Get all folders (flat list)
 * GET /api/folders
 */
router.get('/', async (req, res) => {
  try {
    const { parentId } = req.query;

    const query = { deletedAt: null };
    if (parentId) {
      query.parentId = parentId === 'null' ? null : parentId;
    }

    const folders = await Folder.find(query).sort({ path: 1 }).lean();

    res.json({
      success: true,
      folders,
    });
  } catch (error) {
    console.error('[Folders] Get folders error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des dossiers' });
  }
});

/**
 * Get single folder
 * GET /api/folders/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const folder = await Folder.findById(id);
    if (!folder || folder.deletedAt) {
      return res.status(404).json({ error: 'Dossier non trouvé' });
    }

    // Get ancestors for breadcrumb
    const ancestors = await folder.getAncestors();

    // Get subfolders
    const subfolders = await Folder.find({
      parentId: folder._id,
      deletedAt: null,
    }).sort({ name: 1 }).lean();

    // Get documents in this folder
    const documents = await DocumentMetadata.findByFolder(folder._id);

    res.json({
      success: true,
      folder: folder.toObject(),
      ancestors,
      subfolders,
      documentCount: documents.length,
    });
  } catch (error) {
    console.error('[Folders] Get folder error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du dossier' });
  }
});

/**
 * Get folder contents (subfolders + documents)
 * GET /api/folders/:id/contents
 */
router.get('/:id/contents', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50, sortBy = 'name', sortOrder = 'asc' } = req.query;

    const folderId = id === 'root' ? null : id;

    // Get subfolders
    const subfolders = await Folder.find({
      parentId: folderId,
      deletedAt: null,
    }).sort({ name: 1 }).lean();

    // Get documents (paginated)
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sortField = sortBy === 'name' ? 'filename' : sortBy;

    const [documents, totalDocs] = await Promise.all([
      DocumentMetadata.find({ folderId, deletedAt: null })
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      DocumentMetadata.countDocuments({ folderId, deletedAt: null }),
    ]);

    res.json({
      success: true,
      subfolders,
      documents,
      pagination: {
        total: totalDocs,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalDocs / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('[Folders] Get contents error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du contenu' });
  }
});

/**
 * Create new folder
 * POST /api/folders
 */
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        parentId: { type: "string" },
        description: { type: "string" },
        color: { type: "string" },
        icon: { type: "string" },
        isPublic: { type: "boolean" },
        allowedRoles: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { name, parentId, description, color, icon, isPublic, allowedRoles } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Le nom du dossier est requis' });
    }

    // Check if parent exists (if provided)
    if (parentId && parentId !== 'null') {
      const parent = await Folder.findById(parentId);
      if (!parent || parent.deletedAt) {
        return res.status(404).json({ error: 'Dossier parent non trouvé' });
      }
    }

    // Check for duplicate name in same parent
    const existing = await Folder.findOne({
      name: name.trim(),
      parentId: parentId === 'null' ? null : parentId,
      deletedAt: null,
    });

    if (existing) {
      return res.status(409).json({ error: 'Un dossier avec ce nom existe déjà à cet emplacement' });
    }

    const folder = await Folder.createFolder({
      name: name.trim(),
      parentId: parentId === 'null' ? null : parentId,
      description,
      color,
      icon,
      isPublic,
      allowedRoles,
    }, req.user);

    res.status(201).json({
      success: true,
      message: 'Dossier créé avec succès',
      folder,
    });
  } catch (error) {
    console.error('[Folders] Create error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du dossier' });
  }
});

/**
 * Update folder
 * PUT /api/folders/:id
 */
router.put('/:id', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        color: { type: "string" },
        icon: { type: "string" },
        isPublic: { type: "boolean" },
        allowedRoles: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { name, description, color, icon, isPublic, allowedRoles } = req.body;

    const folder = await Folder.findById(id);
    if (!folder || folder.deletedAt) {
      return res.status(404).json({ error: 'Dossier non trouvé' });
    }

    // Check for duplicate name if renaming
    if (name && name !== folder.name) {
      const existing = await Folder.findOne({
        name: name.trim(),
        parentId: folder.parentId,
        _id: { $ne: id },
        deletedAt: null,
      });

      if (existing) {
        return res.status(409).json({ error: 'Un dossier avec ce nom existe déjà à cet emplacement' });
      }

      folder.name = name.trim();
    }

    // Update other fields
    if (description !== undefined) folder.description = description;
    if (color) folder.color = color;
    if (icon) folder.icon = icon;
    if (isPublic !== undefined) folder.isPublic = isPublic;
    if (allowedRoles) folder.allowedRoles = allowedRoles;

    folder.updatedBy = {
      userId: req.user.id,
      name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
    };

    await folder.save();

    // If name changed, update paths for all descendants
    if (name && name !== folder.name) {
      const descendants = await folder.getDescendants();
      for (const desc of descendants) {
        await desc.computePath();
        await desc.save();
      }
    }

    res.json({
      success: true,
      message: 'Dossier modifié avec succès',
      folder,
    });
  } catch (error) {
    console.error('[Folders] Update error:', error);
    res.status(500).json({ error: 'Erreur lors de la modification du dossier' });
  }
});

/**
 * Move folder to new parent
 * POST /api/folders/:id/move
 */
router.post('/:id/move', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        newParentId: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { newParentId } = req.body;

    const folder = await Folder.findById(id);
    if (!folder || folder.deletedAt) {
      return res.status(404).json({ error: 'Dossier non trouvé' });
    }

    // Check new parent exists
    if (newParentId && newParentId !== 'null') {
      const newParent = await Folder.findById(newParentId);
      if (!newParent || newParent.deletedAt) {
        return res.status(404).json({ error: 'Dossier de destination non trouvé' });
      }

      // Check for circular dependency (can't move folder into its own descendant)
      const descendants = await folder.getDescendants();
      if (descendants.some(d => d._id.toString() === newParentId)) {
        return res.status(400).json({ error: 'Impossible de déplacer un dossier dans l\'un de ses sous-dossiers' });
      }
    }

    // Check for duplicate name in destination
    const existing = await Folder.findOne({
      name: folder.name,
      parentId: newParentId === 'null' ? null : newParentId,
      _id: { $ne: id },
      deletedAt: null,
    });

    if (existing) {
      return res.status(409).json({ error: 'Un dossier avec ce nom existe déjà dans la destination' });
    }

    folder.parentId = newParentId === 'null' ? null : newParentId;
    folder.updatedBy = {
      userId: req.user.id,
      name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
    };

    await folder.save(); // Path will be recomputed in pre-save hook

    // Update paths for all descendants
    const descendants = await folder.getDescendants();
    for (const desc of descendants) {
      await desc.computePath();
      await desc.save();
    }

    res.json({
      success: true,
      message: 'Dossier déplacé avec succès',
      folder,
    });
  } catch (error) {
    console.error('[Folders] Move error:', error);
    res.status(500).json({ error: 'Erreur lors du déplacement du dossier' });
  }
});

/**
 * Delete folder (soft delete)
 * DELETE /api/folders/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { force } = req.query;

    const folder = await Folder.findById(id);
    if (!folder || folder.deletedAt) {
      return res.status(404).json({ error: 'Dossier non trouvé' });
    }

    // Check if folder can be deleted
    const canDeleteCheck = await folder.canDelete();
    if (!canDeleteCheck.canDelete && !force) {
      return res.status(400).json({
        error: canDeleteCheck.reason,
        canForceDelete: true,
      });
    }

    // Soft delete
    folder.deletedAt = new Date();
    folder.deletedBy = {
      userId: req.user.id,
      name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
    };

    await folder.save();

    // If force delete, also soft delete all descendants and documents
    if (force) {
      const descendants = await folder.getDescendants();
      for (const desc of descendants) {
        desc.deletedAt = new Date();
        desc.deletedBy = folder.deletedBy;
        await desc.save();
      }

      // Soft delete documents in this folder and all descendants
      const folderIds = [folder._id, ...descendants.map(d => d._id)];
      await DocumentMetadata.updateMany(
        { folderId: { $in: folderIds }, deletedAt: null },
        {
          $set: {
            deletedAt: new Date(),
            deletedBy: folder.deletedBy,
          },
        }
      );
    }

    res.json({
      success: true,
      message: 'Dossier supprimé avec succès',
    });
  } catch (error) {
    console.error('[Folders] Delete error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du dossier' });
  }
});

/**
 * Update folder stats (file count, total size)
 * POST /api/folders/:id/update-stats
 */
router.post('/:id/update-stats', requireRole('admin', 'director', 'staff'), async (req, res) => {
  try {
    const { id } = req.params;

    const folder = await Folder.findById(id);
    if (!folder || folder.deletedAt) {
      return res.status(404).json({ error: 'Dossier non trouvé' });
    }

    await folder.updateStats();

    res.json({
      success: true,
      folder,
    });
  } catch (error) {
    console.error('[Folders] Update stats error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour des statistiques' });
  }
});

/**
 * Batch update stats for all folders
 * POST /api/folders/batch-update-stats
 */
router.post('/batch-update-stats', requireRole('admin', 'director'), async (req, res) => {
  try {
    const folders = await Folder.find({ deletedAt: null });

    for (const folder of folders) {
      await folder.updateStats();
    }

    res.json({
      success: true,
      message: `Statistiques mises à jour pour ${folders.length} dossiers`,
      count: folders.length,
    });
  } catch (error) {
    console.error('[Folders] Batch update stats error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour des statistiques' });
  }
});

export default router;
