import IntegrationConfig from '../models/IntegrationConfig.js';
import { sendTextMessage } from './whatsappService.js';

/**
 * Meeting WhatsApp Service
 * Handles WhatsApp notifications for the meeting booking lifecycle.
 *
 * All send functions are designed to be called non-blocking:
 *   sendMeetingInvitationWhatsApp(...).catch(err => console.error(...))
 *
 * If WhatsApp is not configured, functions gracefully skip and log a warning.
 */

const MEETING_TYPE_LABELS = {
  interview: 'Entretien',
  'parent-teacher': 'Reunion parents-enseignants',
  partner: 'Reunion partenaire',
  orientation: 'Orientation',
  staff: 'Reunion staff',
  general: 'Reunion',
};

/**
 * Check if WhatsApp integration is configured and active.
 * Returns true if messages can be sent, false otherwise.
 */
async function isWhatsAppConfigured() {
  try {
    const config = await IntegrationConfig.findOne({ key: 'whatsapp', active: true });
    return !!(config && config.configured);
  } catch {
    return false;
  }
}

/**
 * Normalize a phone number for WhatsApp (strip spaces, dashes, leading +).
 * WhatsApp Cloud API expects international format without the leading '+'.
 * e.g. '+225 07 00 00 00 00' -> '2250700000000'
 */
function normalizePhone(phone) {
  if (!phone) return null;
  return phone.replace(/[\s\-()]+/g, '').replace(/^\+/, '');
}

// ─── Message builders ────────────────────────────────────────────────────────

function buildInvitationMessage({ contactName, meetingType, message, bookingUrl }) {
  const typeLabel = MEETING_TYPE_LABELS[meetingType] || meetingType || 'Reunion';
  let text = `Bonjour ${contactName || ''} \u{1F44B}\n\n`;
  text += `Vous \u00eates invit\u00e9(e) \u00e0 prendre rendez-vous avec l'\u00e9quipe Zeno.\n\n`;
  text += `\u{1F4CB} Type : ${typeLabel}\n`;
  if (message) {
    text += `\u{1F4AC} Message : ${message}\n`;
  }
  text += `\n\u{1F449} Choisissez votre cr\u00e9neau : ${bookingUrl}\n\n`;
  text += `Ce lien est personnel et \u00e0 usage unique.`;
  return text;
}

function buildBookingConfirmationMessage({ date, startTime, location, meetingLink, hostName }) {
  const dateStr = formatDate(date);
  let text = `\u2705 Rendez-vous confirm\u00e9 !\n\n`;
  text += `\u{1F4C5} ${dateStr} \u00e0 ${startTime}\n`;
  text += `\u{1F4CD} ${location || 'A confirmer'}\n`;
  if (meetingLink) {
    text += `\u{1F517} Lien visio : ${meetingLink}\n`;
  }
  if (hostName) {
    text += `\u{1F464} Avec : ${hostName}\n`;
  }
  text += `\n\u00c0 bient\u00f4t !`;
  return text;
}

function buildReminderMessage({ date, startTime, location, meetingLink }) {
  const dateStr = formatDate(date);
  let text = `\u23F0 Rappel : vous avez rendez-vous demain\n\n`;
  text += `\u{1F4C5} ${dateStr} \u00e0 ${startTime}\n`;
  text += `\u{1F4CD} ${location || 'A confirmer'}\n`;
  if (meetingLink) {
    text += `\u{1F517} ${meetingLink}\n`;
  }
  return text;
}

/**
 * Format a Date object or ISO string to a readable French date.
 */
function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// ─── Public send functions ───────────────────────────────────────────────────

/**
 * Send a meeting invitation via WhatsApp.
 * @param {Object} params
 * @param {string} params.contactName
 * @param {string} params.contactPhone - Phone number (international format)
 * @param {string} params.meetingType
 * @param {string} [params.message]
 * @param {string} params.bookingUrl
 */
export async function sendMeetingInvitationWhatsApp({ contactName, contactPhone, meetingType, message, bookingUrl }) {
  const phone = normalizePhone(contactPhone);
  if (!phone) {
    console.warn('[MeetingWhatsApp] No phone number provided, skipping WhatsApp invitation');
    return null;
  }

  if (!(await isWhatsAppConfigured())) {
    console.warn('[MeetingWhatsApp] WhatsApp not configured, skipping invitation to', phone);
    return null;
  }

  const text = buildInvitationMessage({ contactName, meetingType, message, bookingUrl });
  const result = await sendTextMessage(phone, text);
  console.log(`[MeetingWhatsApp] Invitation sent to ${phone}`);
  return result;
}

/**
 * Send a booking confirmation via WhatsApp.
 * @param {Object} params
 * @param {string} params.contactPhone
 * @param {string|Date} params.date
 * @param {string} params.startTime
 * @param {string} [params.location]
 * @param {string} [params.meetingLink]
 * @param {string} [params.hostName]
 */
export async function sendBookingConfirmationWhatsApp({ contactPhone, date, startTime, location, meetingLink, hostName }) {
  const phone = normalizePhone(contactPhone);
  if (!phone) {
    console.warn('[MeetingWhatsApp] No phone number provided, skipping WhatsApp booking confirmation');
    return null;
  }

  if (!(await isWhatsAppConfigured())) {
    console.warn('[MeetingWhatsApp] WhatsApp not configured, skipping booking confirmation to', phone);
    return null;
  }

  const text = buildBookingConfirmationMessage({ date, startTime, location, meetingLink, hostName });
  const result = await sendTextMessage(phone, text);
  console.log(`[MeetingWhatsApp] Booking confirmation sent to ${phone}`);
  return result;
}

/**
 * Send a meeting reminder via WhatsApp (typically 24h before).
 * @param {Object} params
 * @param {string} params.contactPhone
 * @param {string|Date} params.date
 * @param {string} params.startTime
 * @param {string} [params.location]
 * @param {string} [params.meetingLink]
 */
export async function sendMeetingReminderWhatsApp({ contactPhone, date, startTime, location, meetingLink }) {
  const phone = normalizePhone(contactPhone);
  if (!phone) {
    console.warn('[MeetingWhatsApp] No phone number provided, skipping WhatsApp reminder');
    return null;
  }

  if (!(await isWhatsAppConfigured())) {
    console.warn('[MeetingWhatsApp] WhatsApp not configured, skipping reminder to', phone);
    return null;
  }

  const text = buildReminderMessage({ date, startTime, location, meetingLink });
  const result = await sendTextMessage(phone, text);
  console.log(`[MeetingWhatsApp] Reminder sent to ${phone}`);
  return result;
}
