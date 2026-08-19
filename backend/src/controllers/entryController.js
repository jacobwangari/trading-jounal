import { asyncHandler } from '../utils/asyncHandler.js';
import { Entry } from '../models/Entry.js';
import { getStats } from '../utils/analytics.js';

// All queries are scoped to req.user._id — a user can only ever
// see or modify their own entries.

export const createEntry = asyncHandler(async (req, res) => {
  const entry = await Entry.create({ ...req.body, user: req.user._id });
  res.status(201).json({ entry });
});

export const listEntries = asyncHandler(async (req, res) => {
  const { outcome, session, dayOfWeek, pair, from, to, page = 1, limit = 50 } = req.query;

  const filter = { user: req.user._id };
  if (outcome) filter.outcome = outcome;
  if (session) filter.session = session;
  if (dayOfWeek) filter.dayOfWeek = dayOfWeek;
  if (pair) filter.pair = pair.toUpperCase();
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const [entries, total] = await Promise.all([
    Entry.find(filter).sort({ date: -1, createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Entry.countDocuments(filter)
  ]);

  res.json({ entries, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});

export const getEntry = asyncHandler(async (req, res) => {
  const entry = await Entry.findOne({ _id: req.params.id, user: req.user._id });
  if (!entry) return res.status(404).json({ error: 'Entry not found.' });
  res.json({ entry });
});

export const updateEntry = asyncHandler(async (req, res) => {
  const entry = await Entry.findOne({ _id: req.params.id, user: req.user._id });
  if (!entry) return res.status(404).json({ error: 'Entry not found.' });

  // Merge nested objects rather than overwrite wholesale, so a PATCH with just
  // { execution: { exitPrice: 1.2345 } } doesn't wipe the rest of `execution`.
  const patchable = ['date', 'pair', 'session', 'htfBias', 'thesis', 'screenshots', 'liquidity', 'entryZone', 'execution', 'outcome', 'emotion', 'setupQuality', 'notes', 'tags'];
  for (const key of patchable) {
    if (!(key in req.body)) continue;
    const incoming = req.body[key];
    if (incoming !== null && typeof incoming === 'object' && !Array.isArray(incoming)) {
      const current = entry[key]?.toObject ? entry[key].toObject() : entry[key] || {};
      entry[key] = { ...current, ...incoming };
    } else {
      entry[key] = incoming;
    }
  }

  await entry.save(); // triggers pre-validate hooks (recomputes rMultiple, dayOfWeek)
  res.json({ entry });
});

export const deleteEntry = asyncHandler(async (req, res) => {
  const entry = await Entry.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!entry) return res.status(404).json({ error: 'Entry not found.' });
  res.status(204).send();
});

export const stats = asyncHandler(async (req, res) => {
  const data = await getStats(req.user._id);
  res.json(data);
});
