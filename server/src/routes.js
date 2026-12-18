import { Router } from 'express';
import mongoose from 'mongoose';
import Issue from './Issue.js';
import { validateIssue } from './validation.js';

const router = Router();
const handle = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message: 'Invalid issue ID.' });
  next();
});

function validate(req, res, next) {
  const { valid, value, errors } = validateIssue(req.body);
  if (!valid) return res.status(400).json({ message: 'Check the issue fields.', errors });
  req.issue = value;
  next();
}

router.get('/', handle(async (_, res) => {
  res.json(await Issue.find().sort({ createdAt: -1 }).lean());
}));

router.get('/:id', handle(async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue not found.' });
  res.json(issue);
}));

router.post('/', validate, handle(async (req, res) => {
  res.status(201).json(await Issue.create(req.issue));
}));

router.put('/:id', validate, handle(async (req, res) => {
  const issue = await Issue.findByIdAndUpdate(req.params.id, req.issue, { new: true, runValidators: true });
  if (!issue) return res.status(404).json({ message: 'Issue not found.' });
  res.json(issue);
}));

router.delete('/:id', handle(async (req, res) => {
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue not found.' });
  res.status(204).end();
}));

export default router;
