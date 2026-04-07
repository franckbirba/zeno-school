import { sendRawEmail } from '../utils/emailService.js';

/**
 * Meeting Email Service
 * Handles all email notifications for the meeting booking lifecycle.
 *
 * All send functions are designed to be called non-blocking:
 *   sendMeetingInvitation(...).catch(err => console.error(...))
 */

const MEETING_TYPE_LABELS = {
  interview: 'Entretien',
  'parent-teacher': 'Réunion parents-enseignants',
  partner: 'Réunion partenaire',
  orientation: 'Orientation',
  staff: 'Réunion staff',
  general: 'Réunion',
};

// ─── Shared layout ──────────────────────────────────────────────────────────

function emailLayout(content) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Zeno</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;">
<tr><td align="center" style="padding:32px 16px;">

  <!-- Card -->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">

    <!-- Header bar -->
    <tr>
      <td style="background-color:#5a9e8f;padding:24px 32px;">
        <span style="font-size:18px;font-weight:700;color:#ffffff;letter-spacing:0.5px;">Zeno</span>
      </td>
    </tr>

    <!-- Body -->
    <tr>
      <td style="padding:32px;">
        ${content}
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:24px 32px;border-top:1px solid #e5e7eb;background-color:#fafafa;">
        <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.5;">
          Zeno &mdash; Campus d'Abidjan<br/>
          Cet e-mail a été envoyé automatiquement. Merci de ne pas y répondre directement.
        </p>
      </td>
    </tr>

  </table>

</td></tr>
</table>
</body>
</html>`;
}

function ctaButton(label, url) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
<tr>
  <td style="background-color:#5a9e8f;border-radius:8px;">
    <a href="${url}" target="_blank" rel="noopener" style="display:inline-block;padding:14px 32px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">
      ${label}
    </a>
  </td>
</tr>
</table>`;
}

function detailRow(label, value) {
  if (!value) return '';
  return `<tr>
  <td style="padding:6px 0;font-size:14px;color:#6b7280;width:120px;vertical-align:top;">${label}</td>
  <td style="padding:6px 0;font-size:14px;color:#111827;font-weight:500;">${value}</td>
</tr>`;
}

function detailsTable(rows) {
  const html = rows.filter(Boolean).join('');
  if (!html) return '';
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:16px 0;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
<tr><td style="padding:16px;">
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;">
${html}
</table>
</td></tr>
</table>`;
}

// ─── Format helpers ─────────────────────────────────────────────────────────

function formatDate(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function meetingTypeLabel(type) {
  return MEETING_TYPE_LABELS[type] || type || 'Rendez-vous';
}

// ─── 1. Meeting Invitation ──────────────────────────────────────────────────

/**
 * Send a meeting invitation email asking the contact to choose a slot.
 * @param {Object} params
 * @param {string} params.contactName
 * @param {string} params.contactEmail
 * @param {string} params.meetingType
 * @param {string} [params.message] - Optional custom message from admin
 * @param {string} params.bookingUrl - Full URL to the booking page
 * @param {string} [params.teamId]
 */
export async function sendMeetingInvitation({ contactName, contactEmail, meetingType, message, bookingUrl, teamId }) {
  const subject = 'Vous êtes invité(e) à prendre rendez-vous';

  const messageBlock = message
    ? `<div style="margin:16px 0;padding:16px;background-color:#f0f0ff;border-left:4px solid #ADD8CE;border-radius:4px;">
         <p style="margin:0;font-size:14px;color:#374151;font-style:italic;">${escapeHtml(message)}</p>
       </div>`
    : '';

  const html = emailLayout(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">Bonjour${contactName ? ' ' + escapeHtml(contactName) : ''},</h2>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
      Vous êtes invité(e) à réserver un créneau pour un <strong>${escapeHtml(meetingTypeLabel(meetingType))}</strong>.
    </p>
    ${messageBlock}
    <p style="margin:0 0 4px;font-size:15px;color:#374151;line-height:1.6;">
      Cliquez sur le bouton ci-dessous pour choisir le créneau qui vous convient :
    </p>
    ${ctaButton('Choisir un créneau', bookingUrl)}
    <p style="margin:0;font-size:13px;color:#9ca3af;">
      Ce lien est personnel. Merci de ne pas le partager.
    </p>
  `);

  return sendRawEmail({
    to: contactEmail,
    subject,
    html,
    teamId,
    tags: [{ name: 'type', value: 'meeting-invitation' }],
  });
}

// ─── 2. Booking Confirmation ────────────────────────────────────────────────

/**
 * Send booking confirmation email to the participant.
 * @param {Object} params
 * @param {string} params.contactName
 * @param {string} params.contactEmail
 * @param {string} params.date - ISO date string
 * @param {string} params.startTime - e.g. "09:00"
 * @param {string} params.endTime - e.g. "09:30"
 * @param {string} [params.location]
 * @param {string} [params.meetingLink]
 * @param {string} [params.hostName]
 * @param {string} [params.meetingType]
 * @param {string} [params.sessionTitle]
 * @param {string} [params.teamId]
 */
export async function sendBookingConfirmation({ contactName, contactEmail, date, startTime, endTime, location, meetingLink, hostName, meetingType, sessionTitle, teamId }) {
  const subject = 'Votre rendez-vous est confirmé';

  const details = detailsTable([
    detailRow('Type', meetingTypeLabel(meetingType)),
    sessionTitle ? detailRow('Session', escapeHtml(sessionTitle)) : null,
    detailRow('Date', formatDate(date)),
    detailRow('Heure', `${startTime || ''}${endTime ? ' – ' + endTime : ''}`),
    location ? detailRow('Lieu', escapeHtml(location)) : null,
    meetingLink ? detailRow('Lien visio', `<a href="${meetingLink}" style="color:#5a9e8f;text-decoration:underline;">Rejoindre la réunion</a>`) : null,
    hostName ? detailRow('Avec', escapeHtml(hostName)) : null,
  ]);

  const html = emailLayout(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">Rendez-vous confirmé</h2>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
      Bonjour${contactName ? ' ' + escapeHtml(contactName) : ''}, votre rendez-vous a bien été réservé.
    </p>
    ${details}
    ${meetingLink ? ctaButton('Rejoindre la réunion', meetingLink) : ''}
    <p style="margin:0;font-size:13px;color:#9ca3af;">
      En cas d'empêchement, merci de nous prévenir dès que possible.
    </p>
  `);

  return sendRawEmail({
    to: contactEmail,
    subject,
    html,
    teamId,
    tags: [{ name: 'type', value: 'meeting-booking-confirmation' }],
  });
}

/**
 * Send booking notification to the host when a contact books a slot.
 * @param {Object} params
 * @param {string} params.hostEmail
 * @param {string} params.hostName
 * @param {string} params.contactName
 * @param {string} params.date
 * @param {string} params.startTime
 * @param {string} params.endTime
 * @param {string} [params.location]
 * @param {string} [params.meetingLink]
 * @param {string} [params.meetingType]
 * @param {string} [params.teamId]
 */
export async function sendBookingNotificationToHost({ hostEmail, hostName, contactName, date, startTime, endTime, location, meetingLink, meetingType, teamId }) {
  const subject = `Nouveau rendez-vous réservé par ${contactName || 'un contact'}`;

  const details = detailsTable([
    detailRow('Participant', escapeHtml(contactName || 'Non renseigné')),
    detailRow('Type', meetingTypeLabel(meetingType)),
    detailRow('Date', formatDate(date)),
    detailRow('Heure', `${startTime || ''}${endTime ? ' – ' + endTime : ''}`),
    location ? detailRow('Lieu', escapeHtml(location)) : null,
    meetingLink ? detailRow('Lien visio', `<a href="${meetingLink}" style="color:#5a9e8f;text-decoration:underline;">Rejoindre</a>`) : null,
  ]);

  const html = emailLayout(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">Nouveau rendez-vous</h2>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
      Bonjour${hostName ? ' ' + escapeHtml(hostName) : ''}, un créneau vient d'être réservé.
    </p>
    ${details}
  `);

  return sendRawEmail({
    to: hostEmail,
    subject,
    html,
    teamId,
    tags: [{ name: 'type', value: 'meeting-booking-host-notification' }],
  });
}

// ─── 3. Cancellation Notice ─────────────────────────────────────────────────

/**
 * Send cancellation notice.
 * @param {Object} params
 * @param {string} params.contactName
 * @param {string} params.contactEmail
 * @param {string} params.date
 * @param {string} params.startTime
 * @param {string} [params.endTime]
 * @param {string} [params.reason]
 * @param {string} [params.meetingType]
 * @param {string} [params.teamId]
 */
export async function sendCancellationNotice({ contactName, contactEmail, date, startTime, endTime, reason, meetingType, teamId }) {
  const subject = 'Rendez-vous annulé';

  const details = detailsTable([
    detailRow('Type', meetingTypeLabel(meetingType)),
    detailRow('Date', formatDate(date)),
    detailRow('Heure', `${startTime || ''}${endTime ? ' – ' + endTime : ''}`),
    reason ? detailRow('Motif', escapeHtml(reason)) : null,
  ]);

  const html = emailLayout(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">Rendez-vous annulé</h2>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
      Bonjour${contactName ? ' ' + escapeHtml(contactName) : ''}, nous vous informons que votre rendez-vous a été annulé.
    </p>
    ${details}
    <p style="margin:16px 0 0;font-size:14px;color:#374151;line-height:1.6;">
      Si vous souhaitez reprendre rendez-vous, n'hésitez pas à nous contacter.
    </p>
  `);

  return sendRawEmail({
    to: contactEmail,
    subject,
    html,
    teamId,
    tags: [{ name: 'type', value: 'meeting-cancellation' }],
  });
}

// ─── 4. Reminder ────────────────────────────────────────────────────────────

/**
 * Send meeting reminder (typically 24h before).
 * @param {Object} params
 * @param {string} params.contactName
 * @param {string} params.contactEmail
 * @param {string} params.date
 * @param {string} params.startTime
 * @param {string} [params.endTime]
 * @param {string} [params.location]
 * @param {string} [params.meetingLink]
 * @param {string} [params.meetingType]
 * @param {string} [params.notes] - Preparation notes
 * @param {string} [params.teamId]
 */
export async function sendMeetingReminder({ contactName, contactEmail, date, startTime, endTime, location, meetingLink, meetingType, notes, teamId }) {
  const subject = 'Rappel : votre rendez-vous demain';

  const details = detailsTable([
    detailRow('Type', meetingTypeLabel(meetingType)),
    detailRow('Date', formatDate(date)),
    detailRow('Heure', `${startTime || ''}${endTime ? ' – ' + endTime : ''}`),
    location ? detailRow('Lieu', escapeHtml(location)) : null,
    meetingLink ? detailRow('Lien visio', `<a href="${meetingLink}" style="color:#5a9e8f;text-decoration:underline;">Rejoindre la réunion</a>`) : null,
  ]);

  const notesBlock = notes
    ? `<div style="margin:16px 0;padding:16px;background-color:#fef9c3;border-left:4px solid #ca8a04;border-radius:4px;">
         <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#854d0e;">Notes de préparation</p>
         <p style="margin:0;font-size:14px;color:#374151;">${escapeHtml(notes)}</p>
       </div>`
    : '';

  const html = emailLayout(`
    <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">Rappel de votre rendez-vous</h2>
    <p style="margin:0 0 16px;font-size:15px;color:#374151;line-height:1.6;">
      Bonjour${contactName ? ' ' + escapeHtml(contactName) : ''}, nous vous rappelons votre rendez-vous prévu demain.
    </p>
    ${details}
    ${notesBlock}
    ${meetingLink ? ctaButton('Rejoindre la réunion', meetingLink) : ''}
  `);

  return sendRawEmail({
    to: contactEmail,
    subject,
    html,
    teamId,
    tags: [{ name: 'type', value: 'meeting-reminder' }],
  });
}

// ─── Utilities ──────────────────────────────────────────────────────────────

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
