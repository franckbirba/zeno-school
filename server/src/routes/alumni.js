import express from 'express';
import Alumni from '../models/Alumni.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import Student from '../models/Student.js';
import Promotion from '../models/Promotion.js';
import Candidate from '../models/Candidate.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

// Country name to code mapping
const countryNameToCode = {
  'Bénin': 'BJ', 'Benin': 'BJ',
  'Côte d\'Ivoire': 'CI', 'Cote d\'Ivoire': 'CI', 'Ivory Coast': 'CI',
  'France': 'FR',
  'Sénégal': 'SN', 'Senegal': 'SN',
  'Maroc': 'MA', 'Morocco': 'MA',
  'Togo': 'TG',
  'Burkina Faso': 'BF',
  'Mali': 'ML',
  'Cameroun': 'CM', 'Cameroon': 'CM',
  'Gabon': 'GA',
  'Congo': 'CG',
  'États-Unis': 'US', 'Etats-Unis': 'US', 'USA': 'US', 'United States': 'US',
  'Canada': 'CA',
  'Royaume-Uni': 'GB', 'UK': 'GB', 'United Kingdom': 'GB',
  'Émirats Arabes Unis': 'AE', 'Emirats Arabes Unis': 'AE', 'UAE': 'AE',
};

// Helper to normalize country to code
const normalizeCountry = (country) => {
  if (!country) return 'CI'; // Default to CI
  // If already a 2-letter code, return as-is
  if (country.length === 2 && country === country.toUpperCase()) return country;
  // Try to find in mapping
  return countryNameToCode[country] || country;
};

// Helper function to find alumni by either MongoDB _id or custom id
async function findAlumniById(id) {
  let alumni;
  // Try MongoDB _id first if it's a valid ObjectId format
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    alumni = await Alumni.findById(id);
  }
  // If not found, try custom id field
  if (!alumni) {
    alumni = await Alumni.findOne({ id: id });
  }
  return alumni;
}

// All alumni routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('alumni'));

// ========== SYNC ENDPOINT ==========

// POST sync graduated students to alumni (admin/director only)
// This must be defined BEFORE /:id routes to avoid conflicts
router.post('/sync-from-students', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    // Fetch all graduated students
    const graduatedStudents = await Student.find({ status: 'graduated' });

    if (graduatedStudents.length === 0) {
      return res.json({
        message: 'No graduated students found to sync',
        created: 0,
        updated: 0,
        total: 0,
      });
    }

    // Fetch all promotions for context (populate cursusId)
    const promotions = await Promotion.find({}).populate('cursusId');
    const promotionMap = {};
    promotions.forEach(p => {
      promotionMap[p._id.toString()] = p;
      if (p.code) promotionMap[p.code] = p;
    });

    // Fetch existing alumni by email and studentId
    const existingAlumni = await Alumni.find({});
    const alumniByEmail = {};
    const alumniByStudentId = {};
    existingAlumni.forEach(a => {
      if (a.email) alumniByEmail[a.email.toLowerCase()] = a;
      if (a.studentId) alumniByStudentId[a.studentId.toString()] = a;
    });

    let created = 0;
    let updated = 0;
    const errors = [];

    for (const student of graduatedStudents) {
      try {
        const studentId = student._id.toString();
        const email = student.email?.toLowerCase();

        // Find the promotion
        const promo = promotionMap[student.promotionId] || null;
        const gradYear = promo?.endDate
          ? new Date(promo.endDate).getFullYear()
          : new Date().getFullYear();

        // Build promotion name and get cursus info
        const promoName = student.promoName || promo?.name || '';
        const cursus = promo?.cursusId; // Populated cursus object
        const cursusName = cursus?.name || promo?.program || '';
        const cursusId = cursus?._id || null;
        const fullPromoName = promoName || (cursusName ? `${cursusName} - Promo ${gradYear}` : `Promo ${gradYear}`);

        // Get location/country
        const location = student.city || student.birthCity || '';
        const country = normalizeCountry(student.country);

        // Check if alumni already exists
        let existingAlumni = alumniByStudentId[studentId] || (email ? alumniByEmail[email] : null);

        const alumniData = {
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone || '',
          graduationYear: gradYear,
          promotion: fullPromoName,
          promotionId: promo?._id || null,
          cursusId: cursusId,
          cursusName: cursusName,
          location,
          country,
          sector: 'Tech / Startups',
          autoImported: true,
          studentId: student._id,
          isActive: true,
        };

        if (existingAlumni) {
          // Update existing alumni (preserve user-edited fields)
          await Alumni.findByIdAndUpdate(existingAlumni._id, {
            ...alumniData,
            // Preserve these if they exist
            bio: existingAlumni.bio || '',
            skills: existingAlumni.skills?.length > 0 ? existingAlumni.skills : [],
            isMentor: existingAlumni.isMentor || false,
            currentPosition: existingAlumni.currentPosition || '',
            company: existingAlumni.company || '',
            achievements: existingAlumni.achievements || [],
          });
          updated++;
        } else {
          // Create new alumni
          const newAlumni = new Alumni({
            id: `ALU-${studentId}`,
            ...alumniData,
            bio: '',
            skills: [],
            isMentor: false,
            currentPosition: '',
            company: '',
            achievements: [],
            experiences: [],
          });
          await newAlumni.save();
          created++;

          // Update lookup maps for subsequent iterations
          alumniByEmail[email] = newAlumni;
          alumniByStudentId[studentId] = newAlumni;
        }
      } catch (studentError) {
        errors.push({
          studentId: student._id,
          name: `${student.firstName} ${student.lastName}`,
          error: studentError.message,
        });
      }
    }

    res.json({
      message: `Sync completed: ${created} created, ${updated} updated`,
      created,
      updated,
      total: created + updated,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all alumni (staff with appropriate roles)
router.get('/', requireRole('admin', 'director', 'daf', 'pedagogy', 'staff', 'career'), async (req, res) => {
  try {
    const { graduationYear, country, isMentor, search, sector } = req.query;

    const filter = {};
    if (graduationYear) filter.graduationYear = parseInt(graduationYear);
    if (country) filter.country = country;
    if (isMentor !== undefined) filter.isMentor = isMentor === 'true';
    if (sector) filter.sector = sector;

    const pag = getPagination(req.query);

    // Build count filter including search conditions
    const countFilter = { ...filter };
    if (search) {
      countFilter.$or = [
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
        { company: new RegExp(escapeRegex(search), 'i') },
        { currentPosition: new RegExp(escapeRegex(search), 'i') },
      ];
    }

    let query = Alumni.find(filter);

    if (search) {
      query = query.or([
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
        { company: new RegExp(escapeRegex(search), 'i') },
        { currentPosition: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    const [alumni, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Alumni.countDocuments(countFilter),
    ]);
    res.json(paginatedResponse(alumni, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET alumni by ID (supports both MongoDB _id and custom id field)
router.get('/:id', async (req, res) => {
  try {
    const alumni = await findAlumniById(req.params.id);
    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }
    res.json(alumni);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create alumni (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        linkedin: { type: "string" },
        graduationYear: { type: "number" },
        promotion: { type: "string" },
        promotionId: { type: "string" },
        currentPosition: { type: "string" },
        company: { type: "string" },
        sector: { type: "string" },
        location: { type: "string" },
        country: { type: "string" },
        bio: { type: "string" },
        skills: { type: "array", items: { type: "string" } },
        isMentor: { type: "boolean" },
        jobSearchStatus: { type: "boolean" },
        isActive: { type: "boolean" }
      }
    }}}
  } */
  try {
    const alumni = new Alumni(req.body);
    await alumni.save();
    res.status(201).json(alumni);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update alumni (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        linkedin: { type: "string" },
        graduationYear: { type: "number" },
        promotion: { type: "string" },
        promotionId: { type: "string" },
        currentPosition: { type: "string" },
        company: { type: "string" },
        sector: { type: "string" },
        location: { type: "string" },
        country: { type: "string" },
        bio: { type: "string" },
        skills: { type: "array", items: { type: "string" } },
        isMentor: { type: "boolean" },
        jobSearchStatus: { type: "boolean" },
        isActive: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    let alumni;

    // Try MongoDB _id first
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      alumni = await Alumni.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    }

    // If not found, try custom id field
    if (!alumni) {
      alumni = await Alumni.findOneAndUpdate({ id: id }, req.body, { new: true, runValidators: true });
    }

    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    res.json(alumni);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE alumni (admin only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { id } = req.params;
    let alumni;

    // Try MongoDB _id first
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      alumni = await Alumni.findByIdAndDelete(id);
    }

    // If not found, try custom id field
    if (!alumni) {
      alumni = await Alumni.findOneAndDelete({ id: id });
    }

    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    res.json({ message: 'Alumni deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== EXPERIENCE SUB-ROUTES ==========

// GET all experiences for an alumni
router.get('/:id/experiences', async (req, res) => {
  try {
    const alumni = await findAlumniById(req.params.id);
    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }
    res.json(alumni.experiences || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST add experience to alumni
router.post('/:id/experiences', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        position: { type: "string" },
        company: { type: "string" },
        contractType: { type: "string" },
        sector: { type: "string" },
        location: { type: "string" },
        country: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        isCurrent: { type: "boolean" },
        description: { type: "string" },
        skills: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const alumni = await findAlumniById(req.params.id);
    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    alumni.experiences.push(req.body);
    await alumni.save();

    // Return the newly added experience
    const newExperience = alumni.experiences[alumni.experiences.length - 1];
    res.status(201).json(newExperience);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update a specific experience
router.put('/:id/experiences/:experienceId', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        position: { type: "string" },
        company: { type: "string" },
        contractType: { type: "string" },
        sector: { type: "string" },
        location: { type: "string" },
        country: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        isCurrent: { type: "boolean" },
        description: { type: "string" },
        skills: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const alumni = await findAlumniById(req.params.id);
    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    const experience = alumni.experiences.id(req.params.experienceId);
    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    // Update experience fields
    Object.assign(experience, req.body);
    await alumni.save();

    res.json(experience);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a specific experience
router.delete('/:id/experiences/:experienceId', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  try {
    const alumni = await findAlumniById(req.params.id);
    if (!alumni) {
      return res.status(404).json({ error: 'Alumni not found' });
    }

    const experience = alumni.experiences.id(req.params.experienceId);
    if (!experience) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    experience.deleteOne();
    await alumni.save();

    res.json({ message: 'Experience deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== STATISTICS ==========

// GET alumni statistics (staff only)
router.get('/stats/overview', requireRole('admin', 'director', 'daf', 'pedagogy', 'staff', 'career'), async (req, res) => {
  try {
    const total = await Alumni.countDocuments();
    const active = await Alumni.countDocuments({ isActive: true });
    const mentors = await Alumni.countDocuments({ isMentor: true });
    const jobSeeking = await Alumni.countDocuments({ jobSearchStatus: true });

    // Count by country
    const byCountry = await Alumni.aggregate([
      { $group: { _id: '$country', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Count by sector
    const bySector = await Alumni.aggregate([
      { $group: { _id: '$sector', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Count by graduation year
    const byYear = await Alumni.aggregate([
      { $group: { _id: '$graduationYear', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    res.json({
      total,
      active,
      mentors,
      jobSeeking,
      byCountry,
      bySector,
      byYear,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET referral stats for an alumni
router.get('/:id/referral-stats', authenticateToken, async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.params.id);
    if (!alumni) return res.status(404).json({ error: 'Alumni not found' });

    const referred = await Candidate.countDocuments({
      prescriptorId: alumni._id,
      prescriptorType: 'Alumni',
    });
    const enrolled = await Candidate.countDocuments({
      prescriptorId: alumni._id,
      prescriptorType: 'Alumni',
      stage: 'enrolled',
    });

    res.json({
      referralCode: alumni.referralCode,
      totalReferred: referred,
      totalEnrolled: enrolled,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
