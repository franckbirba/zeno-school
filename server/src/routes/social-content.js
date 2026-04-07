import express from 'express';
import SocialContent from '../models/SocialContent.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'marketing'));

const VALID_PLATFORMS = ['instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'gbp'];

// Validate :platform param
router.param('platform', (req, res, next, platform) => {
  if (!VALID_PLATFORMS.includes(platform)) {
    return res.status(400).json({ message: `Invalid platform: ${platform}. Must be one of: ${VALID_PLATFORMS.join(', ')}` });
  }
  next();
});

// GET all content for a platform
router.get('/:platform', async (req, res) => {
  try {
    const { search } = req.query;
    const query = { platform: req.params.platform };

    if (search) {
      query.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { content: { $regex: escapeRegex(search), $options: 'i' } },
      ];
    }

    const items = await SocialContent.find(query).sort({ date: -1 });
    res.json(items);
  } catch (error) {
    console.error(`Error fetching ${req.params.platform} content:`, error);
    res.status(500).json({ message: 'Error fetching content', error: error.message });
  }
});

// GET single item
router.get('/:platform/:id', async (req, res) => {
  try {
    const item = await SocialContent.findOne({ _id: req.params.id, platform: req.params.platform });
    if (!item) return res.status(404).json({ message: 'Content not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching content', error: error.message });
  }
});

// POST create item (auto-sets platform)
router.post('/:platform', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        content: { type: "string" },
        date: { type: "string", format: "date-time" },
        status: { type: "string" },
        mediaUrl: { type: "string" },
        tags: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const item = new SocialContent({ ...req.body, platform: req.params.platform });
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error creating content', error: error.message });
  }
});

// PUT update item
router.put('/:platform/:id', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        content: { type: "string" },
        date: { type: "string", format: "date-time" },
        status: { type: "string" },
        mediaUrl: { type: "string" },
        tags: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const item = await SocialContent.findOneAndUpdate(
      { _id: req.params.id, platform: req.params.platform },
      req.body,
      { new: true, runValidators: true },
    );
    if (!item) return res.status(404).json({ message: 'Content not found' });
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: 'Error updating content', error: error.message });
  }
});

// DELETE item
router.delete('/:platform/:id', async (req, res) => {
  try {
    const item = await SocialContent.findOneAndDelete({ _id: req.params.id, platform: req.params.platform });
    if (!item) return res.status(404).json({ message: 'Content not found' });
    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting content', error: error.message });
  }
});

export default router;
