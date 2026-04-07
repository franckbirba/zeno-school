import cron from 'node-cron';
import MeetingSlot from '../models/MeetingSlot.js';
import { sendMeetingReminder } from '../services/meetingEmailService.js';

const LOG_PREFIX = '[MeetingReminders]';

/**
 * Find confirmed meetings in the next 24 hours that haven't had a reminder sent,
 * then send reminder emails to both participant and host.
 */
export async function runMeetingReminders() {
  console.log(`${LOG_PREFIX} Running reminder check...`);

  try {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // Find confirmed meetings in the next 24h window that haven't been reminded
    const meetings = await MeetingSlot.find({
      status: 'confirmed',
      date: { $gte: now, $lte: in24h },
      reminderSent: { $ne: true },
      deletedAt: { $exists: false },
    });

    if (meetings.length === 0) {
      console.log(`${LOG_PREFIX} No meetings need reminders.`);
      return { sent: 0, errors: 0, total: 0 };
    }

    console.log(`${LOG_PREFIX} Found ${meetings.length} meeting(s) to remind.`);

    let sent = 0;
    let errors = 0;

    for (const meeting of meetings) {
      try {
        const commonParams = {
          date: meeting.date,
          startTime: meeting.startTime,
          endTime: meeting.endTime,
          location: meeting.location,
          meetingLink: meeting.meetingLink,
          meetingType: meeting.meetingType,
          notes: meeting.notes,
        };

        // 1. Send reminder to participant (if email exists)
        if (meeting.participant?.email) {
          try {
            await sendMeetingReminder({
              contactName: meeting.participant.name,
              contactEmail: meeting.participant.email,
              ...commonParams,
            });
            console.log(`${LOG_PREFIX} Participant reminder sent to ${meeting.participant.email} for slot ${meeting._id}`);
          } catch (err) {
            console.error(`${LOG_PREFIX} Failed to send participant reminder for slot ${meeting._id}:`, err.message);
            errors++;
          }
        }

        // 2. Send reminder to host (if email exists)
        if (meeting.host?.email) {
          try {
            await sendMeetingReminder({
              contactName: meeting.host.name,
              contactEmail: meeting.host.email,
              ...commonParams,
            });
            console.log(`${LOG_PREFIX} Host reminder sent to ${meeting.host.email} for slot ${meeting._id}`);
          } catch (err) {
            console.error(`${LOG_PREFIX} Failed to send host reminder for slot ${meeting._id}:`, err.message);
            errors++;
          }
        }

        // 3. Mark as reminded to prevent duplicates
        await MeetingSlot.updateOne(
          { _id: meeting._id },
          { $set: { reminderSent: true } },
        );

        sent++;
      } catch (err) {
        errors++;
        console.error(`${LOG_PREFIX} Error processing meeting ${meeting._id}:`, err.message);
      }
    }

    console.log(`${LOG_PREFIX} Done. Sent: ${sent}, Errors: ${errors}, Total: ${meetings.length}`);
    return { sent, errors, total: meetings.length };
  } catch (err) {
    console.error(`${LOG_PREFIX} Fatal error:`, err);
    // Never rethrow — the cron job must not crash the server
    return { sent: 0, errors: 1, total: 0, fatalError: err.message };
  }
}

/**
 * Start the meeting reminders cron job.
 * Runs every hour to catch meetings in the next 24h window.
 */
export function startMeetingRemindersCron() {
  // Run every hour at minute 0: "0 * * * *"
  const task = cron.schedule('0 * * * *', () => {
    console.log(`${LOG_PREFIX} Cron triggered at ${new Date().toISOString()}`);
    runMeetingReminders().catch(err => {
      console.error(`${LOG_PREFIX} Unhandled error in cron execution:`, err);
    });
  });

  console.log(`${LOG_PREFIX} Cron job scheduled (every hour at :00)`);
  return task;
}
