import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams } from './helpers/seed.js';
import MeetingSlot from '../src/models/MeetingSlot.js';
import BookingInvitation from '../src/models/BookingInvitation.js';

const app = createApp();

/** Helper: create a meeting slot directly in the DB */
async function seedMeetingSlot(overrides = {}) {
  return MeetingSlot.create({
    sessionTitle: 'Entretiens Mars 2026',
    meetingType: 'interview',
    date: new Date('2026-03-20'),
    startTime: '09:00',
    endTime: '09:30',
    duration: 30,
    location: 'Room A',
    status: 'available',
    bookingToken: new mongoose.Types.ObjectId().toString(),
    createdBy: new mongoose.Types.ObjectId(),
    ...overrides,
  });
}

/** Helper: create a booking invitation directly in the DB */
async function seedInvitation(slotIds, overrides = {}) {
  return BookingInvitation.create({
    token: overrides.token || new mongoose.Types.ObjectId().toString(),
    slotIds,
    contact: {
      contactType: 'candidate',
      contactId: new mongoose.Types.ObjectId(),
      name: 'Jean Dupont',
      email: 'jean@test.com',
      phone: '+225 0000000000',
    },
    meetingType: 'interview',
    status: 'pending',
    sentAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    createdBy: new mongoose.Types.ObjectId(),
    ...overrides,
  });
}

describe('/api/meeting-slots', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // CRUD Operations
  // ═══════════════════════════════════════════════════════════════════════════

  describe('POST /api/meeting-slots', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/meeting-slots').send({
        meetingType: 'interview',
        date: '2026-03-20',
      });
      expect(res.status).toBe(401);
    });

    it('should create a single slot for admin', async () => {
      const res = await request(app)
        .post('/api/meeting-slots')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'Entretiens Mars 2026',
          meetingType: 'interview',
          date: '2026-03-20',
          startTime: '09:00',
          endTime: '09:30',
          duration: 30,
          location: 'Room A',
        });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.slot).toBeDefined();
      expect(res.body.slot.meetingType).toBe('interview');
      expect(res.body.slot.startTime).toBe('09:00');
      expect(res.body.slot.bookingToken).toBeDefined();
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/meeting-slots')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({
          meetingType: 'interview',
          date: '2026-03-20',
        });
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/meeting-slots/bulk', () => {
    it('should bulk create slots from explicit dates', async () => {
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'Bulk Session',
          meetingType: 'interview',
          dates: ['2026-03-20', '2026-03-21'],
          startTime: '09:00',
          endTime: '10:00',
          duration: 30,
        });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      // 2 dates x 2 slots per date (09:00-09:30, 09:30-10:00) = 4
      expect(res.body.count).toBe(4);
      expect(res.body.slots).toHaveLength(4);
    });

    it('should bulk create slots from date range excluding weekends', async () => {
      // 2026-03-23 is Monday, 2026-03-27 is Friday => 5 weekdays
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'Weekday Session',
          meetingType: 'interview',
          startDate: '2026-03-23',
          endDate: '2026-03-29', // includes Sat 28, Sun 29
          startTime: '09:00',
          endTime: '09:30',
          duration: 30,
          includeWeekends: false,
        });
      expect(res.status).toBe(201);
      // 5 weekdays x 1 slot per day = 5
      expect(res.body.count).toBe(5);
    });

    it('should respect breakBetween parameter', async () => {
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'Break Session',
          meetingType: 'interview',
          dates: ['2026-03-20'],
          startTime: '09:00',
          endTime: '10:30',
          duration: 30,
          breakBetween: 15,
        });
      expect(res.status).toBe(201);
      // 09:00-09:30 (break 15min) 09:45-10:15 => 2 slots
      expect(res.body.count).toBe(2);
    });

    it('should return 400 without dates or date range', async () => {
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          meetingType: 'interview',
          startTime: '09:00',
          endTime: '10:00',
          duration: 30,
        });
      expect(res.status).toBe(400);
    });

    it('should return 400 without startTime/endTime', async () => {
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          meetingType: 'interview',
          dates: ['2026-03-20'],
          duration: 30,
        });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/meeting-slots', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/meeting-slots');
      expect(res.status).toBe(401);
    });

    it('should return all slots for admin', async () => {
      await seedMeetingSlot();
      await seedMeetingSlot({ startTime: '10:00', endTime: '10:30' });
      const res = await request(app)
        .get('/api/meeting-slots')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slots).toHaveLength(2);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.total).toBe(2);
    });

    it('should filter by meetingType', async () => {
      await seedMeetingSlot({ meetingType: 'interview' });
      await seedMeetingSlot({ meetingType: 'parent-teacher' });
      const res = await request(app)
        .get('/api/meeting-slots?meetingType=interview')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slots).toHaveLength(1);
      expect(res.body.slots[0].meetingType).toBe('interview');
    });

    it('should filter by status', async () => {
      await seedMeetingSlot({ status: 'available' });
      await seedMeetingSlot({ status: 'booked' });
      const res = await request(app)
        .get('/api/meeting-slots?status=booked')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slots).toHaveLength(1);
      expect(res.body.slots[0].status).toBe('booked');
    });

    it('should filter by date range', async () => {
      await seedMeetingSlot({ date: new Date('2026-03-20') });
      await seedMeetingSlot({ date: new Date('2026-04-15') });
      const res = await request(app)
        .get('/api/meeting-slots?dateFrom=2026-03-01&dateTo=2026-03-31')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slots).toHaveLength(1);
    });

    it('should search by sessionTitle', async () => {
      await seedMeetingSlot({ sessionTitle: 'Entretiens spéciaux' });
      await seedMeetingSlot({ sessionTitle: 'Reunion parents' });
      const res = await request(app)
        .get('/api/meeting-slots?search=spéciaux')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slots).toHaveLength(1);
      expect(res.body.slots[0].sessionTitle).toBe('Entretiens spéciaux');
    });

    it('should paginate results', async () => {
      // Create 3 slots
      await seedMeetingSlot({ date: new Date('2026-03-20'), startTime: '09:00' });
      await seedMeetingSlot({ date: new Date('2026-03-20'), startTime: '10:00' });
      await seedMeetingSlot({ date: new Date('2026-03-20'), startTime: '11:00' });
      const res = await request(app)
        .get('/api/meeting-slots?page=1&limit=2')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slots).toHaveLength(2);
      expect(res.body.pagination.total).toBe(3);
      expect(res.body.pagination.pages).toBe(2);
    });

    it('should not return soft-deleted slots', async () => {
      await seedMeetingSlot();
      await seedMeetingSlot({ deletedAt: new Date() });
      const res = await request(app)
        .get('/api/meeting-slots')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slots).toHaveLength(1);
    });
  });

  describe('GET /api/meeting-slots/:id', () => {
    it('should return a single slot', async () => {
      const slot = await seedMeetingSlot();
      const res = await request(app)
        .get(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slot.sessionTitle).toBe('Entretiens Mars 2026');
    });

    it('should return 404 for non-existent slot', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/meeting-slots/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for soft-deleted slot', async () => {
      const slot = await seedMeetingSlot({ deletedAt: new Date() });
      const res = await request(app)
        .get(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/meeting-slots/:id', () => {
    it('should update a slot', async () => {
      const slot = await seedMeetingSlot();
      const res = await request(app)
        .put(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ sessionTitle: 'Updated Title', location: 'Room B' });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slot.sessionTitle).toBe('Updated Title');
      expect(res.body.slot.location).toBe('Room B');
    });

    it('should return 404 for non-existent slot', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/meeting-slots/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ sessionTitle: 'X' });
      expect(res.status).toBe(404);
    });

    it('should validate status transitions', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      // available -> completed is NOT valid
      const res = await request(app)
        .put(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'completed' });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Cannot transition');
    });

    it('should allow valid status transitions via PUT', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      const res = await request(app)
        .put(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'booked' });
      expect(res.status).toBe(200);
      expect(res.body.slot.status).toBe('booked');
    });
  });

  describe('DELETE /api/meeting-slots/:id', () => {
    it('should soft delete a slot', async () => {
      const slot = await seedMeetingSlot();
      const res = await request(app)
        .delete(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('deleted');

      // Verify the slot is soft-deleted (still in DB but has deletedAt)
      const dbSlot = await MeetingSlot.findById(slot._id);
      expect(dbSlot.deletedAt).toBeDefined();
    });

    it('should return 404 for non-existent slot', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/meeting-slots/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for already soft-deleted slot', async () => {
      const slot = await seedMeetingSlot({ deletedAt: new Date() });
      const res = await request(app)
        .delete(`/api/meeting-slots/${slot._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Lifecycle Transitions
  // ═══════════════════════════════════════════════════════════════════════════

  describe('POST /api/meeting-slots/:id/confirm', () => {
    it('should confirm a booked slot', async () => {
      const slot = await seedMeetingSlot({
        status: 'booked',
        participant: { contactType: 'candidate', name: 'Jean', email: 'jean@test.com' },
      });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/confirm`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slot.status).toBe('confirmed');
    });

    it('should return 400 when confirming a non-booked slot', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/confirm`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('booked');
    });

    it('should return 404 for non-existent slot', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/meeting-slots/${fakeId}/confirm`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/meeting-slots/:id/cancel', () => {
    it('should cancel a booked slot and reset to available', async () => {
      const slot = await seedMeetingSlot({
        status: 'booked',
        participant: { contactType: 'candidate', name: 'Jean', email: 'jean@test.com' },
      });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/cancel`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ cancellationReason: 'Candidate unavailable' });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slot.status).toBe('available');
      expect(res.body.slot.participant).toBeUndefined();
      expect(res.body.slot.cancellationReason).toBe('Candidate unavailable');
    });

    it('should cancel a confirmed slot', async () => {
      const slot = await seedMeetingSlot({ status: 'confirmed' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/cancel`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.slot.status).toBe('available');
    });

    it('should return 400 when cancelling an available slot', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/cancel`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });

    it('should return 400 when cancelling a completed slot', async () => {
      const slot = await seedMeetingSlot({ status: 'completed' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/cancel`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/meeting-slots/:id/complete', () => {
    it('should complete a confirmed slot', async () => {
      const slot = await seedMeetingSlot({ status: 'confirmed' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/complete`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ notes: 'Good interview', interviewNotes: { comments: 'Strong candidate' } });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slot.status).toBe('completed');
      expect(res.body.slot.notes).toBe('Good interview');
    });

    it('should return 400 when completing an available slot', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/complete`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('confirmed');
    });

    it('should return 400 when completing an already completed slot', async () => {
      const slot = await seedMeetingSlot({ status: 'completed' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/complete`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already marked as completed');
    });

    it('should return 400 when completing a cancelled slot', async () => {
      const slot = await seedMeetingSlot({ status: 'cancelled' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/complete`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/meeting-slots/:id/no-show', () => {
    it('should mark a confirmed slot as no-show', async () => {
      const slot = await seedMeetingSlot({ status: 'confirmed' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/no-show`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.slot.status).toBe('no-show');
    });

    it('should return 400 when marking a booked (non-confirmed) slot as no-show', async () => {
      const slot = await seedMeetingSlot({ status: 'booked' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/no-show`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('confirmed');
    });

    it('should return 400 when marking an available slot as no-show', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      const res = await request(app)
        .post(`/api/meeting-slots/${slot._id}/no-show`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });

    it('should return 404 for non-existent slot', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/meeting-slots/${fakeId}/no-show`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Invitation & Booking (public endpoints)
  // ═══════════════════════════════════════════════════════════════════════════

  describe('POST /api/meeting-slots/invite', () => {
    it('should create invitations for each audience member', async () => {
      const slot1 = await seedMeetingSlot();
      const slot2 = await seedMeetingSlot({ startTime: '10:00', endTime: '10:30' });

      const res = await request(app)
        .post('/api/meeting-slots/invite')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          slotIds: [slot1._id.toString(), slot2._id.toString()],
          audience: [
            { name: 'Alice', email: 'alice@test.com', contactType: 'candidate' },
            { name: 'Bob', email: 'bob@test.com', contactType: 'candidate' },
          ],
          message: 'Please book your interview slot',
          expiresInDays: 5,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.invitations).toHaveLength(2);
      expect(res.body.invitations[0].token).toBeDefined();
      expect(res.body.invitations[0].bookingUrl).toContain('/book/');
      expect(res.body.invitations[1].contactEmail).toBe('bob@test.com');

      // Verify slots were updated to 'invited'
      const updatedSlot1 = await MeetingSlot.findById(slot1._id);
      expect(updatedSlot1.status).toBe('invited');
    });

    it('should return 400 without slotIds', async () => {
      const res = await request(app)
        .post('/api/meeting-slots/invite')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          audience: [{ name: 'Alice', email: 'alice@test.com' }],
        });
      expect(res.status).toBe(400);
    });

    it('should return 400 without audience', async () => {
      const slot = await seedMeetingSlot();
      const res = await request(app)
        .post('/api/meeting-slots/invite')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          slotIds: [slot._id.toString()],
        });
      expect(res.status).toBe(400);
    });

    it('should return 400 if audience member missing email', async () => {
      const slot = await seedMeetingSlot();
      const res = await request(app)
        .post('/api/meeting-slots/invite')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          slotIds: [slot._id.toString()],
          audience: [{ name: 'Alice' }], // no email
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('email');
    });

    it('should return 400 if no available slots found', async () => {
      const slot = await seedMeetingSlot({ status: 'booked' });
      const res = await request(app)
        .post('/api/meeting-slots/invite')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          slotIds: [slot._id.toString()],
          audience: [{ name: 'Alice', email: 'alice@test.com' }],
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('No available slots');
    });
  });

  describe('GET /api/meeting-slots/book/:token (public)', () => {
    it('should return available slots for a valid token', async () => {
      const slot1 = await seedMeetingSlot({ status: 'available' });
      const slot2 = await seedMeetingSlot({ status: 'invited', startTime: '10:00', endTime: '10:30' });
      const invitation = await seedInvitation([slot1._id, slot2._id]);

      const res = await request(app)
        .get(`/api/meeting-slots/book/${invitation.token}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.invitation.contactName).toBe('Jean Dupont');
      expect(res.body.slots.length).toBeGreaterThanOrEqual(1);
    });

    it('should mark invitation as opened on first access', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id], { status: 'pending' });

      await request(app).get(`/api/meeting-slots/book/${invitation.token}`);

      const updated = await BookingInvitation.findById(invitation._id);
      expect(updated.status).toBe('opened');
      expect(updated.openedAt).toBeDefined();
    });

    it('should return 404 for invalid token', async () => {
      const res = await request(app)
        .get('/api/meeting-slots/book/invalid-token-xyz');
      expect(res.status).toBe(404);
      expect(res.body.error).toContain('Invalid');
    });

    it('should return 410 for expired token', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id], {
        expiresAt: new Date('2020-01-01'), // already expired
      });

      const res = await request(app)
        .get(`/api/meeting-slots/book/${invitation.token}`);
      expect(res.status).toBe(410);
    });

    it('should return 410 for already used (booked) token', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id], {
        status: 'booked',
      });

      const res = await request(app)
        .get(`/api/meeting-slots/book/${invitation.token}`);
      expect(res.status).toBe(410);
      expect(res.body.error).toContain('already been used');
    });

    it('should return 410 for cancelled invitation', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id], {
        status: 'cancelled',
      });

      const res = await request(app)
        .get(`/api/meeting-slots/book/${invitation.token}`);
      expect(res.status).toBe(410);
    });
  });

  describe('POST /api/meeting-slots/book/:token (public)', () => {
    it('should book a slot via valid token', async () => {
      const slot = await seedMeetingSlot({ status: 'available' });
      const invitation = await seedInvitation([slot._id], { status: 'opened' });

      const res = await request(app)
        .post(`/api/meeting-slots/book/${invitation.token}`)
        .send({ slotId: slot._id.toString() });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('booked successfully');
      expect(res.body.booking.startTime).toBe('09:00');

      // Verify slot is now booked
      const updatedSlot = await MeetingSlot.findById(slot._id);
      expect(updatedSlot.status).toBe('booked');
      expect(updatedSlot.participant.name).toBe('Jean Dupont');
      expect(updatedSlot.bookedAt).toBeDefined();

      // Verify invitation is marked as booked
      const updatedInvitation = await BookingInvitation.findById(invitation._id);
      expect(updatedInvitation.status).toBe('booked');
      expect(updatedInvitation.bookedSlotId.toString()).toBe(slot._id.toString());
    });

    it('should return 400 without slotId in body', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id]);

      const res = await request(app)
        .post(`/api/meeting-slots/book/${invitation.token}`)
        .send({});
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('slotId');
    });

    it('should return 404 for invalid token', async () => {
      const res = await request(app)
        .post('/api/meeting-slots/book/invalid-token')
        .send({ slotId: new mongoose.Types.ObjectId().toString() });
      expect(res.status).toBe(404);
    });

    it('should return 410 for already used token', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id], { status: 'booked' });

      const res = await request(app)
        .post(`/api/meeting-slots/book/${invitation.token}`)
        .send({ slotId: slot._id.toString() });
      expect(res.status).toBe(410);
      expect(res.body.error).toContain('already been used');
    });

    it('should return 409 when slot is already booked (double booking)', async () => {
      const slot = await seedMeetingSlot({ status: 'booked' }); // already booked
      const invitation = await seedInvitation([slot._id], { status: 'opened' });

      const res = await request(app)
        .post(`/api/meeting-slots/book/${invitation.token}`)
        .send({ slotId: slot._id.toString() });
      expect(res.status).toBe(409);
      expect(res.body.error).toContain('no longer available');
    });

    it('should return 400 when slotId is not part of the invitation', async () => {
      const slot = await seedMeetingSlot();
      const otherSlot = await seedMeetingSlot({ startTime: '14:00', endTime: '14:30' });
      const invitation = await seedInvitation([slot._id], { status: 'opened' });

      const res = await request(app)
        .post(`/api/meeting-slots/book/${invitation.token}`)
        .send({ slotId: otherSlot._id.toString() });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('not part of your invitation');
    });

    it('should return 410 for expired invitation on booking', async () => {
      const slot = await seedMeetingSlot();
      const invitation = await seedInvitation([slot._id], {
        expiresAt: new Date('2020-01-01'),
      });

      const res = await request(app)
        .post(`/api/meeting-slots/book/${invitation.token}`)
        .send({ slotId: slot._id.toString() });
      expect(res.status).toBe(410);
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Edge Cases
  // ═══════════════════════════════════════════════════════════════════════════

  describe('Edge cases', () => {
    it('bulk creation with weekends included', async () => {
      // 2026-03-21 is Saturday, 2026-03-22 is Sunday
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'Weekend Session',
          meetingType: 'interview',
          startDate: '2026-03-21',
          endDate: '2026-03-22',
          startTime: '09:00',
          endTime: '09:30',
          duration: 30,
          includeWeekends: true,
        });
      expect(res.status).toBe(201);
      // 2 weekend days x 1 slot per day = 2
      expect(res.body.count).toBe(2);
    });

    it('bulk creation with weekends excluded yields 0 slots returns 400', async () => {
      // Only weekend days, no weekdays
      const res = await request(app)
        .post('/api/meeting-slots/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'No Slots Session',
          meetingType: 'interview',
          startDate: '2026-03-21', // Saturday
          endDate: '2026-03-22',   // Sunday
          startTime: '09:00',
          endTime: '09:30',
          duration: 30,
          includeWeekends: false,
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Provide either dates array or startDate');
    });

    it('full lifecycle: create -> invite -> book -> confirm -> complete', async () => {
      // 1. Create slot
      const createRes = await request(app)
        .post('/api/meeting-slots')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sessionTitle: 'Full Lifecycle Test',
          meetingType: 'interview',
          date: '2026-04-01',
          startTime: '09:00',
          endTime: '09:30',
          duration: 30,
          location: 'Room A',
        });
      expect(createRes.status).toBe(201);
      const slotId = createRes.body.slot._id;

      // 2. Invite
      const inviteRes = await request(app)
        .post('/api/meeting-slots/invite')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          slotIds: [slotId],
          audience: [{ name: 'Test Candidate', email: 'lifecycle@test.com', contactType: 'candidate' }],
        });
      expect(inviteRes.status).toBe(201);
      const token = inviteRes.body.invitations[0].token;

      // 3. Book via public endpoint
      const bookRes = await request(app)
        .post(`/api/meeting-slots/book/${token}`)
        .send({ slotId });
      expect(bookRes.status).toBe(200);

      // 4. Confirm
      const confirmRes = await request(app)
        .post(`/api/meeting-slots/${slotId}/confirm`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(confirmRes.status).toBe(200);
      expect(confirmRes.body.slot.status).toBe('confirmed');

      // 5. Complete
      const completeRes = await request(app)
        .post(`/api/meeting-slots/${slotId}/complete`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ notes: 'Interview went well' });
      expect(completeRes.status).toBe(200);
      expect(completeRes.body.slot.status).toBe('completed');
    });
  });
});
