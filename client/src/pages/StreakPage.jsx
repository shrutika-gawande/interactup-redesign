import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useApp } from '../context/AppContext';
import { STREAK_LEVELS } from '../data/communityData';

const ACCOMPLISHMENTS = [
  'Completed a weekly Fluency Debate Session',
  'Unlocked a verified Streak Rewards Certificate',
  'Solved a corporate case study casing challenge',
  'Shared a wellness milestone in Connect Circle',
  'Pitched a co-created startup idea at Hub'
];

export default function StreakPage() {
  const { user, setUser, showToast } = useApp();
  const [wins, setWins] = useState(0);
  const [feed, setFeed] = useState(['Win or lose matches to see the locked progress system.']);
  const [accomplishment, setAccomplishment] = useState(ACCOMPLISHMENTS[0]);
  const [winNote, setWinNote] = useState('');
  const [post, setPost] = useState('Click Generate to format your personal-branding post…');

  useEffect(() => {
    if (user && typeof user.streakWins === 'number') {
      setWins(user.streakWins);
    }
  }, [user]);

  let levelIdx = 0;
  STREAK_LEVELS.forEach(([, minWins], k) => {
    if (wins >= minWins) levelIdx = k;
  });
  const nextLevel = STREAK_LEVELS[levelIdx + 1];
  const progressPct = nextLevel
    ? ((wins - STREAK_LEVELS[levelIdx][1]) / (nextLevel[1] - STREAK_LEVELS[levelIdx][1])) * 100
    : 100;

  const syncServerStreak = async (action) => {
    if (!user) return;
    try {
      const data = await apiFetch('/api/portal/streak', {
        method: 'POST',
        body: JSON.stringify({ action })
      });
      setUser((prev) => (prev ? { ...prev, streakWins: data.streakWins } : prev));
    } catch {
      // keep local state responsive
    }
  };

  const handleWin = () => {
    const next = wins + 1;
    setWins(next);
    setFeed((prev) => [`Win! Streak climbs to ${next}.`, ...prev]);
    syncServerStreak('win');
  };

  const handleLose = () => {
    setFeed((prev) => ['Loss. Level paused and safe. Next win resumes your climb.', ...prev]);
  };

  const handleReset = () => {
    setWins(0);
    setFeed(['Reset.']);
    syncServerStreak('reset');
  };

  const generatePost = () => {
    const summary = winNote.trim() || 'I learned something new this week';
    setPost(
      `🚀 ${accomplishment} on InteractUp!\n\n${summary}.\n\nSpeaking, debating and building with 6,000+ peers has taught me that you don’t have to be great to start, but you have to start to be great.\n\n#PublicSpeaking #Leadership #InteractUp`
    );
  };

  const copyPost = async () => {
    try {
      await navigator.clipboard.writeText(post);
      showToast('Copied!');
    } catch {
      showToast('Copy blocked here. Select the text manually.');
    }
  };

  return (
    <>
      <span className="kick">Streak rewards ladder</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>Certificate streak system</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Win competitions, fluency debates and showcases to climb the ladder and claim verified certificates. Losing never resets your rank.
      </p>
      <div className="g2">
        <div>
          <div className="card">
            <b>⏸ Pauses on loss</b>
            <p className="mu sm">Your level is saved.</p>
          </div>
          <br />
          <div className="card">
            <b>▶ Resume journey</b>
            <p className="mu sm">Your next win continues the streak.</p>
          </div>
          <br />
          <div className="card">
            <b>in LinkedIn verification</b>
            <p className="mu sm">Every certificate has a database verification ID.</p>
          </div>
        </div>
        <div className="card">
          <h3>Streak simulator</h3>
          <p className="ok" style={{ fontSize: 22, margin: '8px 0' }}>
            Level: {STREAK_LEVELS[levelIdx][0]}
          </p>
          <p className="mu sm">Win streak: {wins}</p>
          <div className="bar">
            <i style={{ width: `${progressPct}%` }} />
          </div>
          <button className="btn s" type="button" onClick={handleWin}>
            Win match
          </button>{' '}
          <button className="btn o s" type="button" onClick={handleLose}>
            Lose match
          </button>{' '}
          <button className="btn o s" type="button" onClick={handleReset}>
            Reset
          </button>
          <div className="mu sm" style={{ marginTop: 10, maxHeight: 110, overflow: 'auto' }}>
            {feed.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="sec card">
        <span className="kick">Viral LinkedIn portfolio builder</span>
        <h2>Turn wins into personal-brand posts</h2>
        <label>Select your accomplishment</label>
        <select value={accomplishment} onChange={(e) => setAccomplishment(e.target.value)}>
          {ACCOMPLISHMENTS.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <label>Describe your win in one sentence</label>
        <input
          value={winNote}
          onChange={(e) => setWinNote(e.target.value)}
          placeholder="e.g. I argued the opposition and won on evidence"
        />
        <button className="btn" type="button" onClick={generatePost}>
          Generate post
        </button>
        <div className="card" style={{ marginTop: 12, whiteSpace: 'pre-wrap' }}>
          {post}
        </div>
        <br />
        <button className="btn o s" type="button" onClick={copyPost}>
          Copy post content
        </button>
      </div>
    </>
  );
}
