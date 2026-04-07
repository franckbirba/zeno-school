import express from 'express';
import Partner from '../models/Partner.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();

// All partner admin routes require authentication + admin/staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'staff'));

/**
 * @openapi
 * /api/partners:
 *   get:
 *     summary: List partners with filters
 *     tags: [Partners]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [prospect, active, inactive, pending, suspended] }
 *       - in: query
 *         name: partnershipType
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Paginated list of partners
 */
router.get('/', async (req, res) => {
  try {
    const { status, partnershipType, companyType, search, tag } = req.query;
    const pag = getPagination(req.query);

    const filter = { deletedAt: null };

    if (status) filter.status = status;
    if (partnershipType) filter.partnershipType = partnershipType;
    if (companyType) filter.companyType = companyType;
    if (tag) filter.tags = tag;

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { companyName: regex },
        { contactFirstName: regex },
        { contactLastName: regex },
        { contactEmail: regex },
        { industry: regex },
      ];
    }

    const [data, total] = await Promise.all([
      Partner.find(filter)
        .select('-password -magicLinkToken')
        .sort({ createdAt: -1 })
        .skip(pag.skip)
        .limit(pag.limit)
        .lean(),
      Partner.countDocuments(filter),
    ]);

    res.json(paginatedResponse(data, total, pag));
  } catch (error) {
    console.error('[Partners] List error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partners/{id}:
 *   get:
 *     summary: Get a single partner
 *     tags: [Partners]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Partner details
 */
router.get('/:id', async (req, res) => {
  try {
    const partner = await Partner.findOne({ _id: req.params.id, deletedAt: null })
      .select('-password -magicLinkToken')
      .populate('approvedBy', 'firstName lastName email')
      .lean();

    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouve' });
    }

    res.json(partner);
  } catch (error) {
    console.error('[Partners] Get error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partners:
 *   post:
 *     summary: Create a new partner
 *     tags: [Partners]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [contactFirstName, contactLastName, contactEmail, companyName]
 *     responses:
 *       201:
 *         description: Partner created
 */
router.post('/', async (req, res) => {
  try {
    const {
      contactFirstName,
      contactLastName,
      contactEmail,
      contactPhone,
      contactRole,
      companyName,
      companyType,
      logo,
      industry,
      website,
      address,
      partnershipType,
      status,
      notes,
      tags,
    } = req.body;

    // Check duplicate email
    const existing = await Partner.findOne({ contactEmail: contactEmail?.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'Un partenaire avec cet email existe deja' });
    }

    const partner = new Partner({
      contactFirstName,
      contactLastName,
      contactEmail,
      contactPhone,
      contactRole,
      companyName,
      companyType,
      logo,
      industry,
      website,
      address,
      partnershipType,
      status: status || 'pending',
      notes,
      tags,
    });

    await partner.save();

    const result = partner.toObject();
    delete result.password;
    delete result.magicLinkToken;

    res.status(201).json(result);
  } catch (error) {
    console.error('[Partners] Create error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partners/{id}:
 *   put:
 *     summary: Update a partner
 *     tags: [Partners]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Partner updated
 */
router.put('/:id', async (req, res) => {
  try {
    const partner = await Partner.findOne({ _id: req.params.id, deletedAt: null });
    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouve' });
    }

    // Fields that can be updated by admin
    const updatableFields = [
      'contactFirstName', 'contactLastName', 'contactEmail', 'contactPhone', 'contactRole',
      'companyName', 'companyType', 'logo', 'industry', 'website', 'address',
      'partnershipType', 'status', 'notes', 'tags', 'emailVerified',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        partner[field] = req.body[field];
      }
    }

    // Track approval
    if (req.body.status === 'active' && partner.status !== 'active') {
      partner.approvedBy = req.user.id;
      partner.approvedAt = new Date();
    }

    await partner.save();

    const result = partner.toObject();
    delete result.password;
    delete result.magicLinkToken;

    res.json(result);
  } catch (error) {
    console.error('[Partners] Update error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partners/{id}:
 *   delete:
 *     summary: Soft delete a partner
 *     tags: [Partners]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Partner soft deleted
 */
router.delete('/:id', async (req, res) => {
  try {
    const partner = await Partner.findOne({ _id: req.params.id, deletedAt: null });
    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouve' });
    }

    partner.deletedAt = new Date();
    await partner.save();

    res.json({ success: true, message: 'Partenaire supprime' });
  } catch (error) {
    console.error('[Partners] Delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
