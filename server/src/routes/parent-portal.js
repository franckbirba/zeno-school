import express from 'express';
import Parent from '../models/Parent.js';
import Student from '../models/Student.js';
import MeetingRequest from '../models/MeetingRequest.js';
import MeetingSlot from '../models/MeetingSlot.js';
import BookingInvitation from '../models/BookingInvitation.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Middleware: Parent can only access their own children
const authorizeParentAccess = async (req, res, next) => {
  try {
    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(403).json({ error: 'Not a parent' });
    }

    const childId = req.params.childId;
    const hasAccess = parent.students.some(studentId =>
      studentId.toString() === childId
    );

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied to this child' });
    }

    req.parent = parent;
    next();
  } catch (error) {
    console.error('Authorization error:', error);
    res.status(500).json({ error: 'Authorization failed' });
  }
};

// GET /api/parent-portal/children - List parent's children
router.get('/children', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const parent = await Parent.findOne({ email: req.user.email })
      .populate({
        path: 'students',
        populate: {
          path: 'promotionId',
          select: 'name year'
        }
      });

    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    // Format response with enriched student data
    const children = parent.students.map(student => ({
      _id: student._id,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      matricule: student.matricule,
      status: student.status,
      promoName: student.promotionId?.name,
      gpa: student.gpa,
      credits: student.credits,
      attendanceRate: student.attendanceRate,
      tuitionStatus: student.tuitionStatus,
      tuitionTotal: student.tuitionTotal,
      tuitionPaid: student.tuitionPaid,
    }));

    res.json(children);
  } catch (error) {
    console.error('Error fetching children:', error);
    res.status(500).json({ error: 'Failed to fetch children' });
  }
});

// GET /api/parent-portal/children/:childId/grades - Child grades
router.get('/children/:childId/grades', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  try {
    const { childId } = req.params;
    const { period, year } = req.query;

    // Import Grade model dynamically to avoid circular dependencies
    const Grade = (await import('../models/Grade.js')).default;

    // Build query
    const query = { studentId: childId };
    if (period) query.period = period;
    if (year) query.academicYear = year;

    // Fetch grades with module and teacher information
    const grades = await Grade.find(query)
      .populate('moduleId', 'name code type credits')
      .populate('teacherId', 'firstName lastName')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const validGrades = grades.filter(g => g.finalGrade !== null && g.finalGrade !== undefined);
    const gpa = validGrades.length > 0
      ? validGrades.reduce((sum, g) => sum + g.finalGrade, 0) / validGrades.length
      : 0;

    const passedCount = validGrades.filter(g => g.status === 'passed').length;
    const inProgressCount = grades.filter(g => g.status === 'in_progress').length;
    const totalCredits = validGrades
      .filter(g => g.status === 'passed')
      .reduce((sum, g) => sum + (g.moduleId?.credits || 0), 0);

    res.json({
      grades: grades.map(g => ({
        _id: g._id,
        moduleName: g.moduleId?.name,
        moduleCode: g.moduleId?.code,
        moduleType: g.moduleId?.type,
        credits: g.moduleId?.credits,
        teacherName: g.teacherId ? `${g.teacherId.firstName} ${g.teacherId.lastName}` : null,
        teacherId: g.teacherId?._id,
        finalGrade: g.finalGrade,
        status: g.status,
        createdAt: g.createdAt,
        updatedAt: g.updatedAt,
      })),
      stats: {
        gpa: parseFloat(gpa.toFixed(2)),
        average: parseFloat(gpa.toFixed(2)),
        passedCount,
        inProgressCount,
        totalCredits,
      }
    });
  } catch (error) {
    console.error('Error fetching grades:', error);
    res.status(500).json({ error: 'Failed to fetch grades' });
  }
});

// GET /api/parent-portal/children/:childId/attendance - Child attendance
router.get('/children/:childId/attendance', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  try {
    const { childId } = req.params;
    const { startDate, endDate } = req.query;

    // Import Attendance model dynamically
    const Attendance = (await import('../models/Attendance.js')).default;

    // Build query
    const query = { studentId: childId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    // Fetch attendance records
    const records = await Attendance.find(query)
      .sort({ date: -1 })
      .limit(100); // Limit to last 100 records

    // Calculate statistics
    const totalRecords = records.length;
    const presentCount = records.filter(r => r.status === 'present').length;
    const absentCount = records.filter(r => r.status === 'absent').length;
    const lateCount = records.filter(r => r.status === 'late').length;
    const excusedCount = records.filter(r => r.status === 'excused').length;

    const attendanceRate = totalRecords > 0
      ? ((presentCount + lateCount) / totalRecords * 100).toFixed(1)
      : 0;

    // Per diem calculation (if applicable)
    const perdiem = records
      .filter(r => r.perdiem)
      .reduce((sum, r) => sum + (r.perdiem || 0), 0);

    res.json({
      records: records.map(r => ({
        _id: r._id,
        date: r.date,
        status: r.status,
        checkInTime: r.checkInTime,
        checkOutTime: r.checkOutTime,
        perdiem: r.perdiem,
        notes: r.notes,
      })),
      stats: {
        attendanceRate: parseFloat(attendanceRate),
        totalRecords,
        presentCount,
        absentCount,
        lateCount,
        excusedCount,
        totalPerdiem: perdiem,
      }
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
});

// GET /api/parent-portal/children/:childId/documents - Child documents
router.get('/children/:childId/documents', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  try {
    const { childId } = req.params;
    const { category } = req.query;

    // Import DocumentMetadata model dynamically
    const DocumentMetadata = (await import('../models/DocumentMetadata.js')).default;

    // Build query - filter by student and parent-accessible documents
    const query = {
      'entityRef.entityType': 'Student',
      'entityRef.entityId': childId,
      parentAccessible: true, // Only documents marked as accessible to parents
    };

    if (category) {
      query.documentType = category;
    }

    // Fetch documents
    const documents = await DocumentMetadata.find(query)
      .sort({ createdAt: -1 });

    res.json({
      documents: documents.map(d => ({
        _id: d._id,
        name: d.originalFilename,
        category: d.documentType,
        type: d.mimeType,
        url: d.minioKey,
        status: d.status,
        signatureStatus: d.signatureStatus,
        createdAt: d.createdAt,
        size: d.fileSize,
      })),
      categories: ['transcript', 'diploma', 'certificate', 'report'],
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// GET /api/parent-portal/children/:childId/payments - Payment schedule
router.get('/children/:childId/payments', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  try {
    const { childId } = req.params;

    // Import Payment model dynamically
    const Payment = (await import('../models/Payment.js')).default;

    // Fetch payment records
    const payments = await Payment.find({ studentId: childId })
      .sort({ dueDate: 1 });

    // Calculate totals
    const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const paidAmount = payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const pendingAmount = payments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const overdueAmount = payments
      .filter(p => p.status === 'overdue')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    // Find next payment due
    const nextPayment = payments.find(p =>
      p.status === 'pending' && new Date(p.dueDate) >= new Date()
    );

    res.json({
      payments: payments.map(p => ({
        _id: p._id,
        amount: p.amount,
        dueDate: p.dueDate,
        paidDate: p.paidDate,
        status: p.status,
        description: p.description,
        installmentNumber: p.installmentNumber,
        receiptUrl: p.receiptUrl,
      })),
      stats: {
        totalAmount,
        paidAmount,
        pendingAmount,
        overdueAmount,
        remainingAmount: totalAmount - paidAmount,
        paymentProgress: totalAmount > 0 ? (paidAmount / totalAmount * 100).toFixed(1) : 0,
      },
      nextPayment: nextPayment ? {
        _id: nextPayment._id,
        amount: nextPayment.amount,
        dueDate: nextPayment.dueDate,
        description: nextPayment.description,
      } : null,
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// GET /api/parent-portal/children/:childId/schedule - Child schedule/timetable
router.get('/children/:childId/schedule', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  try {
    const { childId } = req.params;
    const { startDate, endDate } = req.query;

    // Get student to find their promotion
    const student = await Student.findById(childId).select('promotionId');
    if (!student || !student.promotionId) {
      return res.json({
        events: [],
        message: 'No promotion assigned to this student'
      });
    }

    // Import Planning model dynamically
    const Planning = (await import('../models/Planning.js')).default;

    // Build date range (default to current week)
    const start = startDate ? new Date(startDate) : (() => {
      const today = new Date();
      const dayOfWeek = today.getDay();
      const monday = new Date(today);
      monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      monday.setHours(0, 0, 0, 0);
      return monday;
    })();

    const end = endDate ? new Date(endDate) : (() => {
      const sunday = new Date(start);
      sunday.setDate(start.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);
      return sunday;
    })();

    // Fetch planning events for this student's promotion
    const events = await Planning.find({
      promotionId: student.promotionId,
      date: { $gte: start, $lte: end },
    })
      .sort({ date: 1, startTime: 1 })
      .populate('moduleId', 'name code type')
      .populate('roomId', 'name building')
      .populate('pedagogoIds', 'firstName lastName');

    res.json({
      events: events.map(e => ({
        _id: e._id,
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        type: e.type,
        moduleName: e.moduleId?.name,
        moduleCode: e.moduleId?.code,
        moduleType: e.moduleId?.type,
        roomName: e.roomId?.name,
        roomBuilding: e.roomId?.building,
        teachers: e.pedagogoIds?.map(p => `${p.firstName} ${p.lastName}`),
        title: e.title,
        description: e.description,
      })),
      period: { startDate: start, endDate: end }
    });
  } catch (error) {
    console.error('Error fetching schedule:', error);
    res.status(500).json({ error: 'Failed to fetch schedule' });
  }
});

// GET /api/parent-portal/meetings - List meetings for the parent (booked MeetingSlots)
router.get('/meetings', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    // Find MeetingSlots where the parent is the participant
    const meetings = await MeetingSlot.find({
      'participant.contactType': 'parent',
      $or: [
        { 'participant.contactId': parent._id },
        { 'participant.email': parent.email },
      ],
      deletedAt: null,
    })
      .sort({ date: -1 })
      .lean();

    // Enrich with computed fields the frontend expects
    const enriched = meetings.map(m => ({
      ...m,
      // Combine date + time strings into full ISO datetimes for the frontend
      startTime: m.date && m.startTime
        ? new Date(`${new Date(m.date).toISOString().split('T')[0]}T${m.startTime}:00`).toISOString()
        : m.date,
      endTime: m.date && m.endTime
        ? new Date(`${new Date(m.date).toISOString().split('T')[0]}T${m.endTime}:00`).toISOString()
        : m.date,
      hostName: m.host?.name || null,
      studentName: m.participant?.name || null,
    }));

    res.json(enriched);
  } catch (error) {
    console.error('[ParentPortal] Get meetings error:', error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// GET /api/parent-portal/meeting-invitations - Pending booking invitations for the parent
router.get('/meeting-invitations', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    // Find invitations for this parent by contactId or email, that are still actionable
    const invitations = await BookingInvitation.find({
      $or: [
        { 'contact.contactId': parent._id, 'contact.contactType': 'parent' },
        { 'contact.email': parent.email, 'contact.contactType': 'parent' },
      ],
      status: { $in: ['pending', 'opened'] },
    })
      .sort({ sentAt: -1 })
      .lean();

    // Enrich each invitation with available slot count and student name
    const enriched = await Promise.all(
      invitations.map(async (inv) => {
        const availableCount = await MeetingSlot.countDocuments({
          _id: { $in: inv.slotIds || [] },
          status: 'available',
          deletedAt: null,
        });

        // Try to resolve student name from the associated slots
        let studentName = null;
        if (inv.slotIds && inv.slotIds.length > 0) {
          const sampleSlot = await MeetingSlot.findById(inv.slotIds[0])
            .select('participant.name')
            .lean();
          if (sampleSlot?.participant?.name) {
            studentName = sampleSlot.participant.name;
          }
        }

        return {
          _id: inv._id,
          meetingType: inv.meetingType || 'general',
          bookingToken: inv.token,
          message: inv.message,
          availableSlots: availableCount,
          studentName,
          sentAt: inv.sentAt,
          status: inv.status,
        };
      })
    );

    // Only return invitations that still have available slots
    const filtered = enriched.filter(inv => inv.availableSlots > 0);

    res.json(filtered);
  } catch (error) {
    console.error('[ParentPortal] Get meeting invitations error:', error);
    res.status(500).json({ error: 'Failed to fetch meeting invitations' });
  }
});

// POST /api/parent-portal/meeting-requests - Create meeting request
router.post('/meeting-requests', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const { studentId, requestedStaffId, reason, message, proposedSlots } = req.body;

    // Validate input
    if (!studentId || !reason || !proposedSlots || proposedSlots.length !== 3) {
      return res.status(400).json({
        error: 'Missing required fields or invalid number of proposed slots (must be 3)'
      });
    }

    // Find parent
    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    // Verify parent has access to this student
    const hasAccess = parent.students.some(sid => sid.toString() === studentId);
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied to this student' });
    }

    // Create meeting request
    const meetingRequest = new MeetingRequest({
      parentId: parent._id,
      studentId,
      requestedStaffId: requestedStaffId || undefined,
      reason,
      message,
      proposedSlots: proposedSlots.map(slot => new Date(slot)),
      status: 'pending',
    });

    await meetingRequest.save();

    res.status(201).json({
      success: true,
      meetingRequest: {
        _id: meetingRequest._id,
        status: meetingRequest.status,
        reason: meetingRequest.reason,
        proposedSlots: meetingRequest.proposedSlots,
        createdAt: meetingRequest.createdAt,
      }
    });
  } catch (error) {
    console.error('Error creating meeting request:', error);
    res.status(500).json({ error: 'Failed to create meeting request' });
  }
});

// GET /api/parent-portal/meeting-requests - List meeting requests
router.get('/meeting-requests', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    const meetingRequests = await MeetingRequest.find({ parentId: parent._id })
      .populate('studentId', 'firstName lastName')
      .populate('requestedStaffId', 'firstName lastName')
      .populate('assignedStaffId', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({
      requests: meetingRequests.map(mr => ({
        _id: mr._id,
        studentName: mr.studentId ? `${mr.studentId.firstName} ${mr.studentId.lastName}` : null,
        requestedStaffName: mr.requestedStaffId
          ? `${mr.requestedStaffId.firstName} ${mr.requestedStaffId.lastName}`
          : null,
        assignedStaffName: mr.assignedStaffId
          ? `${mr.assignedStaffId.firstName} ${mr.assignedStaffId.lastName}`
          : null,
        reason: mr.reason,
        message: mr.message,
        proposedSlots: mr.proposedSlots,
        status: mr.status,
        confirmedDate: mr.confirmedDate,
        location: mr.location,
        staffNotes: mr.staffNotes,
        createdAt: mr.createdAt,
        updatedAt: mr.updatedAt,
      }))
    });
  } catch (error) {
    console.error('Error fetching meeting requests:', error);
    res.status(500).json({ error: 'Failed to fetch meeting requests' });
  }
});

// PATCH /api/parent-portal/meeting-requests/:id - Update/cancel meeting request
router.patch('/meeting-requests/:id', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    // Find meeting request
    const meetingRequest = await MeetingRequest.findOne({
      _id: id,
      parentId: parent._id,
    });

    if (!meetingRequest) {
      return res.status(404).json({ error: 'Meeting request not found' });
    }

    // Only allow cancelling by parent
    if (status && status !== 'cancelled') {
      return res.status(400).json({ error: 'Parents can only cancel meeting requests' });
    }

    meetingRequest.status = 'cancelled';
    meetingRequest.updatedAt = new Date();
    await meetingRequest.save();

    res.json({
      success: true,
      meetingRequest: {
        _id: meetingRequest._id,
        status: meetingRequest.status,
        updatedAt: meetingRequest.updatedAt,
      }
    });
  } catch (error) {
    console.error('Error updating meeting request:', error);
    res.status(500).json({ error: 'Failed to update meeting request' });
  }
});

// PATCH /api/parent-portal/meetings/:id/cancel - Cancel a booked meeting
router.patch('/meetings/:id/cancel', authenticateToken, requireRole('parent'), async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellationReason } = req.body || {};

    const parent = await Parent.findOne({ email: req.user.email });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }

    // Find the meeting slot
    const slot = await MeetingSlot.findOne({
      _id: id,
      deletedAt: null,
    });

    if (!slot) {
      return res.status(404).json({ error: 'Meeting not found' });
    }

    // Verify this parent has access to cancel this meeting
    const isParentMeeting =
      slot.participant?.contactType === 'parent' &&
      (slot.participant?.contactId?.toString() === parent._id.toString() ||
       slot.participant?.email === parent.email);

    if (!isParentMeeting) {
      return res.status(403).json({ error: 'Access denied to this meeting' });
    }

    // Only allow cancelling booked or confirmed meetings
    if (!['booked', 'confirmed'].includes(slot.status)) {
      return res.status(400).json({ error: 'This meeting cannot be cancelled' });
    }

    // Update meeting status to cancelled
    slot.status = 'cancelled';
    slot.cancellationReason = cancellationReason || 'Cancelled by parent';
    await slot.save();

    res.json({
      success: true,
      message: 'Meeting cancelled successfully',
      meeting: {
        _id: slot._id,
        status: slot.status,
        cancellationReason: slot.cancellationReason,
      }
    });
  } catch (error) {
    console.error('[ParentPortal] Cancel meeting error:', error);
    res.status(500).json({ error: 'Failed to cancel meeting' });
  }
});

export default router;
