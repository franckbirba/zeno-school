import express from 'express';
import Contact from '../models/Contact.js';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';

const router = express.Router();

// GET available contact fields for DocuSeal integration
router.get('/fields', async (req, res) => {
  try {
    const fields = [
      // Informations de base
      { name: 'firstName', label: 'Prénom', type: 'string', category: 'base' },
      { name: 'lastName', label: 'Nom', type: 'string', category: 'base' },
      { name: 'email', label: 'Email', type: 'email', category: 'base' },
      { name: 'phone', label: 'Téléphone', type: 'phone', category: 'base' },
      { name: 'alternatePhone', label: 'Téléphone alternatif', type: 'phone', category: 'base' },
      { name: 'whatsapp', label: 'WhatsApp', type: 'phone', category: 'base' },

      // Informations personnelles
      { name: 'gender', label: 'Genre', type: 'string', category: 'personal' },
      { name: 'birthDate', label: 'Date de naissance', type: 'date', category: 'personal' },
      { name: 'birthPlace', label: 'Lieu de naissance', type: 'string', category: 'personal' },
      { name: 'nationality', label: 'Nationalité', type: 'string', category: 'personal' },
      { name: 'studentNumber', label: 'Numéro étudiant', type: 'string', category: 'personal' },
      { name: 'maritalStatus', label: 'Situation matrimoniale', type: 'string', category: 'personal' },

      // Adresse
      { name: 'address.street', label: 'Rue', type: 'string', category: 'address' },
      { name: 'address.city', label: 'Ville', type: 'string', category: 'address' },
      { name: 'address.country', label: 'Pays', type: 'string', category: 'address' },
      { name: 'address.postalCode', label: 'Code postal', type: 'string', category: 'address' },

      // Informations professionnelles
      { name: 'company', label: 'Entreprise', type: 'string', category: 'professional' },
      { name: 'position', label: 'Poste', type: 'string', category: 'professional' },

      // Représentant légal
      { name: 'legalGuardian.firstName', label: 'Prénom du représentant légal', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.lastName', label: 'Nom du représentant légal', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.relationship', label: 'Lien de parenté', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.email', label: 'Email du représentant légal', type: 'email', category: 'guardian' },
      { name: 'legalGuardian.phone', label: 'Téléphone du représentant légal', type: 'phone', category: 'guardian' },
      { name: 'legalGuardian.whatsapp', label: 'WhatsApp du représentant légal', type: 'phone', category: 'guardian' },
      { name: 'legalGuardian.occupation', label: 'Profession du représentant légal', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.address.street', label: 'Rue du représentant légal', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.address.city', label: 'Ville du représentant légal', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.address.country', label: 'Pays du représentant légal', type: 'string', category: 'guardian' },
      { name: 'legalGuardian.address.postalCode', label: 'Code postal du représentant légal', type: 'string', category: 'guardian' },

      // Représentant financier
      { name: 'financialGuardian.firstName', label: 'Prénom du représentant financier', type: 'string', category: 'financial' },
      { name: 'financialGuardian.lastName', label: 'Nom du représentant financier', type: 'string', category: 'financial' },
      { name: 'financialGuardian.relationship', label: 'Lien de parenté (financier)', type: 'string', category: 'financial' },
      { name: 'financialGuardian.email', label: 'Email du représentant financier', type: 'email', category: 'financial' },
      { name: 'financialGuardian.phone', label: 'Téléphone du représentant financier', type: 'phone', category: 'financial' },
      { name: 'financialGuardian.whatsapp', label: 'WhatsApp du représentant financier', type: 'phone', category: 'financial' },
      { name: 'financialGuardian.occupation', label: 'Profession du représentant financier', type: 'string', category: 'financial' },
      { name: 'financialGuardian.address.street', label: 'Rue du représentant financier', type: 'string', category: 'financial' },
      { name: 'financialGuardian.address.city', label: 'Ville du représentant financier', type: 'string', category: 'financial' },
      { name: 'financialGuardian.address.country', label: 'Pays du représentant financier', type: 'string', category: 'financial' },
      { name: 'financialGuardian.address.postalCode', label: 'Code postal du représentant financier', type: 'string', category: 'financial' },

      // Métadonnées
      { name: 'type', label: 'Type de contact', type: 'string', category: 'metadata' },
      { name: 'status', label: 'Statut', type: 'string', category: 'metadata' },
      { name: 'preferredChannel', label: 'Canal de communication préféré', type: 'string', category: 'metadata' },
      { name: 'language', label: 'Langue', type: 'string', category: 'metadata' },
    ];

    res.json({
      fields,
      categories: {
        base: 'Informations de base',
        personal: 'Informations personnelles',
        address: 'Adresse',
        professional: 'Informations professionnelles',
        guardian: 'Représentant légal',
        financial: 'Représentant financier',
        metadata: 'Métadonnées',
      },
    });
  } catch (error) {
    console.error('Error fetching contact fields:', error);
    res.status(500).json({ message: 'Error fetching contact fields', error: error.message });
  }
});

// POST bulk import contacts (before GET / to avoid conflict)
router.post('/bulk-import', async (req, res) => {
  try {
    const { contacts } = req.body;

    if (!Array.isArray(contacts)) {
      return res.status(400).json({ message: 'Contacts must be an array' });
    }

    const results = await Contact.insertMany(contacts, { ordered: false });

    res.status(201).json({
      message: `Successfully imported ${results.length} contacts`,
      count: results.length,
      contacts: results,
    });
  } catch (error) {
    console.error('Error bulk importing contacts:', error);
    res.status(400).json({
      message: 'Error bulk importing contacts',
      error: error.message,
      inserted: error.insertedDocs?.length || 0,
    });
  }
});

// GET unified contacts from all sources (students + candidates + contacts)
router.get('/unified', async (req, res) => {
  try {
    const { type, status, search } = req.query;

    // Fetch all contacts from Contact collection
    const contacts = await Contact.find().lean();

    // Fetch all students and transform to contact format
    const students = await Student.find().lean();
    const studentContacts = students.map(student => ({
      _id: `student_${student._id}`,
      sourceId: student._id,
      source: 'students',
      type: 'student',
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      status: student.status,
      studentNumber: student.matricule,
      company: student.company || '',
      position: student.position || '',
      address: student.address || {},
      birthDate: student.birthDate,
      birthPlace: student.birthPlace,
      nationality: student.nationality,
      gender: student.gender,
      legalGuardian: student.legalGuardian || {},
      financialGuardian: student.financialGuardian || {},
      linkedTo: {
        studentId: student._id,
      },
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
    }));

    // Fetch all candidates and transform to contact format
    const candidates = await Candidate.find().lean();
    const candidateContacts = candidates.map(candidate => ({
      _id: `candidate_${candidate._id}`,
      sourceId: candidate._id,
      source: 'candidates',
      type: 'candidate',
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email,
      phone: candidate.phone,
      status: candidate.stage,
      address: candidate.address || {},
      birthDate: candidate.birthDate,
      birthPlace: candidate.birthPlace,
      nationality: candidate.nationality,
      gender: candidate.gender,
      legalGuardian: candidate.legalGuardian || {},
      financialGuardian: candidate.financialGuardian || {},
      linkedTo: {
        candidateId: candidate._id,
      },
      createdAt: candidate.createdAt,
      updatedAt: candidate.updatedAt,
    }));

    // Merge all contacts
    let allContacts = [
      ...contacts.map(c => ({ ...c, source: 'contacts', sourceId: c._id })),
      ...studentContacts,
      ...candidateContacts,
    ];

    // Apply filters
    if (type) {
      allContacts = allContacts.filter(c => c.type === type);
    }
    if (status) {
      allContacts = allContacts.filter(c => c.status === status);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      allContacts = allContacts.filter(c =>
        c.firstName?.toLowerCase().includes(searchLower) ||
        c.lastName?.toLowerCase().includes(searchLower) ||
        c.email?.toLowerCase().includes(searchLower)
      );
    }

    // Sort by creation date (newest first)
    allContacts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      total: allContacts.length,
      sources: {
        contacts: contacts.length,
        students: studentContacts.length,
        candidates: candidateContacts.length,
      },
      data: allContacts,
    });
  } catch (error) {
    console.error('Error fetching unified contacts:', error);
    res.status(500).json({ message: 'Error fetching unified contacts', error: error.message });
  }
});

// GET all contacts
router.get('/', async (req, res) => {
  try {
    const { type, status, search } = req.query;

    let query = {};

    if (type) query.type = type;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const contacts = await Contact.find(query)
      .populate('linkedTo.studentId')
      .populate('linkedTo.candidateId')
      .populate('linkedTo.parentOf')
      .sort({ createdAt: -1 });

    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ message: 'Error fetching contacts', error: error.message });
  }
});

// GET single contact by ID
router.get('/:id', async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id)
      .populate('linkedTo.studentId')
      .populate('linkedTo.candidateId')
      .populate('linkedTo.parentOf');

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.json(contact);
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({ message: 'Error fetching contact', error: error.message });
  }
});

// POST create new contact
router.post('/', async (req, res) => {
  try {
    const contact = new Contact(req.body);
    await contact.save();
    res.status(201).json(contact);
  } catch (error) {
    console.error('Error creating contact:', error);
    res.status(400).json({ message: 'Error creating contact', error: error.message });
  }
});

// PUT update contact
router.put('/:id', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.json(contact);
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(400).json({ message: 'Error updating contact', error: error.message });
  }
});

// DELETE contact
router.delete('/:id', async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ message: 'Error deleting contact', error: error.message });
  }
});

// POST add note to contact
router.post('/:id/notes', async (req, res) => {
  try {
    const { content, author } = req.body;

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    contact.notes.push({ content, author, createdAt: new Date() });
    await contact.save();

    res.json(contact);
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(400).json({ message: 'Error adding note', error: error.message });
  }
});

// POST add communication to contact
router.post('/:id/communications', async (req, res) => {
  try {
    const communication = req.body;

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    contact.communications.push({ ...communication, date: new Date() });
    contact.lastContactDate = new Date();
    await contact.save();

    res.json(contact);
  } catch (error) {
    console.error('Error adding communication:', error);
    res.status(400).json({ message: 'Error adding communication', error: error.message });
  }
});

// POST add document to contact
router.post('/:id/documents', async (req, res) => {
  try {
    const document = req.body;

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    contact.documents.push({ ...document, uploadedAt: new Date() });
    await contact.save();

    res.json(contact);
  } catch (error) {
    console.error('Error adding document:', error);
    res.status(400).json({ message: 'Error adding document', error: error.message });
  }
});

// PUT update administrative document status
router.put('/:id/admin-documents/:docType', async (req, res) => {
  try {
    const { docType } = req.params;
    const updates = req.body;

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    if (contact.administrativeDocuments && contact.administrativeDocuments[docType]) {
      contact.administrativeDocuments[docType] = {
        ...contact.administrativeDocuments[docType],
        ...updates,
      };
      await contact.save();
    }

    res.json(contact);
  } catch (error) {
    console.error('Error updating admin document:', error);
    res.status(400).json({ message: 'Error updating admin document', error: error.message });
  }
});

export default router;
