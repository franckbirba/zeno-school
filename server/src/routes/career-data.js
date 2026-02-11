import express from 'express';
import CareerData from '../models/CareerData.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// ========== SEARCH ==========

// GET search career data by type and query
// Used by ChipInput for auto-suggestions
router.get('/search', async (req, res) => {
  try {
    const { type, q, limit = 10 } = req.query;

    if (!type) {
      return res.status(400).json({ error: 'Type is required' });
    }

    const validTypes = ['company', 'jobTitle', 'sector', 'city', 'country', 'nationality'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid type. Must be one of: ${validTypes.join(', ')}` });
    }

    if (!q || q.length < 1) {
      // Return popular items if no query
      const popular = await CareerData.find({ type, isActive: true })
        .sort({ usageCount: -1 })
        .limit(parseInt(limit))
        .select('value metadata usageCount');
      return res.json(popular);
    }

    const results = await CareerData.search(type, q, parseInt(limit));
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== GET BY TYPE ==========

// GET all entries of a specific type
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { limit = 100, sort = 'usageCount' } = req.query;

    const validTypes = ['company', 'jobTitle', 'sector', 'city', 'country', 'nationality'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid type. Must be one of: ${validTypes.join(', ')}` });
    }

    const sortOptions = {
      usageCount: { usageCount: -1, value: 1 },
      alphabetical: { value: 1 },
      recent: { createdAt: -1 },
    };

    const entries = await CareerData.find({ type, isActive: true })
      .sort(sortOptions[sort] || sortOptions.usageCount)
      .limit(parseInt(limit))
      .select('value metadata usageCount');

    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== CREATE / GET OR CREATE ==========

// POST create or get existing entry (increments usage count if exists)
router.post('/', async (req, res) => {
  try {
    const { type, value, metadata = {} } = req.body;

    if (!type || !value) {
      return res.status(400).json({ error: 'Type and value are required' });
    }

    const validTypes = ['company', 'jobTitle', 'sector', 'city', 'country', 'nationality'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid type. Must be one of: ${validTypes.join(', ')}` });
    }

    const entry = await CareerData.getOrCreate(type, value, metadata, req.user?.id);
    res.status(201).json(entry);
  } catch (error) {
    if (error.code === 11000) {
      // Duplicate key error - entry already exists, just return it
      const normalizedValue = req.body.value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const existing = await CareerData.findOne({ type: req.body.type, normalizedValue });
      if (existing) {
        return res.json(existing);
      }
    }
    res.status(400).json({ error: error.message });
  }
});

// POST batch create multiple entries
router.post('/batch', requireRole('admin', 'director', 'pedagogy', 'career'), async (req, res) => {
  try {
    const { entries } = req.body;

    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ error: 'Entries array is required' });
    }

    const results = {
      created: 0,
      updated: 0,
      errors: [],
    };

    for (const entry of entries) {
      try {
        const { type, value, metadata = {} } = entry;
        if (type && value) {
          const result = await CareerData.getOrCreate(type, value, metadata, req.user?.id);
          if (result.usageCount === 1) {
            results.created++;
          } else {
            results.updated++;
          }
        }
      } catch (err) {
        results.errors.push({ entry, error: err.message });
      }
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== UPDATE ==========

// PUT update entry (admin only)
router.put('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { value, metadata, isActive } = req.body;
    const updateData = {};

    if (value !== undefined) {
      updateData.value = value.trim();
      updateData.normalizedValue = value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }
    if (metadata !== undefined) updateData.metadata = metadata;
    if (isActive !== undefined) updateData.isActive = isActive;

    const entry = await CareerData.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    res.json(entry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ========== DELETE ==========

// DELETE entry (admin only - soft delete by setting isActive to false)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const entry = await CareerData.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    res.json({ message: 'Entry deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== SEED DATA ==========

// POST seed initial data (admin only)
router.post('/seed', requireRole('admin', 'director'), async (req, res) => {
  try {
    const seedData = {
      // Secteurs d'activité courants
      sector: [
        'Tech / Startups',
        'Finance / Banque',
        'Télécom',
        'E-commerce',
        'Énergie',
        'Conseil / Audit',
        'Éducation',
        'Santé',
        'Agroalimentaire',
        'Logistique / Transport',
        'Immobilier',
        'Assurance',
        'ONG / Humanitaire',
        'Administration publique',
        'Média / Communication',
        'Industrie',
        'BTP / Construction',
        'Commerce / Distribution',
        'Tourisme / Hôtellerie',
      ],
      // Titres de postes courants
      jobTitle: [
        'Développeur Full Stack',
        'Développeur Frontend',
        'Développeur Backend',
        'Développeur Mobile',
        'Développeur Web',
        'Ingénieur Logiciel',
        'Ingénieur DevOps',
        'Ingénieur Cloud',
        'Ingénieur Système',
        'Ingénieur Réseau',
        'Ingénieur Sécurité',
        'Ingénieur Data',
        'Ingénieur IA / Machine Learning',
        'Analyste de données',
        'Scientifique des données',
        'Architecte Logiciel',
        'Chef de projet IT',
        'Chef de projet Digital',
        'Chef de produit',
        'Responsable technique',
        'Directeur technique (CTO)',
        'Directeur général (CEO)',
        'Designer UX/UI',
        'Consultant IT',
        'Consultant Digital',
        'Administrateur système',
        'Administrateur base de données',
        'Analyste fonctionnel',
        'Testeur QA',
        'Scrum Master',
        'Product Owner',
        'Développeur Blockchain',
        'Technicien support',
        'Formateur IT',
        'Entrepreneur',
        'Freelance',
      ],
      // Pays avec codes
      country: [
        { value: 'Côte d\'Ivoire', metadata: { code: 'CI' } },
        { value: 'Bénin', metadata: { code: 'BJ' } },
        { value: 'Sénégal', metadata: { code: 'SN' } },
        { value: 'Togo', metadata: { code: 'TG' } },
        { value: 'Burkina Faso', metadata: { code: 'BF' } },
        { value: 'Mali', metadata: { code: 'ML' } },
        { value: 'Niger', metadata: { code: 'NE' } },
        { value: 'Cameroun', metadata: { code: 'CM' } },
        { value: 'Gabon', metadata: { code: 'GA' } },
        { value: 'Congo', metadata: { code: 'CG' } },
        { value: 'Guinée', metadata: { code: 'GN' } },
        { value: 'Tchad', metadata: { code: 'TD' } },
        { value: 'Maroc', metadata: { code: 'MA' } },
        { value: 'France', metadata: { code: 'FR' } },
        { value: 'Canada', metadata: { code: 'CA' } },
        { value: 'États-Unis', metadata: { code: 'US' } },
        { value: 'Royaume-Uni', metadata: { code: 'GB' } },
        { value: 'Émirats Arabes Unis', metadata: { code: 'AE' } },
      ],
      // Villes principales
      city: [
        { value: 'Abidjan', metadata: { country: 'CI' } },
        { value: 'Cotonou', metadata: { country: 'BJ' } },
        { value: 'Dakar', metadata: { country: 'SN' } },
        { value: 'Lomé', metadata: { country: 'TG' } },
        { value: 'Ouagadougou', metadata: { country: 'BF' } },
        { value: 'Bamako', metadata: { country: 'ML' } },
        { value: 'Niamey', metadata: { country: 'NE' } },
        { value: 'Douala', metadata: { country: 'CM' } },
        { value: 'Yaoundé', metadata: { country: 'CM' } },
        { value: 'Libreville', metadata: { country: 'GA' } },
        { value: 'Brazzaville', metadata: { country: 'CG' } },
        { value: 'Conakry', metadata: { country: 'GN' } },
        { value: 'Casablanca', metadata: { country: 'MA' } },
        { value: 'Paris', metadata: { country: 'FR' } },
        { value: 'Montréal', metadata: { country: 'CA' } },
        { value: 'Dubaï', metadata: { country: 'AE' } },
        { value: 'Lagos', metadata: { country: 'NG' } },
        { value: 'Accra', metadata: { country: 'GH' } },
      ],
      // Entreprises connues en Afrique et internationales
      company: [
        // Télécom
        { value: 'Orange', metadata: { sector: 'Télécom' } },
        { value: 'MTN', metadata: { sector: 'Télécom' } },
        { value: 'Moov Africa', metadata: { sector: 'Télécom' } },
        { value: 'Airtel', metadata: { sector: 'Télécom' } },
        // Finance / Banque
        { value: 'Wave', metadata: { sector: 'Finance / Banque' } },
        { value: 'Flutterwave', metadata: { sector: 'Finance / Banque' } },
        { value: 'Société Générale', metadata: { sector: 'Finance / Banque' } },
        { value: 'Ecobank', metadata: { sector: 'Finance / Banque' } },
        { value: 'BICICI', metadata: { sector: 'Finance / Banque' } },
        { value: 'BIAO', metadata: { sector: 'Finance / Banque' } },
        { value: 'Coris Bank', metadata: { sector: 'Finance / Banque' } },
        { value: 'UBA', metadata: { sector: 'Finance / Banque' } },
        { value: 'BOA', metadata: { sector: 'Finance / Banque' } },
        { value: 'Orange Money', metadata: { sector: 'Finance / Banque' } },
        { value: 'MTN Mobile Money', metadata: { sector: 'Finance / Banque' } },
        // E-commerce
        { value: 'Jumia', metadata: { sector: 'E-commerce' } },
        { value: 'Glovo', metadata: { sector: 'E-commerce' } },
        { value: 'Yango', metadata: { sector: 'E-commerce' } },
        { value: 'Bolt', metadata: { sector: 'E-commerce' } },
        // Tech / Startups
        { value: 'Andela', metadata: { sector: 'Tech / Startups' } },
        { value: 'Microsoft', metadata: { sector: 'Tech / Startups' } },
        { value: 'Google', metadata: { sector: 'Tech / Startups' } },
        { value: 'Amazon', metadata: { sector: 'Tech / Startups' } },
        { value: 'Meta', metadata: { sector: 'Tech / Startups' } },
        { value: 'IBM', metadata: { sector: 'Tech / Startups' } },
        { value: 'Oracle', metadata: { sector: 'Tech / Startups' } },
        { value: 'SAP', metadata: { sector: 'Tech / Startups' } },
        { value: 'Huawei', metadata: { sector: 'Tech / Startups' } },
        // Conseil / Audit
        { value: 'Capgemini', metadata: { sector: 'Conseil / Audit' } },
        { value: 'Accenture', metadata: { sector: 'Conseil / Audit' } },
        { value: 'Deloitte', metadata: { sector: 'Conseil / Audit' } },
        { value: 'PWC', metadata: { sector: 'Conseil / Audit' } },
        { value: 'KPMG', metadata: { sector: 'Conseil / Audit' } },
        { value: 'EY', metadata: { sector: 'Conseil / Audit' } },
        { value: 'McKinsey', metadata: { sector: 'Conseil / Audit' } },
        { value: 'BCG', metadata: { sector: 'Conseil / Audit' } },
        // Assurance
        { value: 'NSIA', metadata: { sector: 'Assurance' } },
        { value: 'Allianz', metadata: { sector: 'Assurance' } },
        { value: 'AXA', metadata: { sector: 'Assurance' } },
        { value: 'Sanlam', metadata: { sector: 'Assurance' } },
        // Éducation
        { value: 'Epitech', metadata: { sector: 'Éducation' } },
        { value: 'Holberton School', metadata: { sector: 'Éducation' } },
        // Énergie
        { value: 'CIE', metadata: { sector: 'Énergie' } },
        { value: 'SODECI', metadata: { sector: 'Énergie' } },
        { value: 'Total Energies', metadata: { sector: 'Énergie' } },
        // Agroalimentaire
        { value: 'Nestlé', metadata: { sector: 'Agroalimentaire' } },
        { value: 'SIFCA', metadata: { sector: 'Agroalimentaire' } },
        { value: 'Cemoi', metadata: { sector: 'Agroalimentaire' } },
        // Indépendant
        { value: 'Freelance / Indépendant', metadata: { sector: 'Tech / Startups' } },
        { value: 'Startup personnelle', metadata: { sector: 'Tech / Startups' } },
      ],
    };

    const results = { created: 0, updated: 0, errors: [] };

    for (const [type, entries] of Object.entries(seedData)) {
      for (const entry of entries) {
        try {
          const value = typeof entry === 'string' ? entry : entry.value;
          const metadata = typeof entry === 'string' ? {} : (entry.metadata || {});

          const result = await CareerData.getOrCreate(type, value, metadata, req.user?.id);
          if (result.usageCount === 1) {
            results.created++;
          } else {
            results.updated++;
          }
        } catch (err) {
          results.errors.push({ type, entry, error: err.message });
        }
      }
    }

    res.json({
      message: `Seed completed: ${results.created} created, ${results.updated} already existed`,
      ...results,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== STATS ==========

// GET stats by type
router.get('/stats', requireRole('admin', 'director', 'career'), async (req, res) => {
  try {
    const stats = await CareerData.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalUsage: { $sum: '$usageCount' },
        },
      },
    ]);

    const result = {};
    stats.forEach(s => {
      result[s._id] = { count: s.count, totalUsage: s.totalUsage };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
