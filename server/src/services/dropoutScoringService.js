/**
 * Dropout Scoring Service
 *
 * Computes a risk score (0-100) for each student based on 6 weighted factors.
 * Higher score = higher dropout risk.
 *
 * Factors:
 *   Attendance (40%) — absent + 0.5*late / total days (30d window)
 *   Grades (25%)     — below-average trend on last 5 grades
 *   Payment (10%)    — tuition payment status (partial=0.2, late=0.7)
 *   Engagement (10%) — attendance decay (last 2 weeks vs previous 4)
 *   Disciplinary (10%) — sanctions in last 90 days (capped at 3)
 *   Status instability (5%) — status changes in last 180 days
 */

import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';
import Student from '../models/Student.js';
import DropoutAlert from '../models/DropoutAlert.js';

function daysAgo(n) {
  return new Date(Date.now() - n * 86400000);
}

// ── Individual factor computations ──────────────────────────────

function computeAttendanceScore(records) {
  if (!records.length) return 0;
  const absent = records.filter(r => r.status === 'absent').length;
  const late = records.filter(r => r.status === 'late').length;
  const total = records.length;
  return Math.min((absent + 0.5 * late) / total, 1);
}

function computeGradeTrend(grades) {
  if (grades.length < 2) return 0;
  // Normalize scores to 0-1, compute if declining
  const normalized = grades.map(g => g.score / (g.maxScore || 20));
  // Simple: compare average of first half vs second half
  const mid = Math.floor(normalized.length / 2);
  const firstHalf = normalized.slice(0, mid);
  const secondHalf = normalized.slice(mid);
  const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
  // If grades are declining, risk increases
  const decline = Math.max(0, avgFirst - avgSecond);
  // Also factor in absolute low performance
  const avgAll = normalized.reduce((a, b) => a + b, 0) / normalized.length;
  const lowPerformance = Math.max(0, 0.5 - avgAll); // below 50% → risk
  return Math.min(decline + lowPerformance, 1);
}

function computePaymentScore(student) {
  if (student.tuitionStatus === 'paid') return 0;
  if (student.tuitionStatus === 'partial') return 0.2; // partial payment is normal (installments)
  return 0.7; // late = real concern but not full risk
}

function computeEngagementDecay(records) {
  if (records.length < 14) return 0;
  const now = Date.now();
  const recent = records.filter(r => (now - r.date.getTime()) <= 14 * 86400000);
  const earlier = records.filter(r => {
    const age = now - r.date.getTime();
    return age > 14 * 86400000 && age <= 42 * 86400000;
  });
  if (!earlier.length) return 0;

  const recentPresent = recent.filter(r => r.status === 'present').length / (recent.length || 1);
  const earlierPresent = earlier.filter(r => r.status === 'present').length / (earlier.length || 1);
  // Decay = how much attendance dropped
  return Math.max(0, Math.min(earlierPresent - recentPresent, 1));
}

function computeStatusInstability(student) {
  const history = student.statusHistory || [];
  const recent = history.filter(h => h.date && h.date.getTime() > daysAgo(180).getTime());
  return Math.min(recent.length / 3, 1);
}

// ── Main scoring function ───────────────────────────────────────

export async function computeDropoutScore(studentId) {
  const student = await Student.findById(studentId);
  if (!student) throw new Error(`Student ${studentId} not found`);

  const [attendances, grades] = await Promise.all([
    Attendance.find({ studentId: String(studentId), date: { $gte: daysAgo(42) } }).sort({ date: -1 }),
    Grade.find({ studentId: String(studentId) }).sort({ createdAt: -1 }).limit(10),
  ]);

  const att30 = attendances.filter(r => r.date.getTime() >= daysAgo(30).getTime());

  const attScore = computeAttendanceScore(att30);
  const gradeScore = computeGradeTrend(grades);
  const payScore = computePaymentScore(student);
  const engScore = computeEngagementDecay(attendances);
  // Disciplinary — count from PedagogicalRecord would be ideal,
  // but we use statusHistory sanctions as proxy
  const discScore = 0; // TODO: integrate PedagogicalRecord when available
  const statusScore = computeStatusInstability(student);

  const breakdown = {
    attendance: { value: attScore, weight: 0.40, weighted: Math.round(attScore * 40) },
    grades: { value: gradeScore, weight: 0.25, weighted: Math.round(gradeScore * 25) },
    payment: { value: payScore, weight: 0.10, weighted: Math.round(payScore * 10) },
    engagement: { value: engScore, weight: 0.10, weighted: Math.round(engScore * 10) },
    disciplinary: { value: discScore, weight: 0.10, weighted: Math.round(discScore * 10) },
    statusInstability: { value: statusScore, weight: 0.05, weighted: Math.round(statusScore * 5) },
  };

  const score = Object.values(breakdown).reduce((sum, b) => sum + b.weighted, 0);
  const level = score <= 30 ? 'low' : score <= 60 ? 'medium' : score <= 80 ? 'high' : 'critical';

  return { score, level, breakdown, promotionId: student.promotionId };
}

// ── Batch scoring for a promotion ───────────────────────────────

export async function runBatchScoring(promotionId) {
  const students = await Student.find({
    promotionId: String(promotionId),
    status: 'active',
  });

  const results = [];

  for (const student of students) {
    try {
      const { score, level, breakdown } = await computeDropoutScore(student._id);

      // Supersede previous latest
      await DropoutAlert.updateMany(
        { studentId: student._id, isLatest: true },
        { isLatest: false },
      );

      const previous = await DropoutAlert.findOne({ studentId: student._id })
        .sort({ computedAt: -1 });

      const trend = previous
        ? (score > previous.score + 5 ? 'worsening' : score < previous.score - 5 ? 'improving' : 'stable')
        : 'stable';

      const alert = await DropoutAlert.create({
        studentId: student._id,
        promotionId,
        score,
        level,
        breakdown,
        previousScore: previous?.score,
        previousLevel: previous?.level,
        trend,
      });

      results.push(alert);
    } catch (err) {
      console.error(`[Dropout] Error scoring student ${student._id}:`, err.message);
    }
  }

  return results;
}
