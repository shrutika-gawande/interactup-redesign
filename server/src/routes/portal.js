import { Router } from 'express';
import Member from '../models/Member.js';
import Task from '../models/Task.js';
import AppreciationLog from '../models/AppreciationLog.js';
import PeerReview from '../models/PeerReview.js';
import OfferRequest from '../models/OfferRequest.js';
import { authenticate, requireMember } from '../middleware/auth.js';

const router = Router();

router.get('/leaderboard', authenticate, async (req, res) => {
  try {
    const selectFields = req.auth.isAdmin
      ? 'name role tenure appreciationPoints demeritPoints'
      : 'name role tenure appreciationPoints';
    const members = await Member.find().select(selectFields).sort({ appreciationPoints: -1 });
    const logs = await AppreciationLog.find().sort({ createdAt: -1 }).limit(30);
    return res.json({ members, logs });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/tasks', authenticate, async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    const memberId = req.auth.isAdmin ? null : req.auth.id;
    const mapped = tasks.map((t) => ({
      _id: t._id,
      title: t.title,
      points: t.points,
      description: t.description,
      claimed: memberId ? t.claimedBy.some((id) => id.toString() === memberId) : false,
      claimsCount: t.claimedBy.length
    }));
    return res.json({ tasks: mapped });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/tasks/:id/claim', authenticate, requireMember, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    const already = task.claimedBy.some((id) => id.toString() === req.auth.id);
    if (!already) {
      task.claimedBy.push(req.auth.id);
      await task.save();
    }
    return res.json({ ok: true, claimed: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/reviews', authenticate, requireMember, async (req, res) => {
  try {
    const reviews = await PeerReview.find({ reviewer: req.auth.id }).sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/reviews', authenticate, requireMember, async (req, res) => {
  try {
    const targetMemberName = String(req.body.targetMemberName || '').trim();
    const project = String(req.body.project || '').trim();
    const rating = Number(req.body.rating);
    const feedback = String(req.body.feedback || '').trim();
    if (!targetMemberName || !project || !feedback || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Member, project, valid rating, and feedback are mandatory.' });
    }
    const review = await PeerReview.create({
      reviewer: req.auth.id,
      reviewerName: req.auth.name,
      targetMemberName,
      project,
      rating,
      feedback
    });
    return res.status(201).json({ review });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/offer-request', authenticate, requireMember, async (req, res) => {
  try {
    const officialEmail = String(req.body.officialEmail || '').trim();
    if (!/@/.test(officialEmail)) {
      return res.status(400).json({ error: 'Enter a valid email.' });
    }
    const member = await Member.findByIdAndUpdate(
      req.auth.id,
      { offerRequested: true, offerEmail: officialEmail },
      { new: true }
    );
    const request = await OfferRequest.create({
      member: req.auth.id,
      memberName: member?.name || req.auth.name,
      officialEmail
    });
    return res.status(201).json({ request, offerRequested: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/streak', authenticate, requireMember, async (req, res) => {
  try {
    const action = req.body.action;
    const member = await Member.findById(req.auth.id);
    if (!member) return res.status(404).json({ error: 'Member not found.' });
    if (action === 'win') member.streakWins += 1;
    if (action === 'reset') member.streakWins = 0;
    await member.save();
    return res.json({ streakWins: member.streakWins });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
