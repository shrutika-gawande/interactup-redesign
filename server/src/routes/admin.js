import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Member from '../models/Member.js';
import Task from '../models/Task.js';
import AppreciationLog from '../models/AppreciationLog.js';
import Competition from '../models/Competition.js';
import PeerReview from '../models/PeerReview.js';
import OfferRequest from '../models/OfferRequest.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

router.post('/award', async (req, res) => {
  try {
    const memberId = req.body.memberId;
    const points = Number(req.body.points);
    const citation = String(req.body.citation || '').trim();
    if (!memberId || !points || !citation) {
      return res.status(400).json({ error: 'Member, points, and citation are required.' });
    }
    const member = await Member.findByIdAndUpdate(
      memberId,
      { $inc: { appreciationPoints: points } },
      { new: true }
    );
    if (!member) return res.status(404).json({ error: 'Member not found.' });

    const log = await AppreciationLog.create({
      member: member._id,
      memberName: member.name,
      delta: `${points >= 0 ? '+' : ''}${points}`,
      reason: citation
    });
    return res.json({ member, log });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/demerit', async (req, res) => {
  try {
    const memberId = req.body.memberId;
    const points = Math.abs(Number(req.body.points));
    const reason = String(req.body.reason || '').trim();
    if (!memberId || !points || !reason) {
      return res.status(400).json({ error: 'Member, points, and reason are required.' });
    }
    const member = await Member.findByIdAndUpdate(
      memberId,
      { $inc: { demeritPoints: points } },
      { new: true }
    );
    if (!member) return res.status(404).json({ error: 'Member not found.' });
    return res.json({ member });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/members', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const role = String(req.body.role || 'Member').trim();
    const tenure = String(req.body.tenure || '2025–26').trim();
    const tag = String(req.body.tag || 'The Newcomer').trim();
    if (!name) return res.status(400).json({ error: 'Name is required.' });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.');
    const email = `${slug}.${Date.now().toString().slice(-4)}@interactup.in`;
    const passwordHash = await bcrypt.hash('demo123', 10);

    const member = await Member.create({
      name,
      email,
      passwordHash,
      role,
      tenure,
      tag,
      isCommittee: true
    });
    return res.status(201).json({ member });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/tasks', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const points = Number(req.body.points) || 10;
    const description = String(req.body.description || '').trim();
    if (!title) return res.status(400).json({ error: 'Task title is required.' });

    const task = await Task.create({ title, points, description });
    return res.status(201).json({ task });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/competitions', async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const status = String(req.body.status || '🔥 Active').trim();
    const focus = String(req.body.focus || '').trim();
    if (!title) return res.status(400).json({ error: 'Competition title is required.' });

    const competition = await Competition.create({ title, status, focus });
    return res.status(201).json({ competition });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/reviews', async (_req, res) => {
  try {
    const reviews = await PeerReview.find().sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/offer-requests', async (_req, res) => {
  try {
    const requests = await OfferRequest.find().sort({ createdAt: -1 });
    return res.json({ requests });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
