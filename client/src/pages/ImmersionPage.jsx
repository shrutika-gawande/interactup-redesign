import React, { useState } from 'react';
import { useCollabModal } from '../components/Layout';
import { IMMERSION_TRACKS } from '../data/communityData';

export default function ImmersionPage() {
  const [idx, setIdx] = useState(0);
  const openCollab = useCollabModal();

  return (
    <>
      <span className="kick">Institutional experiential learning</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>
        University Immersion Program: <em>New Delhi Edition</em>
      </h1>
      <p className="lead" style={{ marginTop: 14 }}>
        A flagship cohort for partner campuses combining pedagogy, market sprints, mind games and cultural immersion.
      </p>
      <div className="chips">
        {IMMERSION_TRACKS.map(([title], i) => (
          <button
            key={title}
            type="button"
            className={`ch ${idx === i ? 'on' : ''}`}
            onClick={() => setIdx(i)}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="card">
        <h3>{IMMERSION_TRACKS[idx][0]}</h3>
        <p className="mu" style={{ marginTop: 8 }}>
          {IMMERSION_TRACKS[idx][1]}
        </p>
      </div>
      <br />
      <button className="btn" type="button" onClick={openCollab}>
        Bring it to your campus
      </button>
      <p className="mu sm" style={{ marginTop: 14 }}>
        Module descriptions are concept copy. Final programme details are shared with partner colleges.
      </p>
    </>
  );
}
