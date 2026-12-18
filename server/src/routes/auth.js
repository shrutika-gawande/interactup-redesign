import { Router } from 'express';
import bcrypt from 'bcryptjs';
import Member from '../models/Member.js';
import { authenticate, signToken } from '../middleware/auth.js';

const router = Router();

const sanitizeMember = (m) => ({
  id: m._id,
  name: m.name,
  email: m.email,
  role: m.role,
  tenure: m.tenure,
  tag: m.tag,
  appreciationPoints: m.appreciationPoints,
  demeritPoints: m.demeritPoints,
  streakWins: m.streakWins,
  offerRequested: m.offerRequested
});

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const member = await Member.findOne({ email });
    if (!member || !member.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const match = await bcrypt.compare(password, member.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = signToken({
      id: member._id.toString(),
      email: member.email,
      name: member.name,
      isAdmin: false
    });
    return res.json({ token, user: sanitizeMember(member), isAdmin: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const role = String(req.body.role || 'Community Member').trim();
    if (!name || !email || password.length < 6) {
      return res.status(400).json({ error: 'Name, valid email, and password (6+ chars) are required.' });
    }
    const existing = await Member.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const member = await Member.create({
      name,
      email,
      passwordHash,
      role,
      tenure: '2025–26',
      tag: 'The Newcomer',
      isCommittee: false
    });
    const token = signToken({
      id: member._id.toString(),
      email: member.email,
      name: member.name,
      isAdmin: false
    });
    return res.status(201).json({ token, user: sanitizeMember(member), isAdmin: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/admin-login', async (req, res) => {
  const passcode = String(req.body.passcode || '');
  const expected = process.env.ADMIN_PASSCODE || 'admin';
  if (passcode !== expected) {
    return res.status(401).json({ error: 'Invalid admin passcode.' });
  }
  const token = signToken({
    id: 'master-admin',
    name: 'Master Admin',
    isAdmin: true
  });
  return res.json({ token, user: null, isAdmin: true });
});

router.get('/me', authenticate, async (req, res) => {
  if (req.auth.isAdmin) {
    return res.json({ isAdmin: true, user: null });
  }
  const member = await Member.findById(req.auth.id);
  if (!member) {
    return res.status(404).json({ error: 'Member not found.' });
  }
  return res.json({ isAdmin: false, user: sanitizeMember(member) });
});

export default router;
