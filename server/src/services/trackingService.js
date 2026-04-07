import TrackingEvent from '../models/TrackingEvent.js';
import TrackingDailySummary from '../models/TrackingDailySummary.js';
import Candidate from '../models/Candidate.js';
import mongoose from 'mongoose';

// In-memory write buffer — flushed every 10s to MongoDB
let eventBuffer = [];
let flushTimer = null;

/**
 * Buffer a tracking event for batch insert
 */
export function trackEvent(eventData) {
  eventBuffer.push({
    ...eventData,
    timestamp: eventData.timestamp || new Date(),
    expiresAt: eventData.expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });
}

/**
 * Flush buffered events to MongoDB
 */
export async function flushEvents() {
  if (eventBuffer.length === 0) return;

  const events = [...eventBuffer];
  eventBuffer = [];

  try {
    await TrackingEvent.insertMany(events, { ordered: false });
  } catch (error) {
    // If some inserts fail (e.g. validation), log but don't lose the rest
    console.error(`[Tracking] Flush error (${events.length} events):`, error.message);
  }
}

/**
 * Start the periodic flush timer
 */
export function startFlushTimer(intervalMs = 10000) {
  if (flushTimer) return;
  flushTimer = setInterval(() => {
    flushEvents().catch(err => console.error('[Tracking] Flush timer error:', err));
  }, intervalMs);
  console.log(`[Tracking] Flush timer started (${intervalMs}ms interval)`);
}

/**
 * Stop the flush timer and flush remaining events
 */
export async function stopFlushTimer() {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
  await flushEvents();
}

/**
 * Track a batch of events (from frontend POST)
 */
export async function trackBatch(events, { actorId, actorType, actorEmail, campaignId, ip, userAgent } = {}) {
  for (const event of events) {
    // Merge UTM data into metadata so it's queryable per event
    const meta = event.utm
      ? { ...event.metadata, utm: event.utm }
      : event.metadata;

    trackEvent({
      category: event.category || 'portal',
      action: event.action,
      actorType: event.actorType || actorType || 'anonymous',
      actorId: event.actorId || actorId,
      actorEmail: event.actorEmail || actorEmail,
      campaignId: event.campaignId || campaignId,
      sessionId: event.sessionId,
      metadata: meta,
      duration: event.duration,
      timestamp: event.timestamp ? new Date(event.timestamp) : new Date(),
      userAgent: event.userAgent || userAgent,
      ip: event.ip || ip,
    });
  }
}

/**
 * Get events for a specific candidate (timeline)
 */
export async function getCandidateEvents(candidateId, { category, limit = 100, offset = 0 } = {}) {
  const filter = { actorId: new mongoose.Types.ObjectId(candidateId) };
  if (category) filter.category = category;

  const events = await TrackingEvent.find(filter)
    .sort({ timestamp: -1 })
    .skip(offset)
    .limit(limit)
    .lean();

  const total = await TrackingEvent.countDocuments(filter);

  return { events, total };
}

/**
 * Get session timeline
 */
export async function getSessionTimeline(sessionId) {
  return TrackingEvent.find({ sessionId })
    .sort({ timestamp: 1 })
    .lean();
}

/**
 * Get funnel stats (global or per campaign)
 */
export async function getFunnelStats({ campaignId, startDate, endDate } = {}) {
  const match = {};
  if (campaignId) match.campaignId = new mongoose.Types.ObjectId(campaignId);
  if (startDate || endDate) {
    match.timestamp = {};
    if (startDate) match.timestamp.$gte = new Date(startDate);
    if (endDate) match.timestamp.$lte = new Date(endDate);
  }

  // Get candidate stage distribution
  const candidateFilter = {};
  if (campaignId) candidateFilter.campaignId = campaignId;

  const stagePipeline = [
    { $match: candidateFilter },
    { $group: { _id: '$stage', count: { $sum: 1 } } },
  ];

  const stageStats = await Candidate.aggregate(stagePipeline);

  const stages = ['lead', 'new', 'form-completed', 'preregistered', 'tests_sent', 'tests_passed', 'interview', 'admitted', 'enrolled'];
  const funnel = {};
  for (const stage of stages) {
    funnel[stage] = 0;
  }
  for (const stat of stageStats) {
    if (funnel[stat._id] !== undefined) {
      funnel[stat._id] = stat.count;
    }
  }

  return funnel;
}

/**
 * Get email stats aggregated by provider
 */
export async function getEmailStats({ startDate, endDate, provider } = {}) {
  const match = { category: 'email' };
  if (provider) match['metadata.provider'] = provider;
  if (startDate || endDate) {
    match.timestamp = {};
    if (startDate) match.timestamp.$gte = new Date(startDate);
    if (endDate) match.timestamp.$lte = new Date(endDate);
  }

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: { action: '$action', provider: '$metadata.provider' },
        count: { $sum: 1 },
        uniqueActors: { $addToSet: '$actorEmail' },
      },
    },
    {
      $project: {
        _id: 0,
        action: '$_id.action',
        provider: '$_id.provider',
        count: 1,
        uniqueActors: { $size: '$uniqueActors' },
      },
    },
  ];

  return TrackingEvent.aggregate(pipeline);
}

/**
 * Get WhatsApp stats
 */
export async function getWhatsAppStats({ startDate, endDate } = {}) {
  const match = { category: 'whatsapp' };
  if (startDate || endDate) {
    match.timestamp = {};
    if (startDate) match.timestamp.$gte = new Date(startDate);
    if (endDate) match.timestamp.$lte = new Date(endDate);
  }

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: '$action',
        count: { $sum: 1 },
      },
    },
  ];

  return TrackingEvent.aggregate(pipeline);
}

/**
 * Get dashboard KPIs
 */
export async function getDashboardStats({ startDate, endDate } = {}) {
  const match = {};
  if (startDate || endDate) {
    match.timestamp = {};
    if (startDate) match.timestamp.$gte = new Date(startDate);
    if (endDate) match.timestamp.$lte = new Date(endDate);
  }

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: { category: '$category', action: '$action' },
        count: { $sum: 1 },
        uniqueActors: { $addToSet: '$actorId' },
        avgDuration: { $avg: '$duration' },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id.category',
        action: '$_id.action',
        count: 1,
        uniqueActors: { $size: '$uniqueActors' },
        avgDuration: 1,
      },
    },
    { $sort: { count: -1 } },
  ];

  return TrackingEvent.aggregate(pipeline);
}

/**
 * Aggregate daily summary for a given date
 */
export async function aggregateDailySummary(date) {
  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const pipeline = [
    { $match: { timestamp: { $gte: dayStart, $lt: dayEnd } } },
    {
      $group: {
        _id: { category: '$category', action: '$action', campaignId: '$campaignId' },
        count: { $sum: 1 },
        uniqueActors: { $addToSet: '$actorId' },
        avgDuration: { $avg: '$duration' },
      },
    },
  ];

  const results = await TrackingEvent.aggregate(pipeline);

  const ops = results.map(r => ({
    updateOne: {
      filter: {
        date: dayStart,
        category: r._id.category,
        action: r._id.action,
        campaignId: r._id.campaignId || null,
      },
      update: {
        $set: {
          count: r.count,
          uniqueActors: r.uniqueActors.filter(Boolean).length,
          avgDuration: r.avgDuration,
        },
      },
      upsert: true,
    },
  }));

  if (ops.length > 0) {
    await TrackingDailySummary.bulkWrite(ops);
    console.log(`[Tracking] Aggregated ${ops.length} daily summaries for ${dayStart.toISOString().slice(0, 10)}`);
  }

  return ops.length;
}
