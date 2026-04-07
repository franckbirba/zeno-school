import express from 'express';
import ChatThread from '../models/ChatThread.js';
import Message from '../models/Message.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET all threads for current user (with team-based filtering)
router.get('/threads', authenticateToken, async (req, res) => {
  try {
    const { category, status, studentId } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;
    const userTeams = req.user.teams || [];
    let userType = req.user.type || req.user.role;

    // Map user type to valid enum values
    const validTypes = ['candidate', 'student', 'parent', 'partner', 'staff', 'admin', 'system'];
    if (!validTypes.includes(userType)) {
      userType = 'staff';
    }

    let filter = {};

    // Candidates and parents only see threads they're in
    if (userType === 'candidate' || userType === 'parent') {
      filter['participants.id'] = userId;
    }
    // Directors and admins see everything
    else if (userRole === 'director' || userRole === 'admin') {
      if (category) filter.category = category;
      // No team filtering for directors/admins
    }
    // Team-based filtering for staff
    else {
      // Build team-based filter
      const teamFilters = [];

      // 1. Threads user is explicitly a participant in
      teamFilters.push({ 'participants.id': userId });

      // 2. Threads visible to user's teams
      if (userTeams.length > 0) {
        // For pedagogy team: only manually assigned threads
        if (userTeams.includes('pedagogy')) {
          teamFilters.push({
            visibleToTeams: 'pedagogy',
            'routingConfig.assignedMembers': userId
          });
        }

        // For other teams (career, campus, admission, finance): all team threads
        const otherTeams = userTeams.filter(t => t !== 'pedagogy');
        if (otherTeams.length > 0) {
          teamFilters.push({
            visibleToTeams: { $in: otherTeams }
          });
        }
      }

      // Combine filters with OR
      if (teamFilters.length > 0) {
        filter.$or = teamFilters;
      }

      // Apply category filter if specified
      if (category) filter.category = category;
    }

    // Filter by studentId if specified (for viewing student chat history)
    if (studentId) filter.studentId = studentId;

    if (status) filter.status = status;

    const threads = await ChatThread.find(filter)
      .sort({ lastMessageAt: -1, createdAt: -1 })
      .limit(50);

    res.json(threads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create or get existing thread (with smart team routing)
router.post('/threads', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        participants: { type: "array", items: { type: "object" } },
        subject: { type: "string" },
        category: { type: "string" },
        studentId: { type: "string" },
        promotionId: { type: "string" },
        cursusId: { type: "string" }
      }
    }}}
  } */
  try {
    const { participants, subject, category, studentId, promotionId, cursusId } = req.body;
    const userId = req.user.id;
    let userType = req.user.type || req.user.role;

    // Map user type to valid enum values
    const validTypes = ['candidate', 'student', 'parent', 'partner', 'staff', 'admin', 'system'];
    if (!validTypes.includes(userType)) {
      userType = 'staff';
    }

    // Ensure current user is in participants
    const participantsList = participants || [];
    if (!participantsList.some(p => p.id === userId)) {
      participantsList.push({
        type: userType,
        id: userId,
        name: req.user.firstName ? `${req.user.firstName} ${req.user.lastName}` : req.user.email,
        email: req.user.email,
      });
    }

    // Extract participant IDs for matching
    const participantIds = participantsList.map(p => p.id).sort();

    // Check if a thread with same participants and category already exists
    const existingThread = await ChatThread.findOne({
      category: category || 'general',
      $expr: {
        $setEquals: [
          { $map: { input: '$participants', as: 'p', in: '$$p.id' } },
          participantIds
        ]
      }
    });

    if (existingThread) {
      // Return existing thread
      return res.json(existingThread);
    }

    // Determine visibility and routing based on category
    let visibleToTeams = [];
    let routingConfig = { type: 'all' };

    if (category === 'parent-central') {
      // Parent threads visible to all teams
      visibleToTeams = ['pedagogy', 'career', 'campus'];
      routingConfig = { type: 'all' };
    } else if (category === 'pedagogy') {
      // Pedagogy threads: manual assignment only (no auto-visibility)
      visibleToTeams = ['pedagogy'];
      routingConfig = { type: 'manual', assignedMembers: [] };
    } else if (category === 'career') {
      visibleToTeams = ['career'];
      routingConfig = { type: 'all' };
    } else if (category === 'campus') {
      visibleToTeams = ['campus'];
      routingConfig = { type: 'all' };
    } else if (category === 'admission') {
      visibleToTeams = ['admission'];
      routingConfig = { type: 'all' };
    }

    // Create new thread if none exists
    const thread = new ChatThread({
      participants: participantsList,
      subject: subject || 'Nouvelle conversation',
      category: category || 'general',
      studentId,
      promotionId,
      cursusId,
      visibleToTeams,
      routingConfig,
      lastMessageAt: new Date(),
    });

    await thread.save();

    res.json(thread);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET messages for a thread
router.get('/threads/:threadId/messages', authenticateToken, async (req, res) => {
  try {
    const { threadId } = req.params;
    const { limit = 50, before } = req.query;

    // Verify user has access to this thread
    const thread = await ChatThread.findById(threadId);
    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const userId = req.user.id;
    let userType = req.user.type || req.user.role;

    // Map user type to valid enum values
    const validTypes = ['candidate', 'student', 'parent', 'partner', 'staff', 'admin', 'system'];
    if (!validTypes.includes(userType)) {
      userType = 'staff';
    }

    // Check access: staff/admin can access all threads, candidates/parents only their own
    const isParticipant = thread.participants.some(p => p.id === userId);
    const isStaffOrAdmin = userType !== 'candidate' && userType !== 'parent';
    const hasAccess = isParticipant || isStaffOrAdmin;

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const filter = { threadId };
    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST send message
router.post('/threads/:threadId/messages', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        content: { type: "string" },
        type: { type: "string", default: "text" }
      }
    }}}
  } */
  try {
    const { threadId } = req.params;
    const { content, type = 'text' } = req.body;

    // Verify thread exists and user has access
    const thread = await ChatThread.findById(threadId);
    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const userId = req.user.id;
    let userType = req.user.type || req.user.role;

    // Map user type to valid enum values
    const validTypes = ['candidate', 'student', 'parent', 'partner', 'staff', 'admin', 'system'];
    if (!validTypes.includes(userType)) {
      // Default to 'staff' for any unrecognized user type
      userType = 'staff';
    }

    // Check access: staff/admin can send to all threads, candidates/parents only their own
    const isParticipant = thread.participants.some(p => p.id === userId);
    const isStaffOrAdmin = userType !== 'candidate' && userType !== 'parent';
    const hasAccess = isParticipant || isStaffOrAdmin;

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Add staff/admin to participants if they're not already there
    if (isStaffOrAdmin && !isParticipant) {
      thread.participants.push({
        type: userType,
        id: userId,
        name: req.user.firstName ? `${req.user.firstName} ${req.user.lastName}` : req.user.email,
        email: req.user.email,
      });
    }

    // Create message
    const message = new Message({
      threadId,
      sender: {
        type: userType,
        id: userId,
        name: req.user.firstName ? `${req.user.firstName} ${req.user.lastName}` : req.user.email,
      },
      content,
      type,
    });

    await message.save();

    // Update thread
    thread.lastMessageAt = new Date();
    thread.lastMessagePreview = content.substring(0, 100);

    // Increment unread count for other participants
    thread.participants.forEach(participant => {
      if (participant.id !== userId) {
        const count = thread.unreadCount.get(participant.id) || 0;
        thread.unreadCount.set(participant.id, count + 1);
      }
    });

    await thread.save();

    // Emit via Socket.io if available
    if (req.app.get('io')) {
      req.app.get('io').to(`thread:${threadId}`).emit('message:new', message);
    }

    res.json(message);
  } catch (error) {
    console.error('[Chat] Error sending message:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST mark messages as read
router.post('/threads/:threadId/read', authenticateToken, async (req, res) => {
  // #swagger.requestBody = false
  try {
    const { threadId } = req.params;
    const userId = req.user.id;
    let userType = req.user.type || req.user.role;

    // Map user type to valid enum values
    const validTypes = ['candidate', 'student', 'parent', 'partner', 'staff', 'admin', 'system'];
    if (!validTypes.includes(userType)) {
      userType = 'staff';
    }

    // Update thread unread count
    const thread = await ChatThread.findById(threadId);
    if (thread) {
      thread.unreadCount.set(userId, 0);
      await thread.save();
    }

    // Mark all messages as read
    await Message.updateMany(
      {
        threadId,
        'readBy.userId': { $ne: userId },
      },
      {
        $push: {
          readBy: {
            userId,
            userType,
            readAt: new Date(),
          },
        },
      }
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
