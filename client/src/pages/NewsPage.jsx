import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { ANNOUNCEMENTS } from '../data/communityData';

export default function NewsPage() {
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/community/competitions')
      .then((data) => setCompetitions(data.competitions || []))
      .catch(() => setCompetitions([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <span className="kick">Live hub console</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>Announcements &amp; newsletters</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Community milestones, debate schedules and open workshop slots.
      </p>
      <div className="g">
        {ANNOUNCEMENTS.map(([tag, title, body, cta, href]) => (
          <div className="card" key={title}>
            <span className="tg">{tag}</span>
            <h3 style={{ margin: '8px 0' }}>{title}</h3>
            <p className="mu sm">{body}</p>
            {cta && (
              <>
                <br />
                <a className="btn s" href={href} target="_blank" rel="noreferrer">
                  {cta}
                </a>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="sec">
        <h2>🏆 Active competitions &amp; showcases</h2>
        <div className="card tw">
          {loading ? (
            <p className="mu sm">Loading live competitions…</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Focus</th>
                </tr>
              </thead>
              <tbody>
                {competitions.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <b>{c.title}</b>
                    </td>
                    <td>{c.status}</td>
                    <td>{c.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
