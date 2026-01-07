import express from 'express';
import Payment from '../models/Payment.js';

const router = express.Router();

// GET all payments
router.get('/', async (req, res) => {
  try {
    const { studentId, status, type, startDate, endDate } = req.query;

    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter).sort({ date: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create payment
router.post('/', async (req, res) => {
  try {
    // Generate reference if not provided
    if (!req.body.reference) {
      req.body.reference = `PAY-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
    }

    const payment = new Payment(req.body);
    await payment.save();
    res.status(201).json(payment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update payment
router.put('/:id', async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST validate payment
router.post('/:id/validate', async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      {
        status: 'validated',
        validatedBy: req.body.validatedBy,
        validatedAt: new Date(),
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST reject payment
router.post('/:id/reject', async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      {
        status: 'rejected',
        notes: req.body.notes,
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET payment stats for a student
router.get('/stats/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    const result = await Payment.aggregate([
      { $match: { studentId } },
      {
        $group: {
          _id: '$status',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const validated = result.find(r => r._id === 'validated')?.total || 0;
    const pending = result.find(r => r._id === 'pending')?.total || 0;

    res.json({
      validated,
      pending,
      total: validated + pending,
      count: result.reduce((sum, r) => sum + r.count, 0),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
