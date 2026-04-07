import express from 'express';
import Binome from '../models/Binome.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// GET binomes for a student — aggregated partner list with activity count
router.get('/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    const binomes = await Binome.find({ studentId }).sort({ weight: -1 }).lean();

    // Aggregate by partner
    const partnerMap = {};
    binomes.forEach(b => {
      if (!partnerMap[b.partnerEmail]) {
        partnerMap[b.partnerEmail] = {
          partnerEmail: b.partnerEmail,
          partnerName: b.partnerName,
          partnerId: b.partnerId,
          activities: [],
          totalWeight: 0,
        };
      }
      partnerMap[b.partnerEmail].activities.push({
        name: b.activityName,
        id: b.activityId,
        moduleCode: b.moduleCode,
      });
      partnerMap[b.partnerEmail].totalWeight += b.weight || 1;
    });

    const partners = Object.values(partnerMap).sort((a, b) => b.totalWeight - a.totalWeight);

    res.json({
      success: true,
      studentId,
      partners,
      totalPairs: binomes.length,
      uniquePartners: partners.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all binomes (paginated, for admin/dataset views)
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { studentId, limit = 50, offset = 0 } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;

    const [binomes, total] = await Promise.all([
      Binome.find(filter).sort({ weight: -1 }).skip(Number(offset)).limit(Number(limit)).lean(),
      Binome.countDocuments(filter),
    ]);

    res.json({ data: binomes, total, limit: Number(limit), offset: Number(offset) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
