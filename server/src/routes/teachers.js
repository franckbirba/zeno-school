import express from 'express';
import Teacher from '../models/Teacher.js';

const router = express.Router();

// GET /api/teachers - List all teachers
router.get('/', async (req, res) => {
  try {
    const { contractType, availability, status, search } = req.query;
    const filter = {};

    if (contractType) filter.contractType = contractType;
    if (availability) filter.availability = availability;
    if (status) filter.status = status;

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { specialties: { $regex: search, $options: 'i' } },
      ];
    }

    const teachers = await Teacher.find(filter).sort({ lastName: 1, firstName: 1 });
    res.json(teachers);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/teachers/:id - Get single teacher
router.get('/:id', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }
    res.json(teacher);
  } catch (error) {
    console.error('Error fetching teacher:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teachers - Create teacher
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        contractType: { type: "string" },
        availability: { type: "string" },
        status: { type: "string" },
        specialties: { type: "array", items: { type: "string" } },
        interventions: { type: "array" },
        evaluations: { type: "array" },
        documents: { type: "array" }
      }
    }}}
  } */
  try {
    const existing = await Teacher.findOne({ email: req.body.email });
    if (existing) {
      return res.status(400).json({ error: 'Un enseignant avec cet email existe déjà' });
    }

    const teacher = new Teacher(req.body);
    teacher.recomputeHours();
    teacher.recomputeRating();
    await teacher.save();
    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error creating teacher:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/teachers/:id - Update teacher
router.put('/:id', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        contractType: { type: "string" },
        availability: { type: "string" },
        status: { type: "string" },
        specialties: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    if (req.body.email) {
      const existing = await Teacher.findOne({
        email: req.body.email,
        _id: { $ne: req.params.id },
      });
      if (existing) {
        return res.status(400).json({ error: 'Un enseignant avec cet email existe déjà' });
      }
    }

    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    console.error('Error updating teacher:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/teachers/:id - Delete teacher
router.delete('/:id', async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }
    res.json({ message: 'Teacher deleted successfully', id: req.params.id });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ INTERVENTIONS ============

// POST /api/teachers/:id/interventions - Add intervention
router.post('/:id/interventions', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        moduleName: { type: "string" },
        promotionName: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        hoursPlanned: { type: "number" },
        hoursCompleted: { type: "number" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    teacher.interventions.push(req.body);
    teacher.recomputeHours();
    await teacher.save();

    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error adding intervention:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/teachers/:id/interventions/:interventionId - Update intervention
router.put('/:id/interventions/:interventionId', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        moduleName: { type: "string" },
        promotionName: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        hoursPlanned: { type: "number" },
        hoursCompleted: { type: "number" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    const intervention = teacher.interventions.id(req.params.interventionId);
    if (!intervention) {
      return res.status(404).json({ error: 'Intervention not found' });
    }

    Object.assign(intervention, req.body);
    teacher.recomputeHours();
    await teacher.save();

    res.json(teacher);
  } catch (error) {
    console.error('Error updating intervention:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/teachers/:id/interventions/:interventionId - Delete intervention
router.delete('/:id/interventions/:interventionId', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    teacher.interventions.pull(req.params.interventionId);
    teacher.recomputeHours();
    await teacher.save();

    res.json(teacher);
  } catch (error) {
    console.error('Error deleting intervention:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ EVALUATIONS ============

// POST /api/teachers/:id/evaluations - Add evaluation
router.post('/:id/evaluations', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        date: { type: "string", format: "date-time" },
        rating: { type: "number" },
        comment: { type: "string" },
        evaluator: { type: "string" }
      }
    }}}
  } */
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    teacher.evaluations.push(req.body);
    teacher.recomputeRating();
    await teacher.save();

    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error adding evaluation:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/teachers/:id/evaluations/:evaluationId - Delete evaluation
router.delete('/:id/evaluations/:evaluationId', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    teacher.evaluations.pull(req.params.evaluationId);
    teacher.recomputeRating();
    await teacher.save();

    res.json(teacher);
  } catch (error) {
    console.error('Error deleting evaluation:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ DOCUMENTS ============

// POST /api/teachers/:id/documents - Add document
router.post('/:id/documents', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        type: { type: "string" },
        url: { type: "string" },
        uploadedAt: { type: "string", format: "date-time" }
      }
    }}}
  } */
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    teacher.documents.push(req.body);
    await teacher.save();

    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error adding document:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/teachers/:id/documents/:documentId - Delete document
router.delete('/:id/documents/:documentId', async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: 'Teacher not found' });
    }

    teacher.documents.pull(req.params.documentId);
    await teacher.save();

    res.json(teacher);
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
