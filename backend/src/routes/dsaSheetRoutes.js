const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Sheet = require('../models/DSASheet');
const { requireAuth } = require('../middlewares/authMiddleware');
const router = express.Router();
router.use(requireAuth);

const title = z.string().trim().min(1).max(120);
const entry = z.object({
  title,
  url: z.string().max(500).url().refine(value => /^https:\/\//i.test(value)),
  topic: z.string().trim().max(80),
  platform: z.string().trim().max(80),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Unspecified']),
  priority: z.enum(['Low', 'Normal', 'High']),
  notes: z.string().trim().max(2000),
  deadline: z.string().date().nullable()
}).strict();
const progress = z.object({ solved: z.boolean(), revision: z.boolean() }).strict();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const owned = req => ({ _id: req.params.sheetId, userId: req.user._id });
const sendSheet = (res, sheet) => sheet ? res.json({ sheet }) : res.status(404).json({ message: 'Sheet or problem not found.' });
router.param('sheetId', (req, res, next, id) =>
  mongoose.isObjectIdOrHexString(id) ? next() : res.status(404).json({ message: 'Sheet not found.' }));
router.param('itemId', (req, res, next, id) =>
  mongoose.isObjectIdOrHexString(id) ? next() : res.status(404).json({ message: 'Problem not found.' }));

router.get('/', wrap(async (req, res) => {
  res.json({ sheets: await Sheet.find({ userId: req.user._id }).sort({ updatedAt: -1 }).limit(100) });
}));

router.post('/', wrap(async (req, res) => {
  const input = title.safeParse(req.body.title);
  if (!input.success) return res.status(400).json({ message: 'Enter a sheet name of up to 120 characters.' });
  const sheet = await Sheet.create({ userId: req.user._id, title: input.data });
  res.status(201).json({ sheet });
}));

router.post('/:sheetId/items', wrap(async (req, res) => {
  const input = entry.safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: 'Enter a title, a valid HTTPS problem link, and valid problem details.' });
  const sheet = await Sheet.findOneAndUpdate({
    ...owned(req), 'items.199': { $exists: false }, 'items.url': { $ne: input.data.url }
  }, { $push: { items: input.data } }, { new: true, runValidators: true });
  if (!sheet && await Sheet.exists(owned(req))) return res.status(409).json({ message: 'The problem is already present or the sheet has 200 items.' });
  sendSheet(res, sheet);
}));

router.patch('/:sheetId/items/:itemId', wrap(async (req, res) => {
  const input = progress.safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: 'Provide valid solved and revision states.' });
  const sheet = await Sheet.findOneAndUpdate({ ...owned(req), 'items._id': req.params.itemId }, {
    $set: { 'items.$.solved': input.data.solved, 'items.$.revision': input.data.revision }
  }, { new: true });
  sendSheet(res, sheet);
}));

router.delete('/:sheetId/items/:itemId', wrap(async (req, res) => {
  const sheet = await Sheet.findOneAndUpdate({ ...owned(req), 'items._id': req.params.itemId }, {
    $pull: { items: { _id: req.params.itemId } }
  }, { new: true });
  sendSheet(res, sheet);
}));

module.exports = router;
