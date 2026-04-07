import mongoose from 'mongoose';
import InterviewSlot from '../src/models/InterviewSlot.js';
import InterviewSession from '../src/models/InterviewSession.js';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech_school';

async function migrateSlots() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all slots without a sessionId
    const orphanedSlots = await InterviewSlot.find({
      $or: [
        { sessionId: { $exists: false } },
        { sessionId: null }
      ]
    });

    console.log(`Found ${orphanedSlots.length} slots without sessions`);

    if (orphanedSlots.length === 0) {
      console.log('No migration needed');
      process.exit(0);
    }

    // Group slots by title, type, and location to create sessions
    const slotsBySession = {};

    for (const slot of orphanedSlots) {
      const key = `${slot.title}|${slot.type}|${slot.location}`;
      if (!slotsBySession[key]) {
        slotsBySession[key] = [];
      }
      slotsBySession[key].push(slot);
    }

    console.log(`Creating ${Object.keys(slotsBySession).length} sessions...`);

    for (const [key, slots] of Object.entries(slotsBySession)) {
      const [title, type, location] = key.split('|');

      // Create or find session
      let session = await InterviewSession.findOne({
        title,
        type,
        defaultLocation: location,
        isActive: true
      });

      if (!session) {
        // Calculate default duration from first slot
        const firstSlot = slots[0];
        const [startHour, startMin] = firstSlot.startTime.split(':').map(Number);
        const [endHour, endMin] = firstSlot.endTime.split(':').map(Number);
        const defaultDuration = (endHour * 60 + endMin) - (startHour * 60 + startMin);

        session = new InterviewSession({
          title,
          type,
          defaultDuration,
          defaultLocation: location,
          year: new Date().getFullYear(),
          totalSlotsCreated: slots.length,
          totalSlotsBooked: 0,
          createdBy: 'migration-script',
          isActive: true
        });

        await session.save();
        console.log(`✅ Created session: ${title} (${slots.length} slots)`);
      } else {
        session.totalSlotsCreated += slots.length;
        await session.save();
        console.log(`✅ Updated existing session: ${title} (+${slots.length} slots)`);
      }

      // Update all slots with the sessionId
      for (const slot of slots) {
        slot.sessionId = session._id;
        await slot.save();
      }

      console.log(`   Linked ${slots.length} slots to session ${session._id}`);
    }

    console.log('✅ Migration completed successfully!');

    // Verify
    const remainingOrphans = await InterviewSlot.countDocuments({
      $or: [
        { sessionId: { $exists: false } },
        { sessionId: null }
      ]
    });

    console.log(`Remaining orphaned slots: ${remainingOrphans}`);

    const totalSessions = await InterviewSession.countDocuments({ isActive: true });
    console.log(`Total active sessions: ${totalSessions}`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  }
}

migrateSlots();
