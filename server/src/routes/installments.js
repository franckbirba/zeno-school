import express from 'express';
import Installment from '../models/Installment.js';
import Payment from '../models/Payment.js';
import { authenticateToken, requireRole, requireRight, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

// All installment routes require authentication
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('finance-payments'));

/**
 * GET all installments
 * Filters: studentId, academicYear, status, startDate, endDate, overdue
 */
router.get('/', async (req, res) => {
  try {
    const { studentId, academicYear, status, startDate, endDate, overdue, promotionId } = req.query;

    const filter = {};

    // Students/parents can only see their own installments
    if (req.user.role === 'student' || req.user.role === 'parent') {
      filter.studentId = req.user.id;
    } else if (!['admin', 'director', 'daf', 'staff'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    } else {
      if (studentId) filter.studentId = studentId;
    }

    if (academicYear) filter.academicYear = academicYear;
    if (promotionId) filter.promotionId = promotionId;
    if (status) filter.status = status;

    if (startDate || endDate) {
      filter.dueDate = {};
      if (startDate) filter.dueDate.$gte = new Date(startDate);
      if (endDate) filter.dueDate.$lte = new Date(endDate);
    }

    // Filter overdue installments
    if (overdue === 'true') {
      filter.status = { $in: ['pending', 'late'] };
      filter.dueDate = { ...filter.dueDate, $lt: new Date() };
    }

    const pag = getPagination(req.query);

    const [installments, total] = await Promise.all([
      Installment.find(filter)
        .populate('studentId', 'firstName lastName matricule')
        .populate('promotionId', 'name')
        .sort({ dueDate: 1 })
        .skip(pag.skip)
        .limit(pag.limit)
        .lean(),
      Installment.countDocuments(filter),
    ]);

    res.json(paginatedResponse(installments, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET installments for a specific student
 */
router.get('/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { academicYear } = req.query;

    // Students/parents can only view their own
    if ((req.user.role === 'student' || req.user.role === 'parent') && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const filter = { studentId };
    if (academicYear) filter.academicYear = academicYear;

    const installments = await Installment.find(filter)
      .populate('promotionId', 'name')
      .populate('paymentId')
      .sort({ dueDate: 1 });

    // Also get summary
    const summary = await Installment.getStudentSummary(studentId);

    res.json({ installments, summary });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET overdue installments (for dashboard)
 */
router.get('/overdue', requireRole('admin', 'director', 'daf', 'staff'), async (req, res) => {
  try {
    const { promotionId, academicYear, limit } = req.query;

    const filter = {};
    if (promotionId) filter.promotionId = promotionId;
    if (academicYear) filter.academicYear = academicYear;

    let query = Installment.getOverdue(filter);
    if (limit) query = query.limit(parseInt(limit));

    const overdue = await query;
    res.json(overdue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET summary/statistics
 */
router.get('/summary', requireRole('admin', 'director', 'daf', 'staff'), async (req, res) => {
  try {
    const { academicYear, promotionId } = req.query;

    const match = {};
    if (academicYear) match.academicYear = academicYear;
    if (promotionId) match.promotionId = promotionId;

    const summary = await Installment.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalExpected: { $sum: '$amount' },
          totalPaid: { $sum: '$paidAmount' },
          totalInstallments: { $sum: 1 },
          paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
          partialCount: { $sum: { $cond: [{ $eq: ['$status', 'partial'] }, 1, 0] } },
          lateCount: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          cancelledCount: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        }
      }
    ]);

    // Also get projection (future installments)
    const now = new Date();
    const projection = await Installment.aggregate([
      { $match: { ...match, dueDate: { $gt: now }, status: { $in: ['pending'] } } },
      {
        $group: {
          _id: { $substr: ['$dueDate', 0, 7] }, // Group by YYYY-MM
          totalExpected: { $sum: '$amount' },
          count: { $sum: 1 },
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      summary: summary[0] || {
        totalExpected: 0,
        totalPaid: 0,
        totalInstallments: 0,
        paidCount: 0,
        partialCount: 0,
        lateCount: 0,
        pendingCount: 0,
        cancelledCount: 0,
      },
      projection,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST create single installment (DAF/admin only)
 */
router.post('/', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        academicYear: { type: "string" },
        installmentNumber: { type: "number" },
        amount: { type: "number" },
        currency: { type: "string" },
        dueDate: { type: "string", format: "date" },
        status: { type: "string", enum: ["pending", "paid", "partial", "late", "cancelled"] },
        notes: { type: "string" }
      },
      required: ["studentId", "academicYear", "installmentNumber", "amount", "dueDate"]
    }}}
  } */
  try {
    const installment = new Installment(req.body);
    await installment.save();
    res.status(201).json(installment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST bulk create installments (for import)
 */
router.post('/bulk', requireRole('admin', 'director', 'daf'), requireRight('import_export'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        installments: { type: "array", items: { type: "object", properties: {
          studentId: { type: "string" },
          promotionId: { type: "string" },
          academicYear: { type: "string" },
          installmentNumber: { type: "number" },
          amount: { type: "number" },
          dueDate: { type: "string", format: "date" }
        }}},
        importBatchId: { type: "string" }
      },
      required: ["installments"]
    }}}
  } */
  try {
    const { installments, importBatchId } = req.body;

    if (!Array.isArray(installments) || installments.length === 0) {
      return res.status(400).json({ error: 'installments array is required' });
    }

    // Add import metadata to each installment
    const batchId = importBatchId || `IMP-${Date.now()}`;
    const preparedInstallments = installments.map(inst => ({
      ...inst,
      importBatchId: batchId,
      importedAt: new Date(),
    }));

    // Use insertMany for performance
    const result = await Installment.insertMany(preparedInstallments, { ordered: false });

    res.status(201).json({
      success: true,
      imported: result.length,
      batchId,
    });
  } catch (error) {
    // Handle partial failures
    if (error.writeErrors) {
      res.status(207).json({
        success: false,
        imported: error.insertedDocs?.length || 0,
        failed: error.writeErrors.length,
        errors: error.writeErrors.map(e => e.errmsg),
      });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
});

/**
 * PUT update installment (DAF/admin only)
 */
router.put('/:id', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        amount: { type: "number" },
        dueDate: { type: "string", format: "date" },
        status: { type: "string", enum: ["pending", "paid", "partial", "late", "cancelled"] },
        paidAmount: { type: "number" },
        paidDate: { type: "string", format: "date" },
        notes: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const updates = req.body;

    // Track who made the modification
    updates.modifiedBy = req.user?.email || req.user?.id;
    updates.modifiedAt = new Date();

    const installment = await Installment.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!installment) {
      return res.status(404).json({ error: 'Installment not found' });
    }

    res.json(installment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST reschedule installment (move due date)
 */
router.post('/:id/reschedule', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        newDueDate: { type: "string", format: "date" },
        notes: { type: "string" }
      },
      required: ["newDueDate"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { newDueDate, notes } = req.body;

    if (!newDueDate) {
      return res.status(400).json({ error: 'newDueDate is required' });
    }

    const installment = await Installment.findById(id);
    if (!installment) {
      return res.status(404).json({ error: 'Installment not found' });
    }

    const modifiedBy = req.user?.email || req.user?.id;
    await installment.reschedule(new Date(newDueDate), modifiedBy, notes);

    res.json(installment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST mark installment as paid
 */
router.post('/:id/mark-paid', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        paymentId: { type: "string" },
        paidAmount: { type: "number" },
        paidDate: { type: "string", format: "date" },
        createPayment: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { paymentId, paidAmount, paidDate, createPayment } = req.body;

    const installment = await Installment.findById(id);
    if (!installment) {
      return res.status(404).json({ error: 'Installment not found' });
    }

    let linkedPaymentId = paymentId;

    // Optionally create a corresponding Payment record
    if (createPayment && !paymentId) {
      const payment = new Payment({
        studentId: installment.studentId,
        promotionId: installment.promotionId,
        amount: paidAmount || installment.amount,
        date: paidDate || new Date(),
        method: 'bank_transfer', // Default, can be overridden
        status: 'validated',
        type: 'tuition',
        reference: `INST-${installment._id}`,
        notes: `Paiement echeance #${installment.installmentNumber} - ${installment.academicYear}`,
        validatedBy: req.user?.email || req.user?.id,
        validatedAt: new Date(),
      });
      await payment.save();
      linkedPaymentId = payment._id;
    }

    await installment.markAsPaid(
      linkedPaymentId,
      paidAmount || installment.amount,
      paidDate ? new Date(paidDate) : new Date()
    );

    res.json(installment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST cancel installment
 */
router.post('/:id/cancel', requireRole('admin', 'director', 'daf'), async (req, res) => {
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
    const { id } = req.params;
    const { notes } = req.body;

    const installment = await Installment.findByIdAndUpdate(
      id,
      {
        status: 'cancelled',
        notes: notes || 'Annule',
        modifiedBy: req.user?.email || req.user?.id,
        modifiedAt: new Date(),
      },
      { new: true }
    );

    if (!installment) {
      return res.status(404).json({ error: 'Installment not found' });
    }

    res.json(installment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE installment (admin only)
 */
router.delete('/:id', requireRole('admin'), async (req, res) => {
  try {
    const installment = await Installment.findByIdAndDelete(req.params.id);

    if (!installment) {
      return res.status(404).json({ error: 'Installment not found' });
    }

    res.json({ success: true, deleted: installment._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST reconcile with balance
 * This endpoint reconciles installments with a student's balance
 */
router.post('/reconcile', requireRole('admin', 'director', 'daf'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        balance: { type: "number" },
        createPayments: { type: "boolean" }
      },
      required: ["studentId"]
    }}}
  } */
  try {
    const { studentId, balance, createPayments } = req.body;

    if (!studentId) {
      return res.status(400).json({ error: 'studentId is required' });
    }

    const now = new Date();

    // Get all past installments for this student
    const installments = await Installment.find({
      studentId,
      dueDate: { $lte: now },
      status: { $in: ['pending', 'late', 'partial'] }
    }).sort({ dueDate: 1 });

    if (installments.length === 0) {
      return res.json({ message: 'No installments to reconcile', updated: 0 });
    }

    // Calculate total due
    const totalDue = installments.reduce((sum, i) => sum + i.amount, 0);
    // Balance is typically negative when student owes money, 0 when up to date
    const totalPaid = totalDue + (balance || 0);

    const results = {
      updated: 0,
      paymentsCreated: 0,
      installments: [],
    };

    let remaining = Math.max(0, totalPaid);

    for (const inst of installments) {
      let newStatus = inst.status;
      let paidAmount = 0;

      if (remaining >= inst.amount) {
        newStatus = 'paid';
        paidAmount = inst.amount;
        remaining -= inst.amount;
      } else if (remaining > 0) {
        newStatus = 'partial';
        paidAmount = remaining;
        remaining = 0;
      } else {
        newStatus = 'late';
        paidAmount = 0;
      }

      // Only update if status changed
      if (newStatus !== inst.status || paidAmount !== inst.paidAmount) {
        inst.status = newStatus;
        inst.paidAmount = paidAmount;
        inst.paidDate = (newStatus === 'paid' || newStatus === 'partial') ? now : null;
        inst.modifiedBy = req.user?.email || 'system';
        inst.modifiedAt = now;

        // Create Payment if requested and installment is paid
        if (createPayments && (newStatus === 'paid' || newStatus === 'partial') && !inst.paymentId) {
          const payment = new Payment({
            studentId: inst.studentId,
            promotionId: inst.promotionId,
            amount: paidAmount,
            date: now,
            method: 'bank_transfer',
            status: 'validated',
            type: 'tuition',
            reference: `RECON-${inst._id}`,
            notes: `Reconciliation - Echeance #${inst.installmentNumber} ${inst.academicYear}`,
            validatedBy: req.user?.email || 'system',
            validatedAt: now,
          });
          await payment.save();
          inst.paymentId = payment._id;
          results.paymentsCreated++;
        }

        await inst.save();
        results.updated++;
        results.installments.push({
          id: inst._id,
          installmentNumber: inst.installmentNumber,
          status: newStatus,
          paidAmount,
        });
      }
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
