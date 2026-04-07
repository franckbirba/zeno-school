import express from 'express';
import Payment from '../models/Payment.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { triggerAutomations } from '../services/automationExecutor.js';

const router = express.Router();

// All payment routes require authentication
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('finance-payments'));

// GET all payments (DAF/admin only for all, students/parents for their own)
router.get('/', async (req, res) => {
  try {
    const { studentId, status, type, startDate, endDate } = req.query;

    const filter = {};

    // Students/parents can only see their own payments
    if (req.user.role === 'student' || req.user.role === 'parent') {
      filter.studentId = req.user.id;
    } else if (!['admin', 'director', 'daf'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    } else {
      // Staff can filter by studentId
      if (studentId) filter.studentId = studentId;
    }

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const pag = getPagination(req.query);

    const [payments, total] = await Promise.all([
      Payment.find(filter).sort({ date: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Payment.countDocuments(filter),
    ]);
    res.json(paginatedResponse(payments, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create payment (DAF/admin only)
router.post('/', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        amount: { type: "number" },
        currency: { type: "string" },
        type: { type: "string", enum: ["tuition", "registration", "exam", "certificate", "other"] },
        method: { type: "string", enum: ["cash", "bank_transfer", "mobile_money", "check", "card", "other"] },
        status: { type: "string", enum: ["pending", "validated", "rejected", "cancelled"] },
        date: { type: "string", format: "date" },
        dueDate: { type: "string", format: "date" },
        reference: { type: "string" },
        description: { type: "string" },
        proofDocument: { type: "string" },
        notes: { type: "string" }
      },
      required: ["studentId", "amount", "method"]
    }}}
  } */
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

// PUT update payment (DAF/admin only)
router.put('/:id', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        amount: { type: "number" },
        currency: { type: "string" },
        type: { type: "string", enum: ["tuition", "registration", "exam", "certificate", "other"] },
        method: { type: "string", enum: ["cash", "bank_transfer", "mobile_money", "check", "card", "other"] },
        status: { type: "string", enum: ["pending", "validated", "rejected", "cancelled"] },
        date: { type: "string", format: "date" },
        dueDate: { type: "string", format: "date" },
        reference: { type: "string" },
        description: { type: "string" },
        proofDocument: { type: "string" },
        notes: { type: "string" }
      }
    }}}
  } */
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

// POST validate payment (DAF/admin only)
router.post('/:id/validate', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        validatedBy: { type: "string" }
      }
    }}}
  } */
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

    // Trigger automations for payment validation
    triggerAutomations('payment_received', { paymentType: payment.type, amount: payment.amount }, payment, 'payment')
      .catch(err => console.error('[Payments] Automation trigger error:', err.message));

    res.json(payment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST reject payment (DAF/admin only)
router.post('/:id/reject', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        notes: { type: "string" }
      }
    }}}
  } */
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

// GET payment stats for a student (students can view their own, staff can view all)
router.get('/stats/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students/parents can only view their own stats
    if ((req.user.role === 'student' || req.user.role === 'parent') && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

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
