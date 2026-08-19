import mongoose from 'mongoose';
import { Entry } from '../models/Entry.js';

// Shared shape for every "win rate by X" breakdown so the frontend
// (WinRateChart) can render all four groupings identically.
async function winRateBy(userId, groupField) {
  return Entry.aggregate([
    { $match: { user: userId, outcome: { $in: ['Win', 'Loss'] } } },
    {
      $group: {
        _id: groupField,
        wins: { $sum: { $cond: [{ $eq: ['$outcome', 'Win'] }, 1, 0] } },
        total: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        label: '$_id',
        n: '$total',
        rate: { $cond: [{ $eq: ['$total', 0] }, null, { $divide: ['$wins', '$total'] }] }
      }
    },
    { $sort: { label: 1 } }
  ]);
}

export async function getStats(userId) {
  const uid = new mongoose.Types.ObjectId(userId);

  const [summary] = await Entry.aggregate([
    { $match: { user: uid } },
    {
      $group: {
        _id: null,
        totalEntries: { $sum: 1 },
        noTradeDays: { $sum: { $cond: [{ $eq: ['$outcome', 'No Trade'] }, 1, 0] } },
        wins: { $sum: { $cond: [{ $eq: ['$outcome', 'Win'] }, 1, 0] } },
        losses: { $sum: { $cond: [{ $eq: ['$outcome', 'Loss'] }, 1, 0] } },
        avgR: { $avg: '$execution.rMultiple' },
        totalNetProfit: { $sum: '$execution.netProfit' }
      }
    }
  ]);

  const decided = (summary?.wins || 0) + (summary?.losses || 0);
  const winRate = decided > 0 ? summary.wins / decided : null;

  const [byDay, bySession, byHtfBias, byQuality, byPair] = await Promise.all([
    winRateBy(uid, '$dayOfWeek'),
    winRateBy(uid, '$session'),
    winRateBy(uid, '$htfBias'),
    winRateBy(uid, '$setupQuality'),
    winRateBy(uid, '$pair')
  ]);

  return {
    totalEntries: summary?.totalEntries || 0,
    tradesLogged: decided + (summary ? summary.totalEntries - decided - (summary.noTradeDays || 0) : 0),
    noTradeDays: summary?.noTradeDays || 0,
    winRate,
    avgR: summary?.avgR ?? null,
    totalNetProfit: summary?.totalNetProfit ?? null,
    breakdown: { byDay, bySession, byHtfBias, byQuality, byPair }
  };
}
