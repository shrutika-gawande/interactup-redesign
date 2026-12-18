import { Router } from 'express';
import Member from '../models/Member.js';
import Competition from '../models/Competition.js';

const router = Router();

router.get('/committee', async (req, res) => {
  try {
    const filter = { isCommittee: true };
    if (req.query.tenure) {
      filter.tenure = String(req.query.tenure);
    }
    const members = await Member.find(filter)
      .select('name role tenure tag appreciationPoints')
      .sort({ appreciationPoints: -1 });
    return res.json({ members });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/competitions', async (_req, res) => {
  try {
    const competitions = await Competition.find().sort({ createdAt: 1 });
    return res.json({ competitions });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
