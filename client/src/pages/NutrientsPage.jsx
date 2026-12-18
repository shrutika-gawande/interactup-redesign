import React from 'react';

export default function NutrientsPage() {
  return (
    <>
      <span className="kick">Peer intellectual hub</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>Mind Nutrients</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Weekly peer-learning batches where members of every discipline teach practical modern frameworks.
      </p>
      <div className="g2">
        <div className="card">
          <h3>How it operates</h3>
          <p className="mu sm" style={{ margin: '8px 0' }}>
            Groups of 6–7 builders pick modern topics (AI workflows, policy &amp; law, healthcare tech, strategy, valuation), study independently and teach in 10 minutes.
          </p>
          <p>💡 Refines thought structuring under strict timers.</p>
          <p>💡 Accelerates upskilling by teaching.</p>
          <p>💡 Builds lasting, zero-jealousy networks.</p>
        </div>
        <div className="card">
          <h3>Apply to the invite-only circle</h3>
          <p className="mu sm" style={{ margin: '8px 0' }}>
            To preserve quality, batches are invite-only. Apply to a weekend showcase to earn your invitation badge.
          </p>
          <a className="btn" href="https://forms.gle/HPDf9FKAobU9k91t7" target="_blank" rel="noreferrer">
            Apply for invite allocation
          </a>
        </div>
      </div>
    </>
  );
}
