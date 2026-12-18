import bcrypt from 'bcryptjs';
import Member from '../models/Member.js';
import Task from '../models/Task.js';
import AppreciationLog from '../models/AppreciationLog.js';
import Competition from '../models/Competition.js';

export async function seedIfEmpty() {
  const memberCount = await Member.countDocuments();
  if (memberCount === 0) {
    const demoHash = await bcrypt.hash('demo123', 10);
    const members = await Member.insertMany([
      {
        name: 'Aarav Sharma',
        email: 'demo@interactup.in',
        passwordHash: demoHash,
        role: 'President',
        tenure: '2025–26',
        tag: 'The Orator',
        appreciationPoints: 120,
        demeritPoints: 2
      },
      {
        name: 'Diya Menon',
        email: 'diya@interactup.in',
        passwordHash: demoHash,
        role: 'Secretary',
        tenure: '2025–26',
        tag: 'The Connector',
        appreciationPoints: 96,
        demeritPoints: 0
      },
      {
        name: 'Rohan Iyer',
        email: 'rohan@interactup.in',
        passwordHash: demoHash,
        role: 'Events Lead',
        tenure: '2025–26',
        tag: 'The Builder',
        appreciationPoints: 74,
        demeritPoints: 5
      },
      {
        name: 'Sana Khan',
        email: 'sana@interactup.in',
        passwordHash: demoHash,
        role: 'Outreach Lead',
        tenure: '2024–25',
        tag: 'The Storyteller',
        appreciationPoints: 58,
        demeritPoints: 1
      },
      {
        name: 'Kabir Rao',
        email: 'kabir@interactup.in',
        passwordHash: demoHash,
        role: 'Research Lead',
        tenure: '2024–25',
        tag: 'The Analyst',
        appreciationPoints: 41,
        demeritPoints: 0
      },
      {
        name: 'Meera Nair',
        email: 'meera@interactup.in',
        passwordHash: demoHash,
        role: 'Design Lead',
        tenure: '2023–24',
        tag: 'The Artist',
        appreciationPoints: 33,
        demeritPoints: 3
      }
    ]);

    const aarav = members[0];
    const diya = members[1];

    await AppreciationLog.insertMany([
      {
        member: aarav._id,
        memberName: 'Aarav Sharma',
        delta: '+25',
        reason: 'Led the National Debate Finals'
      },
      {
        member: diya._id,
        memberName: 'Diya Menon',
        delta: '+15',
        reason: 'Onboarded 12 campus leads'
      }
    ]);
  }

  const taskCount = await Task.countDocuments();
  if (taskCount === 0) {
    await Task.insertMany([
      {
        title: 'Host a Weekend Debate',
        points: 20,
        description: 'Moderate one public debate and share a recap.'
      },
      {
        title: 'Campus Outreach Drive',
        points: 30,
        description: 'Bring 25 students into the community.'
      },
      {
        title: 'Write a Newsletter Edition',
        points: 15,
        description: 'Collate wins and announcements.'
      }
    ]);
  }

  const compCount = await Competition.countDocuments();
  if (compCount === 0) {
    await Competition.insertMany([
      {
        title: 'National Speaking League',
        status: '🔥 Active',
        focus: 'Impromptu rounds, soft-skill focus'
      },
      {
        title: 'Case League 2026',
        status: '🚀 Ongoing',
        focus: 'Structured problem-solving'
      },
      {
        title: 'Connect Circle Mixer',
        status: '📅 Upcoming',
        focus: 'Wellness and friendships'
      }
    ]);
  }
}
