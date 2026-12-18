import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useApp } from '../context/AppContext';
import VaultCarousel from '../components/VaultCarousel';

function OfferLetterModal({ onSubmitted }) {
  const { closeModal, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!/@/.test(email)) {
      showToast('Enter a valid email.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/portal/offer-request', {
        method: 'POST',
        body: JSON.stringify({ officialEmail: email })
      });
      closeModal();
      showToast('Request logged! Dispatched to admin portal.');
      onSubmitted();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <h3>📄 Request official offer letter</h3>
      <p className="mu sm" style={{ margin: '8px 0' }}>
        Your request appears in the admin console.
      </p>
      <label>Official email *</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button className="btn" type="button" disabled={submitting} onClick={handleSubmit}>
        📨 Submit request
      </button>
    </>
  );
}

export default function PortalPage() {
  const { user, setUser, isAdmin, authReady, login, register, adminLogin, logout, showToast, openModal, refreshSession } = useApp();

  const [authMode, setAuthMode] = useState('login');
  const [regName, setRegName] = useState('');
  const [regRole, setRegRole] = useState('Community Member');
  const [email, setEmail] = useState('demo@interactup.in');
  const [password, setPassword] = useState('demo123');

  const [memberTab, setMemberTab] = useState('lb');
  const [adminTab, setAdminTab] = useState('pts');

  const [members, setMembers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [adminReviews, setAdminReviews] = useState([]);
  const [offerRequests, setOfferRequests] = useState([]);

  // Review form
  const [revTarget, setRevTarget] = useState('');
  const [revProject, setRevProject] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revFeedback, setRevFeedback] = useState('');

  // Admin forms
  const [awardMemberId, setAwardMemberId] = useState('');
  const [awardPts, setAwardPts] = useState(10);
  const [awardCitation, setAwardCitation] = useState('');
  const [demMemberId, setDemMemberId] = useState('');
  const [demPts, setDemPts] = useState(1);
  const [demReason, setDemReason] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newTenure, setNewTenure] = useState('2025–26');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPts, setTaskPts] = useState(10);
  const [taskDesc, setTaskDesc] = useState('');
  const [compTitle, setCompTitle] = useState('');
  const [compStatus, setCompStatus] = useState('🔥 Active');
  const [compFocus, setCompFocus] = useState('');

  const loadPortalData = useCallback(async () => {
    if (!user && !isAdmin) return;
    try {
      const [lbData, taskData] = await Promise.all([
        apiFetch('/api/portal/leaderboard'),
        apiFetch('/api/portal/tasks')
      ]);
      const memList = lbData.members || [];
      setMembers(memList);
      setLogs(lbData.logs || []);
      setTasks(taskData.tasks || []);

      if (memList.length) {
        setRevTarget((prev) => prev || memList[0].name);
        setAwardMemberId((prev) => prev || memList[0]._id);
        setDemMemberId((prev) => prev || memList[0]._id);
      }

      if (isAdmin) {
        const [revData, offerData] = await Promise.all([
          apiFetch('/api/admin/reviews'),
          apiFetch('/api/admin/offer-requests')
        ]);
        setAdminReviews(revData.reviews || []);
        setOfferRequests(offerData.requests || []);
      } else {
        const revData = await apiFetch('/api/portal/reviews');
        setMyReviews(revData.reviews || []);
      }
    } catch (err) {
      showToast(err.message);
    }
  }, [user, isAdmin, showToast]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      setMemberTab('lb');
      showToast('Signed in!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await register({ name: regName, email, password, role: regRole });
      setMemberTab('lb');
      showToast('Account created!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAdminLogin = async () => {
    try {
      await adminLogin(password);
      setAdminTab('pts');
      showToast('Admin console unlocked.');
    } catch {
      showToast('Enter passcode “admin” in the password field.');
    }
  };

  const claimTask = async (taskId) => {
    try {
      await apiFetch(`/api/portal/tasks/${taskId}/claim`, { method: 'POST' });
      showToast('Task claimed!');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const submitReview = async () => {
    if (!revFeedback.trim() || !revProject.trim()) {
      showToast('Project and feedback are mandatory.');
      return;
    }
    try {
      await apiFetch('/api/portal/reviews', {
        method: 'POST',
        body: JSON.stringify({
          targetMemberName: revTarget,
          project: revProject,
          rating: Number(revRating),
          feedback: revFeedback
        })
      });
      setRevProject('');
      setRevFeedback('');
      showToast('Peer review submitted to master admin!');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const submitAward = async () => {
    if (!Number(awardPts) || !awardCitation.trim()) {
      showToast('Points and citation required.');
      return;
    }
    try {
      await apiFetch('/api/admin/award', {
        method: 'POST',
        body: JSON.stringify({
          memberId: awardMemberId,
          points: Number(awardPts),
          citation: awardCitation
        })
      });
      setAwardCitation('');
      showToast('Appreciation credited and published!');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const submitDemerit = async () => {
    if (!Number(demPts) || !demReason.trim()) {
      showToast('Points and reason required.');
      return;
    }
    try {
      await apiFetch('/api/admin/demerit', {
        method: 'POST',
        body: JSON.stringify({
          memberId: demMemberId,
          points: Math.abs(Number(demPts)),
          reason: demReason
        })
      });
      setDemReason('');
      showToast('System demerit recorded.');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const addMember = async () => {
    if (!newName.trim()) {
      showToast('Name required.');
      return;
    }
    try {
      await apiFetch('/api/admin/members', {
        method: 'POST',
        body: JSON.stringify({
          name: newName,
          role: newRole || 'Member',
          tenure: newTenure
        })
      });
      setNewName('');
      setNewRole('');
      showToast('Added to directory.');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const addTask = async () => {
    if (!taskTitle.trim()) {
      showToast('Title required.');
      return;
    }
    try {
      await apiFetch('/api/admin/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle,
          points: Number(taskPts) || 10,
          description: taskDesc
        })
      });
      setTaskTitle('');
      setTaskDesc('');
      showToast('Task published to member portals.');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const addCompetition = async () => {
    if (!compTitle.trim()) {
      showToast('Name required.');
      return;
    }
    try {
      await apiFetch('/api/admin/competitions', {
        method: 'POST',
        body: JSON.stringify({
          title: compTitle,
          status: compStatus,
          focus: compFocus
        })
      });
      setCompTitle('');
      setCompFocus('');
      showToast('Competition live on Announcements!');
    } catch (err) {
      showToast(err.message);
    }
  };

  if (!authReady) {
    return <p className="mu">Checking session…</p>;
  }

  if (!user && !isAdmin) {
    return (
      <div className="card" style={{ maxWidth: 440, margin: '30px auto' }}>
        <h2>🔐 Community access</h2>
        <p className="mu sm" style={{ margin: '6px 0 14px' }}>
          Sign in to your member portal. <b>Demo:</b> demo@interactup.in / demo123. Admin demo passcode: admin.
        </p>

        <div className="chips">
          <button
            type="button"
            className={`ch ${authMode === 'login' ? 'on' : ''}`}
            onClick={() => setAuthMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`ch ${authMode === 'register' ? 'on' : ''}`}
            onClick={() => setAuthMode('register')}
          >
            Create account
          </button>
        </div>

        <form onSubmit={authMode === 'login' ? handleLogin : handleRegister}>
          {authMode === 'register' && (
            <>
              <label>Full name</label>
              <input value={regName} onChange={(e) => setRegName(e.target.value)} required />
              <label>Role / interest</label>
              <input value={regRole} onChange={(e) => setRegRole(e.target.value)} />
            </>
          )}
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn" type="submit">
            {authMode === 'login' ? 'Sign in' : 'Join InteractUp'}
          </button>{' '}
          {authMode === 'login' && (
            <button className="btn o" type="button" onClick={handleAdminLogin}>
              Admin console
            </button>
          )}
        </form>
      </div>
    );
  }

  const tabs = isAdmin
    ? [
        ['pts', 'Points & warnings'],
        ['mem', 'Add member'],
        ['tsk', 'Create task'],
        ['cmp', 'Competition'],
        ['inbox', 'Confidential inbox']
      ]
    : [
        ['lb', '🏆 Leaderboard'],
        ['tk', '🎯 Tasks'],
        ['rv', '⭐ Peer review'],
        ['my', '📜 My tasks'],
        ['ac', '⚠️ Accountability'],
        ['vt', '💎 Career vault']
      ];

  const activeTab = isAdmin ? adminTab : memberTab;
  const setTab = isAdmin ? setAdminTab : setMemberTab;

  const leaderboardTable = (
    <div className="tw">
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Member</th>
            <th>Appreciation</th>
            {isAdmin && <th>Demerits</th>}
          </tr>
        </thead>
        <tbody>
          {members.map((m, i) => (
            <tr key={m._id}>
              <td>{['🥇', '🥈', '🥉'][i] || i + 1}</td>
              <td>{m.name}</td>
              <td>{m.appreciationPoints}</td>
              {isAdmin && <td>{m.demeritPoints}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <>
      <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ fontSize: 34 }}>{isAdmin ? '🛡️' : '🧑‍🎓'}</div>
        <div>
          <h3>{isAdmin ? 'Master admin console' : user.name}</h3>
          <span className="mu sm">{isAdmin ? 'Session active' : `${user.role} · ${user.tenure}`}</span>
        </div>
        {!isAdmin && (
          <>
            <span className="sp" />
            <span className="ok">🌟 {user.appreciationPoints} pts</span>
            <span style={{ color: 'var(--ac)' }}>⚠️ {user.demeritPoints} demerits</span>
          </>
        )}
        <button className={`btn o s ${isAdmin ? 'sp' : ''}`} type="button" onClick={logout}>
          Log out
        </button>
      </div>

      <div className="chips" style={{ marginTop: 14 }}>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`ch ${activeTab === id ? 'on' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {!isAdmin && activeTab === 'lb' && (
        <>
          <div className="card">
            <h3>🏆 Team appreciation leaderboard</h3>
            <br />
            {leaderboardTable}
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>📜 Recognition &amp; appreciation logs</h3>
            <p className="mu sm" style={{ margin: '6px 0' }}>
              🔒 Demerit records are confidential and visible only in each member’s profile.
            </p>
            {logs.map((l) => (
              <p key={l._id}>
                • <b>{l.memberName}</b> <span className="ok">{l.delta}</span> – {l.reason}
              </p>
            ))}
          </div>
        </>
      )}

      {!isAdmin && activeTab === 'tk' && (
        <>
          <h3>🚀 Available appreciation tasks</h3>
          <div className="g" style={{ marginTop: 12 }}>
            {tasks.map((t) => (
              <div className="card" key={t._id} style={t.claimed ? { borderColor: 'var(--ok)' } : undefined}>
                <b>{t.title}</b> <span className="bub">+{t.points}</span>
                <p className="mu sm" style={{ margin: '6px 0 10px' }}>
                  {t.description}
                </p>
                {t.claimed ? (
                  <span className="ok">✓ Claimed</span>
                ) : (
                  <button className="btn s" type="button" onClick={() => claimTask(t._id)}>
                    Claim task
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {!isAdmin && activeTab === 'rv' && (
        <>
          <div className="card" style={{ maxWidth: 560 }}>
            <h3>⭐ Rate a teammate</h3>
            <p className="mu sm" style={{ margin: '4px 0 10px' }}>
              Confidential: only the master admin sees this.
            </p>
            <label>Committee member</label>
            <select value={revTarget} onChange={(e) => setRevTarget(e.target.value)}>
              {members.map((m) => (
                <option key={m._id}>{m.name}</option>
              ))}
            </select>
            <label>Project / initiative</label>
            <input value={revProject} onChange={(e) => setRevProject(e.target.value)} />
            <label>Rating</label>
            <select value={revRating} onChange={(e) => setRevRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <label>Feedback (mandatory)</label>
            <textarea value={revFeedback} onChange={(e) => setRevFeedback(e.target.value)} />
            <button className="btn" type="button" onClick={submitReview}>
              Submit confidential review
            </button>
          </div>
          <h3 style={{ margin: '18px 0 8px' }}>Your submitted reviews</h3>
          {myReviews.length ? (
            myReviews.map((r) => (
              <p key={r._id}>
                ⭐ {r.rating}/5 – <b>{r.targetMemberName}</b> ({r.project})
              </p>
            ))
          ) : (
            <p className="mu sm">No reviews yet.</p>
          )}
        </>
      )}

      {!isAdmin && activeTab === 'my' && (
        <>
          <h3>📋 Your claimed tasks</h3>
          {tasks.filter((t) => t.claimed).length ? (
            tasks
              .filter((t) => t.claimed)
              .map((t) => (
                <p key={t._id} style={{ marginTop: 8 }}>
                  ✅ <b>{t.title}</b> · +{t.points} pts · <span className="mu">pending admin award</span>
                </p>
              ))
          ) : (
            <p className="mu sm" style={{ marginTop: 8 }}>
              Claim a task to see it here.
            </p>
          )}
        </>
      )}

      {!isAdmin && activeTab === 'ac' && (
        <>
          <div className="card">
            <h3>⚖️ Accountability standing &amp; demerit policy</h3>
            <p className="mu sm" style={{ margin: '8px 0' }}>
              Demerits are tracked independently and are not simple 1:1 deductions from appreciation points. Weight depends on the seriousness of the responsibility.
            </p>
            <div className="tw">
              <table>
                <thead>
                  <tr>
                    <th>Tier</th>
                    <th>Demerits</th>
                    <th>Multiplier</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1 Base</td>
                    <td>1–10</td>
                    <td>2×</td>
                    <td>Normal active</td>
                  </tr>
                  <tr>
                    <td>2 Elevated</td>
                    <td>11–15</td>
                    <td>3×</td>
                    <td>Advisory watch</td>
                  </tr>
                  <tr>
                    <td>3 Critical</td>
                    <td>16–31</td>
                    <td>4×+</td>
                    <td>Strict probation</td>
                  </tr>
                  <tr>
                    <td>4 Actionable</td>
                    <td>32+</td>
                    <td>Review</td>
                    <td>Subject to termination</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: 10 }}>
              📅 <b>Daily tracker:</b> inform your lead daily, even with zero output. Blank unannounced days incur automated negative marks.
            </p>
            <p>
              🤝 <b>Right to appeal:</b> contact the Admin, President or Secretary if a point was recorded in error.
            </p>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>⚠️ Your record</h3>
            <p>
              Total system demerits: <b>-{user.demeritPoints} pts</b>
            </p>
          </div>
        </>
      )}

      {!isAdmin && activeTab === 'vt' && (
        <>
          <h3 style={{ marginBottom: 12 }}>💎 Career vault &amp; tenure endowments</h3>
          <VaultCarousel
            renderFooter={(i, detail) =>
              i === 0 ? (
                user.offerRequested ? (
                  <span className="ok">✓ Request logged</span>
                ) : (
                  <button
                    className="btn s"
                    type="button"
                    onClick={() => openModal(<OfferLetterModal onSubmitted={refreshSession} />)}
                  >
                    Request letter 📨
                  </button>
                )
              ) : (
                <span className="mu sm">🔒 Locked · {detail}</span>
              )
            }
          />
        </>
      )}

      {isAdmin && activeTab === 'pts' && (
        <>
          <div className="g2">
            <div className="card">
              <h3>🌟 Award appreciation</h3>
              <label>Member</label>
              <select value={awardMemberId} onChange={(e) => setAwardMemberId(e.target.value)}>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <label>Points</label>
              <input type="number" value={awardPts} onChange={(e) => setAwardPts(e.target.value)} />
              <label>Citation</label>
              <input value={awardCitation} onChange={(e) => setAwardCitation(e.target.value)} />
              <button className="btn" type="button" onClick={submitAward}>
                Award
              </button>
            </div>
            <div className="card">
              <h3>⚠️ Demerit / warning</h3>
              <label>Member</label>
              <select value={demMemberId} onChange={(e) => setDemMemberId(e.target.value)}>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <label>Demerit points</label>
              <input type="number" value={demPts} onChange={(e) => setDemPts(e.target.value)} />
              <label>Reason</label>
              <input value={demReason} onChange={(e) => setDemReason(e.target.value)} />
              <button className="btn" type="button" onClick={submitDemerit}>
                Issue demerit
              </button>
            </div>
          </div>
          <div className="card" style={{ marginTop: 14 }}>
            <h3>Committee points</h3>
            <br />
            {leaderboardTable}
          </div>
        </>
      )}

      {isAdmin && activeTab === 'mem' && (
        <div className="card" style={{ maxWidth: 520 }}>
          <h3>➕ Add committee member</h3>
          <label>Name</label>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} />
          <label>Role</label>
          <input value={newRole} onChange={(e) => setNewRole(e.target.value)} />
          <label>Tenure</label>
          <select value={newTenure} onChange={(e) => setNewTenure(e.target.value)}>
            <option>2025–26</option>
            <option>2024–25</option>
            <option>2023–24</option>
          </select>
          <button className="btn" type="button" onClick={addMember}>
            Add to directory
          </button>
        </div>
      )}

      {isAdmin && activeTab === 'tsk' && (
        <div className="card" style={{ maxWidth: 520 }}>
          <h3>➕ Create appreciation task</h3>
          <label>Title</label>
          <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          <label>Points</label>
          <input type="number" value={taskPts} onChange={(e) => setTaskPts(e.target.value)} />
          <label>Description</label>
          <textarea value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} />
          <button className="btn" type="button" onClick={addTask}>
            Publish task
          </button>
        </div>
      )}

      {isAdmin && activeTab === 'cmp' && (
        <div className="card" style={{ maxWidth: 520 }}>
          <h3>➕ Publish live competition</h3>
          <label>Name</label>
          <input value={compTitle} onChange={(e) => setCompTitle(e.target.value)} />
          <label>Status</label>
          <select value={compStatus} onChange={(e) => setCompStatus(e.target.value)}>
            <option>🔥 Active</option>
            <option>✨ Live Workshop</option>
            <option>🚀 Ongoing</option>
            <option>📅 Upcoming</option>
          </select>
          <label>Description</label>
          <input value={compFocus} onChange={(e) => setCompFocus(e.target.value)} />
          <button className="btn" type="button" onClick={addCompetition}>
            Publish event live
          </button>
        </div>
      )}

      {isAdmin && activeTab === 'inbox' && (
        <div className="g2">
          <div className="card">
            <h3>⭐ Confidential peer reviews</h3>
            <br />
            {adminReviews.length ? (
              adminReviews.map((r) => (
                <div key={r._id} style={{ marginBottom: 10 }}>
                  <b>
                    {r.reviewerName} → {r.targetMemberName}
                  </b>{' '}
                  <span className="bub">⭐ {r.rating}/5</span>
                  <p className="mu sm">
                    {r.project}: {r.feedback}
                  </p>
                </div>
              ))
            ) : (
              <p className="mu sm">No peer reviews submitted yet.</p>
            )}
          </div>
          <div className="card">
            <h3>📄 Official offer letter requests</h3>
            <br />
            {offerRequests.length ? (
              offerRequests.map((o) => (
                <div key={o._id} style={{ marginBottom: 10 }}>
                  <b>{o.memberName}</b> · <span className="ok">{o.status}</span>
                  <p className="mu sm">{o.officialEmail}</p>
                </div>
              ))
            ) : (
              <p className="mu sm">No offer letter requests yet.</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
